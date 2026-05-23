import { ProviderName } from '@/lib/types/payment';

// FlutterwaveProvider scaffold. Keep implementation details for later stages.

export class FlutterwaveProvider {
  public name = ProviderName.FLUTTERWAVE;

  constructor(private readonly config: any) {}

  async createPaymentIntent(amount: bigint, currency: string, metadata?: Record<string, unknown>) {
    return { provider: this.name, status: 'not_implemented' };
  }

  async verifyPayment(reference: string) {
    return { provider: this.name, status: 'not_implemented' };
  }
}

// exported class is the provider implementation; no extra type alias needed here.
