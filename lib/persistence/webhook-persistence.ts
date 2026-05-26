import { ProviderName } from '@/lib/types/payment';
import { persistenceEnvironment } from './persistence-environment';

export interface WebhookEventLog {
  id: string;
  provider: ProviderName;
  eventType: string;
  reference?: string;
  payload: any;
  metadata?: Record<string, unknown>;
  loggedAt: Date;
}

export interface WebhookReplayRecord {
  nonce: string;
  timestamp: number;
  provider: ProviderName;
  eventType: string;
  recordedAt: Date;
}

export class InMemoryWebhookPersistenceRepository {
  private readonly logs: WebhookEventLog[] = [];
  private readonly replayNonces: WebhookReplayRecord[] = [];

  async logWebhookEvent(
    provider: ProviderName,
    eventType: string,
    reference?: string,
    payload?: any,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    persistenceEnvironment.assertSandboxPersistence();
    this.logs.push({
      id: `webhook_log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      provider,
      eventType,
      reference,
      payload,
      metadata,
      loggedAt: new Date(),
    });
  }

  async findByFingerprint(fingerprint: string): Promise<any | null> {
    persistenceEnvironment.assertSandboxPersistence();
    return this.logs.find((entry) => entry.metadata?.fingerprint === fingerprint) ?? null;
  }

  async recordReplayNonce(nonce: string, timestamp: number, provider: ProviderName, eventType: string): Promise<void> {
    persistenceEnvironment.assertSandboxPersistence();
    this.replayNonces.push({
      nonce,
      timestamp,
      provider,
      eventType,
      recordedAt: new Date(),
    });
  }
}
