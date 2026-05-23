import { TransactionState } from '@/lib/types/transaction';

// Immutable ledger entry architecture
export interface LedgerEntryRecord {
  id: string;
  reference: string;
  transactionId?: string;
  debitWalletId?: string;
  creditWalletId?: string;
  debitAmount?: bigint;
  creditAmount?: bigint;
  currency: string;
  entryType: LedgerEntryType;
  status: 'PREPARED' | 'COMMITTED' | 'REVERSED';
  createdAt: Date;
  reversedAt?: Date;
  metadata?: Record<string, unknown>;
}

// Double-entry ledger event
export interface LedgerEntryEvent {
  reference: string;
  transactionId?: string;
  debitWalletId?: string;
  creditWalletId?: string;
  debitAmount?: bigint;
  creditAmount?: bigint;
  currency: string;
  entryType: LedgerEntryType;
  reason?: string;
  createdAt: Date;
}

export interface LedgerReconciliation {
  date: Date;
  totalDebits: bigint;
  totalCredits: bigint;
  currency: string;
  balanced: boolean;
  discrepancies?: string[];
}

export enum LedgerEntryType {
  DEBIT = 'DEBIT',
  CREDIT = 'CREDIT',
  REVERSAL = 'REVERSAL',
}

export interface LedgerAccount {
  id: string;
  walletId?: string;
  accountNo: string;
  accountType: 'ASSET' | 'LIABILITY' | 'EQUITY';
  currency: string;
  balance: bigint;
  isActive: boolean;
}
