import { PersistenceOperationRecord, PersistenceOperationType } from './types';

export class PersistenceDiagnosticsStore {
  private records: PersistenceOperationRecord[] = [];

  record(record: PersistenceOperationRecord) {
    record.success = record.success ?? false;
    this.records.push({ ...record });
  }

  complete(operationId: string, success = true, error?: string) {
    const record = this.records.find((entry) => entry.operationId === operationId && !entry.finishedAt);
    if (!record) return;
    record.finishedAt = new Date();
    record.success = success;
    if (error) record.error = error;
  }

  list() {
    return [...this.records];
  }

  clear() {
    this.records = [];
  }
}

export type { PersistenceOperationType };
