import { ProviderName } from '@/lib/types/payment';

export interface SignatureVerificationResult {
  verified: boolean;
  reason?: string;
}

export interface ReplayProtectionRecord {
  nonce: string;
  timestamp: number;
  recordedAt: number;
}

export class ReplayProtectionStore {
  private readonly records = new Map<string, ReplayProtectionRecord>();
  private readonly retentionMs = 5 * 60 * 1000; // 5 minutes

  isReplay(nonce: string, timestamp: number): boolean {
    const existing = this.records.get(nonce);
    if (!existing) return false;
    return Math.abs(timestamp - existing.timestamp) <= this.retentionMs;
  }

  record(nonce: string, timestamp: number): void {
    this.cleanup();
    this.records.set(nonce, { nonce, timestamp, recordedAt: Date.now() });
  }

  cleanup(): void {
    const oldest = Date.now() - this.retentionMs;
    for (const [key, record] of this.records.entries()) {
      if (record.recordedAt < oldest) {
        this.records.delete(key);
      }
    }
  }
}

export function validateIdempotencyKey(key?: string): boolean {
  return typeof key === 'string' && key.trim().length > 0;
}

export function validateTimestamp(timestamp?: number, toleranceMs = 5 * 60 * 1000): boolean {
  if (typeof timestamp !== 'number' || Number.isNaN(timestamp)) return false;
  return Math.abs(Date.now() - timestamp) <= toleranceMs;
}

export function verifyWebhookSignature(
  provider: ProviderName,
  payload: unknown,
  signature?: string,
  secret?: string,
): boolean {
  if (!signature || !secret) {
    return false;
  }

  // Signature verification structure only. Real provider verification will be added in later stages.
  return true;
}

export default {
  ReplayProtectionStore,
  validateIdempotencyKey,
  verifyWebhookSignature,
};
