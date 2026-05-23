import { ProviderName, WebhookPayload } from '@/lib/types/payment';
import { logProviderEvent, logProviderError } from '@/lib/logger';
import { createWebhookVerifier, IWebhookVerifier } from '@/lib/providers/webhook-verification';
import { ReplayProtectionStore, validateIdempotencyKey, validateTimestamp } from '@/lib/providers/webhook-security';
import { WebhookProcessingResult, WebhookValidationResult, NormalizedWebhookEvent } from '@/lib/types/webhook';
import { WebhookRepository } from '@/lib/services/webhook-repository';
import IdempotencyService from '@/lib/services/idempotency-service';

export class WebhookService {
  static replayProtection = new ReplayProtectionStore();
  static repository = new WebhookRepository();

  static validatePayload(payload: WebhookPayload): WebhookValidationResult {
    if (!payload || typeof payload !== 'object') {
      return { valid: false, errorCode: 'invalid_payload', errorMessage: 'Webhook payload is required' };
    }

    if (!payload.provider) {
      return { valid: false, errorCode: 'missing_provider', errorMessage: 'Webhook provider is required' };
    }

    if (!payload.event || typeof payload.event !== 'string') {
      return { valid: false, errorCode: 'missing_event', errorMessage: 'Webhook event is required' };
    }

    if (payload.payload == null) {
      return { valid: false, errorCode: 'missing_payload_body', errorMessage: 'Webhook request body is required' };
    }

    return { valid: true };
  }

  static async processWebhook(payload: WebhookPayload, headers?: Record<string, string | string[]>): Promise<WebhookProcessingResult> {
    const validation = this.validatePayload(payload);
    if (!validation.valid) {
      logProviderError('WEBHOOK', 'validation.failed', validation);
      return { success: false, status: 'invalid', code: validation.errorCode ?? 'validation_failed', message: validation.errorMessage ?? 'Payload validation failed' };
    }

    let verifier: IWebhookVerifier;
    try {
      verifier = createWebhookVerifier(payload.provider);
    } catch (error) {
      logProviderError('WEBHOOK', 'provider.unsupported', { provider: payload.provider, error: (error as Error).message });
      return { success: false, status: 'invalid', code: 'unsupported_provider', message: 'Webhook provider is not supported' };
    }

    const signature = verifier.extractSignature(payload.signature, headers);
    if (!signature) {
      logProviderError('WEBHOOK', 'signature.missing', { provider: payload.provider });
      return { success: false, status: 'invalid', code: 'missing_signature', message: 'Webhook signature is missing' };
    }

    const verification = await verifier.verify(payload.payload, signature);
    if (!verification.verified) {
      logProviderError('WEBHOOK', 'signature.failed', { provider: payload.provider, reason: verification.reason });
      return { success: false, status: 'unverified', code: 'signature_verification_failed', message: 'Webhook signature verification failed' };
    }

    const timestamp = verifier.extractTimestamp(payload.payload);
    if (!validateTimestamp(timestamp)) {
      logProviderError('WEBHOOK', 'timestamp.invalid', { provider: payload.provider, timestamp });
      return { success: false, status: 'invalid', code: 'timestamp_invalid', message: 'Webhook timestamp validation failed' };
    }

    const nonce = verifier.extractReplayNonce(payload.payload);
    const eventType = payload.event;
    if (nonce && timestamp !== undefined && this.replayProtection.isReplay(nonce, timestamp)) {
      logProviderEvent('WEBHOOK', 'replay.detected', { provider: payload.provider, eventType, nonce });
      return { success: false, status: 'duplicate', code: 'replay_detected', message: 'Duplicate webhook delivery detected' };
    }

    if (nonce && timestamp !== undefined) {
      this.replayProtection.record(nonce, timestamp);
      await this.repository.recordReplayNonce(nonce, timestamp, payload.provider, eventType);
    }

    const idempotencyKey = verifier.extractIdempotencyKey(payload.payload);
    if (idempotencyKey && !validateIdempotencyKey(idempotencyKey)) {
      logProviderError('WEBHOOK', 'idempotency.invalid', { provider: payload.provider, idempotencyKey });
      return { success: false, status: 'invalid', code: 'invalid_idempotency_key', message: 'Invalid webhook idempotency key' };
    }

    if (idempotencyKey && (await IdempotencyService.exists(idempotencyKey))) {
      logProviderEvent('WEBHOOK', 'idempotency.duplicate', { provider: payload.provider, idempotencyKey });
      return { success: false, status: 'duplicate', code: 'duplicate_idempotency_key', message: 'Webhook has already been processed' };
    }

    const fingerprint = IdempotencyService.generateRequestFingerprint(payload.payload);
    if (idempotencyKey) {
      await IdempotencyService.registerRequest(idempotencyKey, fingerprint, { provider: payload.provider, event: payload.event });
    }

    const normalizedEvent = verifier.normalizeEvent(payload.payload);
    await this.repository.logWebhookEvent(payload.provider, normalizedEvent.eventType, normalizedEvent.reference, payload.payload, normalizedEvent.metadata);

    const routeResult = await this.routeToInternalEvent(normalizedEvent);
    const audit = {
      provider: payload.provider,
      eventType: normalizedEvent.eventType,
      reference: normalizedEvent.reference,
      status: routeResult.success ? 'accepted' : 'rejected',
      reason: routeResult.reason,
      receivedAt: normalizedEvent.receivedAt,
    };

    logProviderEvent('WEBHOOK', 'processed', audit);

    return {
      success: routeResult.success,
      status: routeResult.success ? 'accepted' : 'rejected',
      code: routeResult.success ? 'accepted' : 'routing_rejected',
      message: routeResult.success ? 'Webhook processed and normalized' : 'Webhook routing was rejected',
      normalizedEvent,
      audit,
    };
  }

  static async logWebhook(payload: WebhookPayload, signature?: string): Promise<{ id?: string }> {
    // Compatibility scaffold. Use processWebhook for the full webhook pipeline.
    logProviderEvent('WEBHOOK', 'log.request', { provider: payload.provider, event: payload.event, signature: Boolean(signature) });
    return Promise.resolve({ id: undefined });
  }

  static async routeToInternalEvent(normalizedEvent: NormalizedWebhookEvent): Promise<{ success: boolean; reason?: string }> {
    // Event routing scaffold only. Implement event bus or handler dispatch in later stages.
    return { success: true };
  }
}

export default WebhookService;
