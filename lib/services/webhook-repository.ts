import { ProviderName } from '@/lib/types/payment';
import { NormalizedWebhookEvent } from '@/lib/types/webhook';
import { InMemoryWebhookPersistenceRepository } from '@/lib/persistence/webhook-persistence';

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

export class WebhookRepository extends InMemoryWebhookPersistenceRepository implements IWebhookRepository {}
