import { prisma } from '@/lib/db';
import { PaymentIntent } from '@/lib/types/payment';
import { Prisma } from '@prisma/client';

// TransactionService scaffold: handles creation and lookup of transactions.
// Will provide idempotency hooks and orchestration in later stages.

export class TransactionService {
  static async createTransaction({ id, amount, currency, provider, metadata }: PaymentIntent) {
    // Insert a minimal transaction record. Amount stored as string to support BigInt via Prisma.
    return prisma.transaction.create({
      data: {
        id,
        reference: id,
        amount: amount,
        currency,
        type: metadata?.type as string ?? 'UNKNOWN',
        metadata: (metadata ?? {}) as any
      }
    });
  }

  static async findByReference(reference: string) {
    return prisma.transaction.findUnique({ where: { reference }, include: { payments: true, ledgers: true } });
  }
}

export default TransactionService;
