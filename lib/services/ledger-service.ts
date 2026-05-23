import { prisma } from '@/lib/db';
import { LedgerEntryDTO } from '@/lib/types/ledger';
import { Prisma } from '@prisma/client';

// LedgerService: responsible for recording immutable ledger entries.
// NOTE: This is a scaffold. Business logic (double-entry enforcement, reconciliation)
// will be implemented in later stages.

export class LedgerService {
  static async recordEntry(entry: LedgerEntryDTO) {
    // Minimal validation and insertion with Prisma transaction safety
    const data = {
      reference: entry.reference,
      transactionId: entry.transactionId ?? null,
      debitWalletId: entry.debitWalletId ?? null,
      creditWalletId: entry.creditWalletId ?? null,
      type: entry.type,
      amount: entry.amount,
      currency: entry.currency ?? 'NGN',
      metadata: (entry.metadata ?? {}) as any
    };

    return prisma.ledgerEntry.create({ data });
  }

  static async findByReference(reference: string) {
    return prisma.ledgerEntry.findUnique({ where: { reference } });
  }
}

export default LedgerService;
