import { ProviderName } from './payment';

export type WebhookValidationStatus = 'valid' | 'invalid' | 'unverified' | 'duplicate' | 'accepted' | 'rejected';

export interface RawWebhookRequest {
  provider: ProviderName;
  event: string;
  signature?: string;
  payload: any;
  headers?: Record<string, string | string[]>;
  idempotencyKey?: string;
}

export interface WebhookVerificationResult {
  provider: ProviderName;
  verified: boolean;
  reason?: string;
  signature?: string;
  timestampValid: boolean;
}

export interface NormalizedWebhookEvent {
  provider: ProviderName;
  eventType: string;
  reference?: string;
  amount?: bigint;
  currency?: string;
  metadata?: Record<string, unknown>;
  raw: any;
  receivedAt: string;
}

export interface WebhookProcessingResult {
  success: boolean;
  status: WebhookValidationStatus;
  code: string;
  message: string;
  normalizedEvent?: NormalizedWebhookEvent;
  audit?: WebhookAuditRecord;
}

export interface WebhookAuditRecord {
  provider: ProviderName;
  eventType: string;
  reference?: string;
  status: string;
  reason?: string;
  receivedAt: string;
}

export interface WebhookValidationResult {
  valid: boolean;
  errorCode?: string;
  errorMessage?: string;
}

export interface WebhookReplayRecord {
  nonce: string;
  timestamp: number;
  provider: ProviderName;
  eventType: string;
}
