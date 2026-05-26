export type DistributedLockMode = 'exclusive' | 'shared';

export interface DistributedLockRequest {
  resource: string;
  ownerId: string;
  ttlMs?: number;
  waitTimeoutMs?: number;
  lockMode?: DistributedLockMode;
  transactionId?: string;
  metadata?: Record<string, unknown>;
}

export interface TransactionalDistributedLockRequest extends DistributedLockRequest {
  transactionId: string;
}

export interface DistributedLockHandle {
  lockId: string;
  resource: string;
  ownerId: string;
  transactionId?: string;
  lockMode: DistributedLockMode;
  acquiredAt: Date;
  expiresAt: Date;
  metadata?: Record<string, unknown>;
}

export interface LockAcquisitionResult {
  success: boolean;
  handle?: DistributedLockHandle;
  conflictReason?: string;
}

export interface IDistributedLockManager {
  acquire(request: DistributedLockRequest): Promise<DistributedLockHandle>;
  release(handle: DistributedLockHandle): Promise<void>;
  isLocked(resource: string): Promise<boolean>;
}

export interface ITransactionalLockManager extends IDistributedLockManager {
  acquireForTransaction(request: TransactionalDistributedLockRequest): Promise<DistributedLockHandle>;
  releaseTransactionLocks(transactionId: string): Promise<void>;
}

export class NoopDistributedLockManager implements ITransactionalLockManager {
  async acquire(request: DistributedLockRequest): Promise<DistributedLockHandle> {
    return {
      lockId: `lock_${request.resource}_${Date.now()}`,
      resource: request.resource,
      ownerId: request.ownerId,
      transactionId: request.transactionId,
      lockMode: request.lockMode ?? 'exclusive',
      acquiredAt: new Date(),
      expiresAt: new Date(Date.now() + (request.ttlMs ?? 1000)),
      metadata: request.metadata,
    };
  }

  async release(_handle: DistributedLockHandle): Promise<void> {
    return Promise.resolve();
  }

  async isLocked(_resource: string): Promise<boolean> {
    return false;
  }

  async acquireForTransaction(request: TransactionalDistributedLockRequest): Promise<DistributedLockHandle> {
    return this.acquire({
      ...request,
      lockMode: request.lockMode ?? 'exclusive',
    });
  }

  async releaseTransactionLocks(_transactionId: string): Promise<void> {
    return Promise.resolve();
  }
}
