import { LedgerEntryRecord, LedgerEntryEvent, LedgerReconciliation, LedgerAccount } from '@/lib/types/ledger-extended';

// Repository interface for ledger persistence
export interface ILedgerRepository {
  recordEntry(entry: LedgerEntryRecord): Promise<LedgerEntryRecord>;
  findById(id: string): Promise<LedgerEntryRecord | null>;
  findByReference(reference: string): Promise<LedgerEntryRecord | null>;
  findByTransactionId(transactionId: string): Promise<LedgerEntryRecord[]>;
  findByWalletId(walletId: string, limit?: number): Promise<LedgerEntryRecord[]>;
  reverseEntry(id: string, reason?: string): Promise<LedgerEntryRecord>;
  reconcile(date: Date, currency: string): Promise<LedgerReconciliation>;
  getAccount(accountNo: string): Promise<LedgerAccount | null>;
  updateAccountBalance(accountId: string, newBalance: bigint): Promise<void>;
}

// Safe implementation scaffold
export class LedgerRepository implements ILedgerRepository {
  async recordEntry(_entry: LedgerEntryRecord): Promise<LedgerEntryRecord> {
    // Persistence scaffold only. Implement in a future stage.
    throw new Error('Not implemented: LedgerRepository.recordEntry');
  }

  async findById(_id: string): Promise<LedgerEntryRecord | null> {
    // Persistence scaffold only.
    return null;
  }

  async findByReference(_reference: string): Promise<LedgerEntryRecord | null> {
    // Persistence scaffold only.
    return null;
  }

  async findByTransactionId(_transactionId: string): Promise<LedgerEntryRecord[]> {
    // Persistence scaffold only.
    return [];
  }

  async findByWalletId(_walletId: string, _limit?: number): Promise<LedgerEntryRecord[]> {
    // Persistence scaffold only.
    return [];
  }

  async reverseEntry(_id: string, _reason?: string): Promise<LedgerEntryRecord> {
    // Persistence scaffold only.
    throw new Error('Not implemented: LedgerRepository.reverseEntry');
  }

  async reconcile(_date: Date, _currency: string): Promise<LedgerReconciliation> {
    // Persistence scaffold only.
    throw new Error('Not implemented: LedgerRepository.reconcile');
  }

  async getAccount(_accountNo: string): Promise<LedgerAccount | null> {
    // Persistence scaffold only.
    return null;
  }

  async updateAccountBalance(_accountId: string, _newBalance: bigint): Promise<void> {
    // Persistence scaffold only.
    return Promise.resolve();
  }
}
