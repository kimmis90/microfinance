import { PaystackAdapter } from '../paystack-adapter';
import { PaymentIntent, ProviderVerifyResult, PaymentStatus } from '@/lib/types/payment';

export class MockPaystack extends PaystackAdapter {
  constructor() {
    super();
  }

  override async createPaymentIntent(intent: PaymentIntent) {
    return { provider: this.name, status: PaymentStatus.SUCCESS, reference: `ps_mock_${intent.id}`, intent };
  }

  override async verifyPayment(reference: string): Promise<ProviderVerifyResult> {
    return { provider: this.name, status: PaymentStatus.SUCCESS, reference, raw: { mocked: true } };
  }
}

export default MockPaystack;
