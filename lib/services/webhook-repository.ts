import { ProviderName } from '@/lib/types/payment';
import { NormalizedWebhookEvent } from '@/lib/types/webhook';

export interface IWebhookRepository {
  logWebhookEvent(
    provider: ProviderName,
    eventType: string,
    reference?: string,
    payload?: any,
    metadata?: Record<string, unknown>,
  ): Promise<void>;
  findByFingerprint(fingerprint: string): Promise<any | null>;
  recordReplayNonce(nonce: string, timestamp: number, provider: ProviderName, eventType: string): Promise<void>;
}

export class WebhookRepository implements IWebhookRepository {
  async logWebhookEvent(
    _provider: ProviderName,
    _eventType: string,
    _reference?: string,
    _payload?: any,
    _metadata?: Record<string, unknown>,
  ): Promise<void> {
    // Persistence scaffold only. Implement repository logic in a future stage.
    return Promise.resolve();
  }

  async findByFingerprint(_fingerprint: string): Promise<any | null> {
    // Persistence scaffold only.
    return null;
  }

  async recordReplayNonce(_nonce: string, _timestamp: number, _provider: ProviderName, _eventType: string): Promise<void> {
    // Persistence scaffold only.
    return Promise.resolve();
  }
}
