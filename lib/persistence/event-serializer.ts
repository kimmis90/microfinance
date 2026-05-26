import { DomainEvent } from '@/lib/types/events';
import { EVENT_SCHEMA_VERSION, PersistedEventEnvelope } from './types';

export function serializeEvent(event: DomainEvent): string {
  const envelope: PersistedEventEnvelope = {
    storageId: `${event.aggregateId}:${event.aggregateVersion}:${event.id}`,
    schemaVersion: EVENT_SCHEMA_VERSION,
    serializedAt: new Date().toISOString(),
    event: {
      ...event,
      timestamp: event.timestamp instanceof Date ? event.timestamp : new Date(event.timestamp),
    },
  };
  return JSON.stringify(envelope);
}

export function deserializeEvent(serialized: string): DomainEvent {
  const envelope = JSON.parse(serialized) as PersistedEventEnvelope;
  if (envelope.schemaVersion !== EVENT_SCHEMA_VERSION) {
    throw new Error(`Unsupported event schema version: ${envelope.schemaVersion}`);
  }
  return { ...envelope.event, timestamp: new Date(envelope.event.timestamp) };
}

export function createEventStorageId(event: DomainEvent): string {
  return `${event.aggregateId}:${event.aggregateVersion}:${event.id}`;
}
