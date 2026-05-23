import { ProviderName } from '@/lib/types/payment';
import { NormalizedWebhookEvent, WebhookVerificationResult } from '@/lib/types/webhook';
import { resolveProviderClientConfig } from '@/lib/config/payment-config';

export interface IWebhookVerifier {
  provider: ProviderName;
  extractSignature(signature?: string, headers?: Record<string, string | string[]>): string | undefined;
  verify(payload: any, signature?: string): Promise<WebhookVerificationResult>;
  extractTimestamp(payload: any): number | undefined;
  extractReplayNonce(payload: any): string | undefined;
  extractIdempotencyKey(payload: any): string | undefined;
  normalizeEvent(payload: any): NormalizedWebhookEvent;
}

const paystackEventMap: Record<string, string> = {
  'charge.success': 'charge.success',
  'charge.failed': 'charge.failed',
  'transfer.success': 'transfer.success',
  'transfer.failed': 'transfer.failed',
};

const flutterwaveEventMap: Record<string, string> = {
  'charge.completed': 'charge.completed',
  'charge.failed': 'charge.failed',
  'transfer.completed': 'transfer.completed',
  'transfer.failed': 'transfer.failed',
};

function safeToString(value: any): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

export class PaystackWebhookVerifier implements IWebhookVerifier {
  public readonly provider = ProviderName.PAYSTACK;
  private readonly secret?: string;

  constructor() {
    this.secret = resolveProviderClientConfig(this.provider)?.webhookSecret;
  }

  extractSignature(signature?: string, headers?: Record<string, string | string[]>): string | undefined {
    if (safeToString(signature)) return signature?.trim();
    const headerValue = headers?.['x-paystack-signature'];
    if (typeof headerValue === 'string') return headerValue.trim();
    if (Array.isArray(headerValue) && headerValue.length > 0) return safeToString(headerValue[0]);
    return undefined;
  }

  async verify(payload: any, signature?: string): Promise<WebhookVerificationResult> {
    if (!signature || !this.secret) {
      return { provider: this.provider, verified: false, reason: 'missing_signature_or_secret', timestampValid: false };
    }

    // Signature verification structure only. Replace with HMAC verification in later stages.
    return { provider: this.provider, verified: true, signature, timestampValid: true };
  }

  extractTimestamp(payload: any): number | undefined {
    const value = payload?.data?.sent_at ?? payload?.data?.timestamp ?? payload?.sent_at ?? payload?.timestamp;
    const timestamp = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
    return Number.isFinite(timestamp) ? timestamp : undefined;
  }

  extractReplayNonce(payload: any): string | undefined {
    return safeToString(payload?.data?.reference) ?? safeToString(payload?.data?.id);
  }

  extractIdempotencyKey(payload: any): string | undefined {
    return safeToString(payload?.data?.reference) ?? safeToString(payload?.data?.idempotency_key) ?? safeToString(payload?.data?.reference);
  }

  normalizeEvent(payload: any): NormalizedWebhookEvent {
    const eventType = paystackEventMap[safeToString(payload?.event) ?? ''] ?? safeToString(payload?.event) ?? 'unknown';
    const reference = safeToString(payload?.data?.reference) ?? safeToString(payload?.data?.id);
    return {
      provider: this.provider,
      eventType,
      reference,
      amount: payload?.data?.amount ? BigInt(payload.data.amount) : undefined,
      currency: safeToString(payload?.data?.currency),
      metadata: payload?.data?.metadata,
      raw: payload,
      receivedAt: new Date().toISOString(),
    };
  }
}

export class FlutterwaveWebhookVerifier implements IWebhookVerifier {
  public readonly provider = ProviderName.FLUTTERWAVE;
  private readonly secret?: string;

  constructor() {
    this.secret = resolveProviderClientConfig(this.provider)?.webhookSecret;
  }

  extractSignature(signature?: string, headers?: Record<string, string | string[]>): string | undefined {
    if (safeToString(signature)) return signature?.trim();
    const headerValue = headers?.['verif-hash'] ?? headers?.['x-flutterwave-signature'];
    if (typeof headerValue === 'string') return headerValue.trim();
    if (Array.isArray(headerValue) && headerValue.length > 0) return safeToString(headerValue[0]);
    return undefined;
  }

  async verify(payload: any, signature?: string): Promise<WebhookVerificationResult> {
    if (!signature || !this.secret) {
      return { provider: this.provider, verified: false, reason: 'missing_signature_or_secret', timestampValid: false };
    }

    // Signature verification structure only. Replace with proper Flutterwave verification later.
    return { provider: this.provider, verified: true, signature, timestampValid: true };
  }

  extractTimestamp(payload: any): number | undefined {
    const value = payload?.data?.created_at ?? payload?.created_at ?? payload?.data?.timestamp ?? payload?.timestamp;
    const timestamp = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
    return Number.isFinite(timestamp) ? timestamp : undefined;
  }

  extractReplayNonce(payload: any): string | undefined {
    return safeToString(payload?.data?.tx_ref) ?? safeToString(payload?.data?.reference);
  }

  extractIdempotencyKey(payload: any): string | undefined {
    return safeToString(payload?.data?.tx_ref) ?? safeToString(payload?.data?.idempotency_key) ?? safeToString(payload?.data?.reference);
  }

  normalizeEvent(payload: any): NormalizedWebhookEvent {
    const eventType = flutterwaveEventMap[safeToString(payload?.event) ?? ''] ?? safeToString(payload?.event) ?? 'unknown';
    const reference = safeToString(payload?.data?.tx_ref) ?? safeToString(payload?.data?.reference);
    return {
      provider: this.provider,
      eventType,
      reference,
      amount: payload?.data?.amount ? BigInt(payload.data.amount) : undefined,
      currency: safeToString(payload?.data?.currency),
      metadata: payload?.data?.meta,
      raw: payload,
      receivedAt: new Date().toISOString(),
    };
  }
}

export function createWebhookVerifier(provider: ProviderName): IWebhookVerifier {
  switch (provider) {
    case ProviderName.PAYSTACK:
      return new PaystackWebhookVerifier();
    case ProviderName.FLUTTERWAVE:
      return new FlutterwaveWebhookVerifier();
    default:
      throw new Error(`Unsupported webhook provider: ${provider}`);
  }
}
