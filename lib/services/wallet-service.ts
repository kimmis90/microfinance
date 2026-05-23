import { prisma } from '@/lib/db';

// WalletService scaffold: atomic operations and balance checks will be implemented
// with database transactions in future steps.

export class WalletService {
  static async getWalletByCustomer(customerId: string) {
    return prisma.wallet.findFirst({ where: { customerId } });
  }

  static async createWallet(customerId: string, accountNo: string, currency = 'NGN') {
    return prisma.wallet.create({ data: { customerId, accountNo, currency } });
  }

  static async adjustBalances(walletId: string, availableDelta: bigint, pendingDelta: bigint) {
    // Placeholder: use Prisma $transaction for atomic updates when implementing business logic.
    const wallet = await prisma.wallet.findUnique({ where: { id: walletId } });
    if (!wallet) throw new Error('Wallet not found');

    const currentAvailable: bigint = typeof wallet.availableBalance === 'bigint' ? (wallet.availableBalance as unknown as bigint) : BigInt(String(wallet.availableBalance));
    const currentPending: bigint = typeof wallet.pendingBalance === 'bigint' ? (wallet.pendingBalance as unknown as bigint) : BigInt(String(wallet.pendingBalance));

    const newAvailable = currentAvailable + availableDelta;
    const newPending = currentPending + pendingDelta;

    return prisma.wallet.update({ where: { id: walletId }, data: { availableBalance: newAvailable, pendingBalance: newPending } });
  }
}

export default WalletService;
