import { ProviderName } from '@/lib/types/payment';
import type { PaystackProvider } from './paystack';
import type { FlutterwaveProvider } from './flutterwave';

export interface IPaymentProvider {
  name: ProviderName;
  createPaymentIntent(amount: bigint, currency: string, metadata?: Record<string, unknown>): Promise<any>;
  verifyPayment(reference: string): Promise<any>;
}

export type AnyProvider = PaystackProvider | FlutterwaveProvider;

export default IPaymentProvider;
