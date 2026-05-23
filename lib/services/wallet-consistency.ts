import { WalletBalanceSnapshot, BalanceMutationIntent, BalanceType } from '@/lib/types/wallet';
import { IWalletRepository, WalletRepository } from '@/lib/repositories/wallet-repository';
import { logProviderEvent, logProviderError } from '@/lib/logger';

export class WalletConsistencyValidator {
  private repository: IWalletRepository;

  constructor(repository?: IWalletRepository) {
    this.repository = repository ?? new WalletRepository();
  }

  async checkBalance(walletId: string): Promise<WalletBalanceSnapshot | null> {
    const snapshot = await this.repository.getBalance(walletId);
    if (!snapshot) {
      logProviderError('WALLET', 'balance.notfound', { walletId });
      return null;
    }

    logProviderEvent('WALLET', 'balance.checked', {
      walletId,
      available: snapshot.available,
      pending: snapshot.pending,
      reserved: snapshot.reserved,
    });

    return snapshot;
  }

  async validateSufficientFunds(walletId: string, requiredAmount: bigint): Promise<{ sufficient: boolean; available?: bigint }> {
    const snapshot = await this.checkBalance(walletId);
    if (!snapshot) {
      return { sufficient: false };
    }

    const sufficient = snapshot.available >= requiredAmount;
    return {
      sufficient,
      available: snapshot.available,
    };
  }

  async prepareMutation(intent: BalanceMutationIntent): Promise<{ prepared: true; reference: string }> {
    logProviderEvent('WALLET', 'mutation.prepared', {
      walletId: intent.walletId,
      balanceType: intent.balanceType,
      delta: intent.delta,
      reference: intent.reference,
      reason: intent.reason,
    });

    return this.repository.prepareBalanceMutation(intent);
  }

  async rollbackMutation(reference: string): Promise<void> {
    logProviderEvent('WALLET', 'mutation.rolledback', { reference });
    return this.repository.rollbackMutation(reference);
  }

  validateMutationIntent(intent: BalanceMutationIntent): { valid: boolean; error?: string } {
    if (!intent.walletId) {
      return { valid: false, error: 'Wallet ID is required' };
    }

    if (!intent.reference) {
      return { valid: false, error: 'Reference is required' };
    }

    if (typeof intent.delta !== 'bigint' || intent.delta === BigInt(0)) {
      return { valid: false, error: 'Delta must be a non-zero bigint' };
    }

    return { valid: true };
  }
}

export default WalletConsistencyValidator;
