import { ProviderName } from '@/lib/types/payment';
import type IPaymentAdapter from './IProvider';
import { PaystackAdapter } from './paystack-adapter';
import { FlutterwaveAdapter } from './flutterwave-adapter';
import { logProviderError } from '@/lib/logger';

class NoopPaymentAdapter implements IPaymentAdapter {
  constructor(public name: ProviderName) {}

  async initializeTransaction() {
    return {
      provider: this.name,
      status: 'failed' as any,
      reference: 'missing-provider',
      raw: { error: 'provider adapter not available' },
    };
  }

  async verifyTransaction(reference: string) {
    return {
      provider: this.name,
      status: 'failed' as any,
      reference,
      raw: { error: 'provider adapter not available' },
    };
  }

  async handleWebhook(payload: any) {
    return {
      provider: this.name,
      event: payload?.event ?? 'unknown',
      reference: payload?.payload?.data?.reference ?? null,
      verified: false,
      handled: false,
      raw: payload,
    };
  }
}

class ProviderFactory {
  private registry = new Map<ProviderName, () => IPaymentAdapter>();

  register(name: ProviderName, factory: () => IPaymentAdapter) {
    this.registry.set(name, factory);
  }

  create(name: ProviderName): IPaymentAdapter {
    const factory = this.registry.get(name);
    if (!factory) {
      logProviderError('FACTORY', 'create.failed', { name, reason: 'provider-not-registered' });
      return new NoopPaymentAdapter(name);
    }

    try {
      return factory();
    } catch (error) {
      logProviderError('FACTORY', 'create.exception', { name, error: (error as Error).message });
      return new NoopPaymentAdapter(name);
    }
  }
}

export const providerFactory = new ProviderFactory();

providerFactory.register(ProviderName.PAYSTACK, () => new PaystackAdapter());
providerFactory.register(ProviderName.FLUTTERWAVE, () => new FlutterwaveAdapter());

export default providerFactory;
