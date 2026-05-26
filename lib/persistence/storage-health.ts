import { PersistenceOperationRecord } from './types';

export interface StorageHealthStatus {
  service: string;
  healthy: boolean;
  lastCheckedAt: Date;
  details?: string;
}

export class PersistenceHealthCheck {
  private lastStatus: StorageHealthStatus | null = null;

  async checkService(service: string): Promise<StorageHealthStatus> {
    const status: StorageHealthStatus = {
      service,
      healthy: true,
      lastCheckedAt: new Date(),
      details: 'Sandbox persistence is operating in-memory and isolated.',
    };
    this.lastStatus = status;
    return status;
  }

  getLastStatus(): StorageHealthStatus | null {
    return this.lastStatus;
  }

  recordOperation(_operation: PersistenceOperationRecord) {
    return;
  }
}
