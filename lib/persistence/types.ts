import { DomainEvent } from '@/lib/types/events';

export const EVENT_SCHEMA_VERSION = 1;

export interface PersistedEventEnvelope {
  storageId: string;
  schemaVersion: number;
  serializedAt: string;
  event: DomainEvent;
}

export interface EventStreamSnapshot {
  id: string;
  aggregateId: string;
  snapshotVersion: number;
  state: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

export type PersistenceOperationType = 'read' | 'write' | 'snapshot' | 'replay' | 'validate';

export interface PersistenceOperationRecord {
  operationId: string;
  type: PersistenceOperationType;
  target: string;
  details?: Record<string, unknown>;
  traceId?: string;
  startedAt: Date;
  finishedAt?: Date;
  success?: boolean;
  error?: string;
}

export interface OptimisticEntity {
  id: string;
  version: number;
}

export type PersistenceMode = 'sandbox' | 'durable';

export interface UnitOfWorkEntry<T> {
  entity: T;
  state: 'new' | 'dirty' | 'removed';
}
