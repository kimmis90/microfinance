export interface DistributedLockRequest {
  resource: string;
  ownerId: string;
  ttlMs?: number;
}

export interface DistributedLockHandle {
  resource: string;
  ownerId: string;
  acquiredAt: Date;
  expiresAt: Date;
}

export interface IDistributedLockManager {
  acquire(request: DistributedLockRequest): Promise<DistributedLockHandle>;
  release(handle: DistributedLockHandle): Promise<void>;
  isLocked(resource: string): Promise<boolean>;
}

export class NoopDistributedLockManager implements IDistributedLockManager {
  async acquire(request: DistributedLockRequest): Promise<DistributedLockHandle> {
    return {
      resource: request.resource,
      ownerId: request.ownerId,
      acquiredAt: new Date(),
      expiresAt: new Date(Date.now() + (request.ttlMs ?? 1000)),
    };
  }

  async release(_handle: DistributedLockHandle): Promise<void> {
    return Promise.resolve();
  }

  async isLocked(_resource: string): Promise<boolean> {
    return false;
  }
}
