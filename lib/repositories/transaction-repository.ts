import { TransactionRecord, TransactionState, TransactionStateChangeEvent } from '@/lib/types/transaction';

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
export class TransactionRepository implements ITransactionRepository {
  async create(_transaction: Omit<TransactionRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<TransactionRecord> {
    // Persistence scaffold only. Implement in a future stage.
    throw new Error('Not implemented: TransactionRepository.create');
  }

  async findById(_id: string): Promise<TransactionRecord | null> {
    // Persistence scaffold only.
    return null;
  }

  async findByReference(_reference: string): Promise<TransactionRecord | null> {
    // Persistence scaffold only.
    return null;
  }

  async updateState(_id: string, _newState: TransactionState, _reason?: string): Promise<TransactionRecord> {
    // Persistence scaffold only.
    throw new Error('Not implemented: TransactionRepository.updateState');
  }

  async incrementRetryCount(_id: string): Promise<void> {
    // Persistence scaffold only.
    return Promise.resolve();
  }

  async findByCustomerId(_customerId: string, _limit?: number): Promise<TransactionRecord[]> {
    // Persistence scaffold only.
    return [];
  }

  async findByProvider(_provider: string, _limit?: number): Promise<TransactionRecord[]> {
    // Persistence scaffold only.
    return [];
  }

  async recordStateChange(_event: TransactionStateChangeEvent): Promise<void> {
    // Persistence scaffold only.
    return Promise.resolve();
  }
}
