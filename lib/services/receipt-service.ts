import { prisma } from '@/lib/db';

// ReceiptService scaffold: create and retrieve receipts; PDF/email generation handled later.

export class ReceiptService {
  static async issueReceiptForTransaction(transactionId: string, amount: bigint, issuedTo?: string) {
    const reference = `rcpt_${transactionId}`;
    return prisma.receipt.create({ data: { reference, transactionId, amount, issuedTo } });
  }

  static async findByReference(reference: string) {
    return prisma.receipt.findUnique({ where: { reference } });
  }
}

export default ReceiptService;
