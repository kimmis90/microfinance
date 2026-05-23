import { FlutterwaveAdapter } from '../flutterwave-adapter';
import { PaymentIntent, ProviderVerifyResult } from '@/lib/types/payment';

import { PaymentStatus } from '@/lib/types/payment';

export class MockFlutterwave extends FlutterwaveAdapter {
  constructor() {
    super();
  }

  override async createPaymentIntent(intent: PaymentIntent) {
    return { provider: this.name, status: PaymentStatus.SUCCESS, reference: `fw_mock_${intent.id}`, intent };
  }

  override async verifyPayment(reference: string): Promise<ProviderVerifyResult> {
    return { provider: this.name, status: PaymentStatus.SUCCESS, reference, raw: { mocked: true } };
  }
}

export default MockFlutterwave;
