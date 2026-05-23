import { WalletBalanceSnapshot, BalanceMutationIntent, WalletAccountingRecord } from '@/lib/types/wallet';

// Repository interface for wallet accounting
export interface IWalletRepository {
  getBalance(walletId: string): Promise<WalletBalanceSnapshot | null>;
  prepareBalanceMutation(intent: BalanceMutationIntent): Promise<{ prepared: true; reference: string }>;
  commitMutation(reference: string): Promise<void>;
  rollbackMutation(reference: string): Promise<void>;
  getAccountingRecord(walletId: string): Promise<WalletAccountingRecord | null>;
  recordBalanceSnapshot(snapshot: WalletBalanceSnapshot): Promise<void>;
  getBalanceHistory(walletId: string, limit?: number): Promise<WalletBalanceSnapshot[]>;
}

// Safe implementation scaffold
export class WalletRepository implements IWalletRepository {
  async getBalance(_walletId: string): Promise<WalletBalanceSnapshot | null> {
    // Persistence scaffold only. Implement in a future stage.
    return null;
  }

  async prepareBalanceMutation(_intent: BalanceMutationIntent): Promise<{ prepared: true; reference: string }> {
    // Persistence scaffold only.
    throw new Error('Not implemented: WalletRepository.prepareBalanceMutation');
  }

  async commitMutation(_reference: string): Promise<void> {
    // Persistence scaffold only.
    return Promise.resolve();
  }

  async rollbackMutation(_reference: string): Promise<void> {
    // Persistence scaffold only.
    return Promise.resolve();
  }

  async getAccountingRecord(_walletId: string): Promise<WalletAccountingRecord | null> {
    // Persistence scaffold only.
    return null;
  }

  async recordBalanceSnapshot(_snapshot: WalletBalanceSnapshot): Promise<void> {
    // Persistence scaffold only.
    return Promise.resolve();
  }

  async getBalanceHistory(_walletId: string, _limit?: number): Promise<WalletBalanceSnapshot[]> {
    // Persistence scaffold only.
    return [];
  }
}
