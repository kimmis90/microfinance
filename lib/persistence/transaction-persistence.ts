import { TransactionRecord, TransactionStateChangeEvent, TransactionState } from '@/lib/types/transaction';
import { BaseRepository } from './repository-base';
import { persistenceEnvironment } from './persistence-environment';

export interface TransactionHistoryRecord {
  id: string;
  transactionId: string;
  previousState: TransactionState;
  newState: TransactionState;
  reason?: string;
  changedAt: Date;
  correlationId?: string;
}

export interface TransactionSnapshot {
  transactionId: string;
  state: TransactionState;
  amount: bigint;
  currency: string;
  updatedAt: Date;
  metadata?: Record<string, unknown>;
}

export class InMemoryTransactionPersistenceRepository extends BaseRepository<TransactionRecord> {
  protected entities = new Map<string, TransactionRecord>();
  private readonly history: TransactionHistoryRecord[] = [];
  private readonly versionMap = new Map<string, number>();

  async create(transaction: Omit<TransactionRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<TransactionRecord> {
    persistenceEnvironment.assertSandboxPersistence();
    const now = new Date();
    const record: TransactionRecord = {
      id: `txn_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      createdAt: now,
      updatedAt: now,
      ...transaction,
    };
    await this.save(record);
    this.versionMap.set(record.id, 1);
    return record;
  }

  async findById(id: string): Promise<TransactionRecord | null> {
    return super.findById(id);
  }

  async findByReference(reference: string): Promise<TransactionRecord | null> {
    persistenceEnvironment.assertSandboxPersistence();
    const found = Array.from(this.entities.values()).find((record) => record.reference === reference);
    return found ?? null;
  }

  async updateState(id: string, newState: TransactionState, reason?: string): Promise<TransactionRecord> {
    persistenceEnvironment.assertSandboxPersistence();
    const record = await this.findById(id);
    if (!record) {
      throw new Error(`Transaction not found: ${id}`);
    }
    const previousState = record.state;
    record.state = newState;
    record.updatedAt = new Date();
    record.retryCount = record.retryCount + 1;
    await this.save(record);
    const currentVersion = this.versionMap.get(id) ?? 1;
    this.versionMap.set(id, currentVersion + 1);
    await this.recordStateChange({ transactionId: id, previousState, newState, reason, changedAt: new Date() });
    return record;
  }

  async incrementRetryCount(id: string): Promise<void> {
    persistenceEnvironment.assertSandboxPersistence();
    const record = await this.findById(id);
    if (!record) return;
    record.retryCount += 1;
    record.updatedAt = new Date();
    await this.save(record);
    const currentVersion = this.versionMap.get(id) ?? 1;
    this.versionMap.set(id, currentVersion + 1);
  }

  async findByCustomerId(customerId: string, limit?: number): Promise<TransactionRecord[]> {
    persistenceEnvironment.assertSandboxPersistence();
    return Array.from(this.entities.values()).filter((record) => record.customerId === customerId).slice(0, limit ?? 50);
  }

  async findByProvider(provider: string, limit?: number): Promise<TransactionRecord[]> {
    persistenceEnvironment.assertSandboxPersistence();
    return Array.from(this.entities.values()).filter((record) => record.provider === provider).slice(0, limit ?? 50);
  }

  async recordStateChange(event: TransactionStateChangeEvent): Promise<void> {
    persistenceEnvironment.assertSandboxPersistence();
    this.history.push({
      id: `txn_hist_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      transactionId: event.transactionId,
      previousState: event.previousState,
      newState: event.newState,
      reason: event.reason,
      changedAt: event.changedAt,
    });
  }

  getHistory(transactionId: string): TransactionHistoryRecord[] {
    return this.history.filter((history) => history.transactionId === transactionId);
  }

  getSnapshot(transactionId: string): TransactionSnapshot | null {
    const transaction = this.entities.get(transactionId);
    if (!transaction) return null;
    return {
      transactionId,
      state: transaction.state,
      amount: transaction.amount,
      currency: transaction.currency,
      updatedAt: transaction.updatedAt,
      metadata: transaction.metadata,
    };
  }
}
