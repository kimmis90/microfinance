import { ILedgerRepository } from '@/lib/repositories/ledger-repository';
import { LedgerEntryRecord, LedgerReconciliation, LedgerAccount } from '@/lib/types/ledger-extended';
import { persistenceEnvironment } from './persistence-environment';

export interface LedgerSnapshotRecord {
  id: string;
  accountId: string;
  balance: bigint;
  currency: string;
  snapshotAt: Date;
  metadata?: Record<string, unknown>;
}

export class InMemoryLedgerPersistenceRepository implements ILedgerRepository {
  private readonly entries: Map<string, LedgerEntryRecord> = new Map();
  private readonly accounts: Map<string, LedgerAccount> = new Map();

  async recordEntry(entry: LedgerEntryRecord): Promise<LedgerEntryRecord> {
    persistenceEnvironment.assertSandboxPersistence();
    this.entries.set(entry.id, entry);
    return entry;
  }

  async findById(id: string): Promise<LedgerEntryRecord | null> {
    persistenceEnvironment.assertSandboxPersistence();
    return this.entries.get(id) ?? null;
  }

  async findByReference(reference: string): Promise<LedgerEntryRecord | null> {
    persistenceEnvironment.assertSandboxPersistence();
    return Array.from(this.entries.values()).find((entry) => entry.reference === reference) ?? null;
  }

  async findByTransactionId(transactionId: string): Promise<LedgerEntryRecord[]> {
    persistenceEnvironment.assertSandboxPersistence();
    return Array.from(this.entries.values()).filter((entry) => entry.transactionId === transactionId);
  }

  async findByWalletId(walletId: string, limit?: number): Promise<LedgerEntryRecord[]> {
    persistenceEnvironment.assertSandboxPersistence();
    return Array.from(this.entries.values()).filter((entry) => entry.creditWalletId === walletId || entry.debitWalletId === walletId).slice(0, limit ?? 100);
  }

  async reverseEntry(id: string, reason?: string): Promise<LedgerEntryRecord> {
    persistenceEnvironment.assertSandboxPersistence();
    const record = this.entries.get(id);
    if (!record) {
      throw new Error(`Ledger entry not found: ${id}`);
    }
    const reverseId = `ledger_rev_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const reversed: LedgerEntryRecord = {
      ...record,
      id: reverseId,
      status: 'REVERSED',
      reversedAt: new Date(),
      metadata: { ...(record.metadata ?? {}), reversalReason: reason },
    };
    this.entries.set(reverseId, reversed);
    return reversed;
  }

  async reconcile(date: Date, currency: string): Promise<LedgerReconciliation> {
    persistenceEnvironment.assertSandboxPersistence();
    const entries = Array.from(this.entries.values()).filter((entry) => entry.currency === currency);
    const totalDebits = entries.reduce((sum, entry) => sum + (entry.debitAmount ?? BigInt(0)), BigInt(0));
    const totalCredits = entries.reduce((sum, entry) => sum + (entry.creditAmount ?? BigInt(0)), BigInt(0));
    const discrepancies: string[] = [];
    const balanced = totalDebits === totalCredits;
    if (!balanced) {
      discrepancies.push(`debits=${totalDebits.toString()} credits=${totalCredits.toString()}`);
    }
    return { date, currency, totalDebits, totalCredits, balanced, discrepancies: discrepancies.length ? discrepancies : undefined };
  }

  async getAccount(accountNo: string): Promise<LedgerAccount | null> {
    persistenceEnvironment.assertSandboxPersistence();
    return Array.from(this.accounts.values()).find((account) => account.accountNo === accountNo) ?? null;
  }

  async updateAccountBalance(accountId: string, newBalance: bigint): Promise<void> {
    persistenceEnvironment.assertSandboxPersistence();
    const account = this.accounts.get(accountId);
    if (!account) {
      throw new Error(`Ledger account not found: ${accountId}`);
    }
    this.accounts.set(accountId, { ...account, balance: newBalance });
  }

  seedAccount(account: LedgerAccount) {
    this.accounts.set(account.id, account);
  }
}
