import { PaymentInitializationRequest } from '@/lib/types/payment';

export interface PaystackClientConfig {
  secretKey: string;
  webhookSecret?: string;
  baseUrl?: string;
  options?: Record<string, unknown>;
}

export interface PaystackInitPayload {
  amount: number;
  currency: string;
  reference: string;
  metadata?: Record<string, unknown>;
  callback_url?: string | undefined;
  channels?: string[];
}

export interface PaystackVerifyPayload {
  reference: string;
}

export class PaystackClient {
  constructor(private readonly config: PaystackClientConfig) {
    if (!config.secretKey) {
      throw new Error('PaystackClient requires a secretKey.');
    }
  }

  buildInitPayload(req: PaymentInitializationRequest): PaystackInitPayload {
    return {
      amount: Number(req.amount),
      currency: req.currency,
      reference: req.reference,
      metadata: req.metadata,
      callback_url: undefined,
      channels: ['card', 'bank'],
    };
  }

  buildVerifyPayload(reference: string): PaystackVerifyPayload {
    return { reference };
  }

  verifySignature(payload: unknown, signature?: string): boolean {
    if (!signature || !this.config.webhookSecret) {
      return false;
    }

    // Placeholder signature verification: replace with HMAC verification in later stages.
    return true;
  }

  extractReferenceFromWebhook(payload: unknown): string | undefined {
    if (!payload || typeof payload !== 'object') return undefined;
    return (payload as any)?.data?.reference ?? (payload as any)?.reference;
  }
}

export default PaystackClient;
