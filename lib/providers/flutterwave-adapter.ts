import IPaymentAdapter from './IProvider';
import {
  PaymentInitializationRequest,
  PaymentInitializationResult,
  ProviderVerifyResult,
  ProviderWebhookResult,
  WebhookPayload,
  ProviderName,
  PaymentStatus,
  PaymentIntent,
} from '@/lib/types/payment';
import { logProviderEvent, logProviderError } from '@/lib/logger';
import FlutterwaveClient from './clients/flutterwave-client';
import { createWebhookVerifier } from './webhook-verification';
import { resolveProviderClientConfig } from '@/lib/config/payment-config';

export class FlutterwaveAdapter implements IPaymentAdapter {
  public name = ProviderName.FLUTTERWAVE;
  private readonly client?: FlutterwaveClient;

  constructor(clientConfig?: { secretKey: string; webhookSecret?: string; baseUrl?: string }) {
    const resolvedConfig = clientConfig ?? resolveProviderClientConfig(this.name);
    if (!resolvedConfig) {
      logProviderError(this.name, 'config.missing', { provider: this.name });
      return;
    }
    this.client = new FlutterwaveClient(resolvedConfig);
  }

  async initializeTransaction(req: PaymentInitializationRequest): Promise<PaymentInitializationResult> {
    logProviderEvent(this.name, 'initialize', { reference: req.reference, amount: req.amount, currency: req.currency });
    if (!this.client) {
      logProviderError(this.name, 'initialize.failed', { reason: 'missing-config', reference: req.reference });
      return { provider: this.name, status: PaymentStatus.FAILED, reference: req.reference, raw: { error: 'missing provider configuration' } };
    }

    const payload = this.client.buildInitPayload(req);
    return { provider: this.name, status: PaymentStatus.PENDING, reference: req.reference, redirectUrl: undefined, raw: payload };
  }

  async verifyTransaction(reference: string): Promise<ProviderVerifyResult> {
    logProviderEvent(this.name, 'verify', { reference });
    if (!this.client) {
      logProviderError(this.name, 'verify.failed', { reason: 'missing-config', reference });
      return { provider: this.name, status: PaymentStatus.FAILED, reference, raw: { error: 'missing provider configuration' } };
    }

    const payload = this.client.buildVerifyPayload(reference);
    return { provider: this.name, status: PaymentStatus.PENDING, reference, raw: payload };
  }

  async handleWebhook(payload: WebhookPayload, signature?: string): Promise<ProviderWebhookResult> {
    logProviderEvent(this.name, 'webhook.received', { event: payload.event, reference: payload.payload?.data?.tx_ref ?? null });
    if (!this.client) {
      logProviderError(this.name, 'webhook.failed', { reason: 'missing-config', event: payload.event });
      return { provider: this.name, event: payload.event, reference: payload.payload?.data?.tx_ref ?? null, verified: false, handled: false, raw: payload.payload };
    }

    const verifier = createWebhookVerifier(this.name);
    const limitedSignature = signature ?? payload.signature;
    const extractedSignature = verifier.extractSignature(limitedSignature);
    const verification = await verifier.verify(payload.payload, extractedSignature);
    const reference = this.client.extractReferenceFromWebhook(payload.payload);
    return { provider: this.name, event: payload.event, reference: reference ?? null, verified: verification.verified, handled: false, raw: payload.payload };
  }

  async createPaymentIntent(intent: PaymentIntent) {
    return this.initializeTransaction({ reference: intent.id, amount: intent.amount, currency: intent.currency, metadata: intent.metadata });
  }

  async verifyPayment(reference: string): Promise<ProviderVerifyResult> {
    return this.verifyTransaction(reference);
  }
}

export default FlutterwaveAdapter;
