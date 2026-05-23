import TransactionService from '@/lib/services/transaction-service';
import { PaymentIntent } from '@/lib/types/payment';

export async function transactionServiceTests() {
  const intent: PaymentIntent = { id: `tx_${Date.now()}`, amount: BigInt(1000), currency: 'NGN', provider: 'PAYSTACK' as any };
  const tx = await TransactionService.createTransaction(intent);
  console.log('transaction scaffold created id:', tx?.id ?? 'none');
}

export default transactionServiceTests;
