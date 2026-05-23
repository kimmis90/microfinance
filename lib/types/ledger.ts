export enum LedgerEntryType {
  DEBIT = 'DEBIT',
  CREDIT = 'CREDIT',
  REVERSAL = 'REVERSAL'
}

export interface LedgerEntryDTO {
  reference: string;
  transactionId?: string;
  debitWalletId?: string;
  creditWalletId?: string;
  type: LedgerEntryType;
  amount: bigint;
  currency?: string;
  metadata?: Record<string, unknown>;
}
