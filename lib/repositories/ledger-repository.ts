import { LedgerEntryRecord, LedgerEntryEvent, LedgerReconciliation, LedgerAccount } from '@/lib/types/ledger-extended';
import { InMemoryLedgerPersistenceRepository } from '@/lib/persistence/ledger-persistence';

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
export class LedgerRepository extends InMemoryLedgerPersistenceRepository implements ILedgerRepository {}
