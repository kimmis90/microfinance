import { ProviderName } from '@/lib/types/payment';

// PaystackProvider scaffold. Do NOT include secrets here. Use env keys via server runtime.

export class PaystackProvider {
  public name = ProviderName.PAYSTACK;

  constructor(private readonly config: any) {}

  async createPaymentIntent(amount: bigint, currency: string, metadata?: Record<string, unknown>) {
    // TODO: implement API integration using server-side keys.
    return { provider: this.name, status: 'not_implemented' };
  }

  async verifyPayment(reference: string) {
    // TODO: implement provider verification.
    return { provider: this.name, status: 'not_implemented' };
  }
}

// exported class is the provider implementation; no extra type alias needed here.
