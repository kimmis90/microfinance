// Wallet service unit test scaffold (Jest placeholder)
// Replace with real Jest tests once `jest` and `@types/jest` are added to devDependencies.

import WalletService from '@/lib/services/wallet-service';
import { MockPaystack } from '@/lib/providers/mocks/mock-paystack';

export async function walletServiceTests() {
  // Mock-only tests: no external calls
  const customerId = 'test-customer';
  const accountNo = 'TEST-0001';

  // Create wallet (will run against dev DB if configured)
  const wallet = await WalletService.createWallet(customerId, accountNo);
  console.log('wallet created (scaffold):', wallet?.id ?? 'no-id');
}

export default walletServiceTests;
