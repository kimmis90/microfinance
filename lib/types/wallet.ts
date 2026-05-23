import { LedgerEntryType } from '@/lib/types/ledger';

// Wallet balance composition structure
export enum BalanceType {
  AVAILABLE = 'AVAILABLE',
  PENDING = 'PENDING',
  RESERVED = 'RESERVED',
}

export interface WalletBalance {
  available: bigint;
  pending: bigint;
  reserved: bigint;
}

export interface WalletBalanceSnapshot {
  walletId: string;
  customerId: string;
  currency: string;
  available: bigint;
  pending: bigint;
  reserved: bigint;
  snapshotAt: Date;
}

export interface BalanceMutationIntent {
  walletId: string;
  balanceType: BalanceType;
  delta: bigint;
  reference: string;
  reason?: string;
}

export interface WalletAccountingRecord {
  walletId: string;
  customerId: string;
  accountNo: string;
  currency: string;
  balance: WalletBalance;
  lastMutationAt?: Date;
  mutationCount: number;
}

export interface WalletEntry {
  walletId: string;
  entryType: LedgerEntryType;
  amount: bigint;
  currency: string;
  reference: string;
  reason?: string;
  createdAt: Date;
}
