import { IIdempotentHandler } from '@/lib/types/reliability';
import { logProviderEvent, logProviderError } from '@/lib/logger';
import { prisma } from '@/lib/db';

// Idempotent Processing Structure

export interface IdempotencyRecord {
  id: string;
  idempotencyKey: string;
  operationType: string;
  requestFingerprint: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  result?: any;
  error?: string;
  createdAt: Date;
  completedAt?: Date;
  expiresAt: Date;
  metadata?: Record<string, unknown>;
}

export class IdempotentProcessor {
  private records: Map<string, IdempotencyRecord> = new Map();
  private readonly retentionMs = 24 * 60 * 60 * 1000; // 24 hours

  async checkIdempotency(idempotencyKey: string, fingerprint: string): Promise<IdempotencyRecord | null> {
    const record = this.records.get(idempotencyKey);

    if (!record) {
      return null;
    }

    // Check expiration
    if (record.expiresAt < new Date()) {
      this.records.delete(idempotencyKey);
      return null;
    }

    // Fingerprint mismatch indicates duplicate request with different data
    if (record.requestFingerprint !== fingerprint) {
      logProviderError('IDEMPOTENCY', 'fingerprint.mismatch', {
        idempotencyKey,
        existingFingerprint: record.requestFingerprint,
        newFingerprint: fingerprint,
      });

      throw new Error('Idempotency key reused with different request data');
    }

    return record;
  }

  async registerOperation(
    idempotencyKey: string,
    operationType: string,
    fingerprint: string,
    metadata?: Record<string, unknown>
  ): Promise<IdempotencyRecord> {
    const record: IdempotencyRecord = {
      id: `idempotent_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      idempotencyKey,
      operationType,
      requestFingerprint: fingerprint,
      status: 'PENDING',
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + this.retentionMs),
      metadata,
    };

    this.records.set(idempotencyKey, record);

    logProviderEvent('IDEMPOTENCY', 'operation.registered', {
      idempotencyKey,
      operationType,
      status: record.status,
    });

    return record;
  }

  async markCompleted(idempotencyKey: string, result: any): Promise<void> {
    const record = this.records.get(idempotencyKey);

    if (!record) {
      logProviderError('IDEMPOTENCY', 'record.not_found', { idempotencyKey });
      return;
    }

    record.status = 'COMPLETED';
    record.result = result;
    record.completedAt = new Date();

    logProviderEvent('IDEMPOTENCY', 'operation.completed', {
      idempotencyKey,
      operationType: record.operationType,
    });
  }

  async markFailed(idempotencyKey: string, error: string): Promise<void> {
    const record = this.records.get(idempotencyKey);

    if (!record) {
      logProviderError('IDEMPOTENCY', 'record.not_found', { idempotencyKey });
      return;
    }

    record.status = 'FAILED';
    record.error = error;
    record.completedAt = new Date();

    logProviderError('IDEMPOTENCY', 'operation.failed', {
      idempotencyKey,
      operationType: record.operationType,
      error,
    });
  }

  cleanup(): void {
    const now = new Date();
    let expiredCount = 0;

    for (const [key, record] of this.records) {
      if (record.expiresAt < now) {
        this.records.delete(key);
        expiredCount++;
      }
    }

    if (expiredCount > 0) {
      logProviderEvent('IDEMPOTENCY', 'cleanup.completed', {
        expiredRecords: expiredCount,
        remainingRecords: this.records.size,
      });
    }
  }

  getRecord(idempotencyKey: string): IdempotencyRecord | undefined {
    return this.records.get(idempotencyKey);
  }

  getStats(): {
    totalRecords: number;
    pendingOperations: number;
    completedOperations: number;
    failedOperations: number;
  } {
    const stats = {
      totalRecords: this.records.size,
      pendingOperations: 0,
      completedOperations: 0,
      failedOperations: 0,
    };

    for (const record of this.records.values()) {
      if (record.status === 'PENDING') stats.pendingOperations++;
      else if (record.status === 'COMPLETED') stats.completedOperations++;
      else if (record.status === 'FAILED') stats.failedOperations++;
    }

    return stats;
  }
}

// Idempotent Event Handler Wrapper

export class IdempotentEventHandlerWrapper {
  constructor(private processor: IdempotentProcessor) {}

  async handleWithIdempotency<T>(
    idempotencyKey: string,
    operationType: string,
    handler: () => Promise<T>,
    fingerprint?: string
  ): Promise<T> {
    const fp = fingerprint || `${operationType}_${Date.now()}`;

    // Check if already processed
    const existing = await this.processor.checkIdempotency(idempotencyKey, fp);

    if (existing) {
      if (existing.status === 'COMPLETED') {
        logProviderEvent('IDEMPOTENCY', 'operation.cached', {
          idempotencyKey,
          operationType,
        });

        return existing.result as T;
      }

      if (existing.status === 'FAILED') {
        logProviderError('IDEMPOTENCY', 'operation.previous.failed', {
          idempotencyKey,
          operationType,
          previousError: existing.error,
        });

        throw new Error(`Previous attempt failed: ${existing.error}`);
      }

      // PENDING - return and let caller retry
      throw new Error('Operation is still being processed');
    }

    // Register new operation
    await this.processor.registerOperation(idempotencyKey, operationType, fp);

    try {
      const result = await handler();
      await this.processor.markCompleted(idempotencyKey, result);
      return result;
    } catch (error) {
      await this.processor.markFailed(idempotencyKey, (error as Error).message);
      throw error;
    }
  }
}

// Run periodic cleanup
setInterval(() => {
  idempotentProcessor.cleanup();
}, 60 * 60 * 1000); // Every hour

export const idempotentProcessor = new IdempotentProcessor();
