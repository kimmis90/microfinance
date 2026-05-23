import { PaymentInitializationRequest } from '@/lib/types/payment';

export interface FlutterwaveClientConfig {
  secretKey: string;
  webhookSecret?: string;
  baseUrl?: string;
  options?: Record<string, unknown>;
}

export interface FlutterwaveInitPayload {
  tx_ref: string;
  amount: number;
  currency: string;
  redirect_url?: string | undefined;
  meta?: Record<string, unknown>;
}

export interface FlutterwaveVerifyPayload {
  tx_ref: string;
}

export class FlutterwaveClient {
  constructor(private readonly config: FlutterwaveClientConfig) {
    if (!config.secretKey) {
      throw new Error('FlutterwaveClient requires a secretKey.');
    }
  }

  buildInitPayload(req: PaymentInitializationRequest): FlutterwaveInitPayload {
    return {
      tx_ref: req.reference,
      amount: Number(req.amount),
      currency: req.currency,
      redirect_url: undefined,
      meta: req.metadata,
    };
  }

  buildVerifyPayload(reference: string): FlutterwaveVerifyPayload {
    return { tx_ref: reference };
  }

  verifySignature(payload: unknown, signature?: string): boolean {
    if (!signature || !this.config.webhookSecret) {
      return false;
    }

    // Placeholder signature verification: replace with actual signature verification later.
    return true;
  }

  extractReferenceFromWebhook(payload: unknown): string | undefined {
    if (!payload || typeof payload !== 'object') return undefined;
    return (payload as any)?.data?.tx_ref ?? (payload as any)?.data?.transaction_id ?? undefined;
  }
}

export default FlutterwaveClient;
