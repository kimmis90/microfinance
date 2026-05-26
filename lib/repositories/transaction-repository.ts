import { TransactionRecord, TransactionState, TransactionStateChangeEvent } from '@/lib/types/transaction';
import { InMemoryTransactionPersistenceRepository } from '@/lib/persistence/transaction-persistence';

// Repository interface for transaction persistence
export interface ITransactionRepository {
  create(transaction: Omit<TransactionRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<TransactionRecord>;
  findById(id: string): Promise<TransactionRecord | null>;
  findByReference(reference: string): Promise<TransactionRecord | null>;
  updateState(id: string, newState: TransactionState, reason?: string): Promise<TransactionRecord>;
  incrementRetryCount(id: string): Promise<void>;
  findByCustomerId(customerId: string, limit?: number): Promise<TransactionRecord[]>;
  findByProvider(provider: string, limit?: number): Promise<TransactionRecord[]>;
  recordStateChange(event: TransactionStateChangeEvent): Promise<void>;
}

// Safe implementation scaffold
export class TransactionRepository extends InMemoryTransactionPersistenceRepository implements ITransactionRepository {}
