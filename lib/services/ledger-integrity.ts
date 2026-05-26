import { LedgerEntryType, LedgerEntryRecord } from '@/lib/types/ledger-extended';
import { ILedgerRepository } from '@/lib/repositories/ledger-repository';
import { ledgerRepository } from '@/lib/services/persistence-context';
import { logProviderEvent, logProviderError } from '@/lib/logger';
import { generateTraceId } from '@/lib/types/audit';

export interface LedgerEntryPreparation {
  reference: string;
  transactionId?: string;
  debitWalletId?: string;
  creditWalletId?: string;
  debitAmount?: bigint;
  creditAmount?: bigint;
  currency: string;
  entryType: LedgerEntryType;
  reason?: string;
}

export class LedgerService {
  private repository: ILedgerRepository;

  constructor(repository?: ILedgerRepository) {
    this.repository = repository ?? ledgerRepository;
  }

  async prepareEntry(entry: LedgerEntryPreparation, traceId?: string): Promise<LedgerEntryRecord> {
    const _traceId = traceId ?? generateTraceId('ledger');

    logProviderEvent('LEDGER', 'entry.prepared', {
      reference: entry.reference,
      transactionId: entry.transactionId,
      debitWalletId: entry.debitWalletId,
      creditWalletId: entry.creditWalletId,
      amount: entry.debitAmount ?? entry.creditAmount,
      currency: entry.currency,
      entryType: entry.entryType,
      traceId: _traceId,
    });

    const ledgerEntry: LedgerEntryRecord = {
      id: `entry_${Date.now()}`,
      reference: entry.reference,
      transactionId: entry.transactionId,
      debitWalletId: entry.debitWalletId,
      creditWalletId: entry.creditWalletId,
      debitAmount: entry.debitAmount,
      creditAmount: entry.creditAmount,
      currency: entry.currency,
      entryType: entry.entryType,
      status: 'PREPARED',
      createdAt: new Date(),
      metadata: { reason: entry.reason, traceId: _traceId },
    };

    return this.repository.recordEntry(ledgerEntry);
  }

  async validateDoubleEntry(transactionId: string): Promise<{ valid: boolean; reason?: string }> {
    const entries = await this.repository.findByTransactionId(transactionId);

    let totalDebits = BigInt(0);
    let totalCredits = BigInt(0);

    for (const entry of entries) {
      if (entry.status !== 'REVERSED') {
        if (entry.debitAmount) totalDebits += entry.debitAmount;
        if (entry.creditAmount) totalCredits += entry.creditAmount;
      }
    }

    const balanced = totalDebits === totalCredits;
    return {
      valid: balanced,
      reason: balanced ? undefined : `Double-entry violation: debits=${totalDebits}, credits=${totalCredits}`,
    };
  }

  async reverseEntry(entryId: string, reason?: string): Promise<LedgerEntryRecord> {
    logProviderEvent('LEDGER', 'entry.reversed', { entryId, reason });
    return this.repository.reverseEntry(entryId, reason);
  }

  async getEntryTimeline(transactionId: string): Promise<LedgerEntryRecord[]> {
    return this.repository.findByTransactionId(transactionId);
  }
}

export default LedgerService;
