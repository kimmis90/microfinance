import { DomainEvent, EventStore } from '@/lib/types/events';
import { persistenceEnvironment } from './persistence-environment';
import { deserializeEvent, serializeEvent } from './event-serializer';
import { EventStreamSnapshot, PersistedEventEnvelope } from './types';

export interface DurableEventStore extends EventStore {
  append(event: DomainEvent): Promise<void>;
  replay(aggregateId: string): Promise<DomainEvent[]>;
  storeSnapshot(snapshot: EventStreamSnapshot): Promise<void>;
  getSnapshot(aggregateId: string): Promise<EventStreamSnapshot | null>;
}

export class InMemoryDurableEventStore implements DurableEventStore {
  protected eventStream: PersistedEventEnvelope[] = [];
  private readonly snapshots = new Map<string, EventStreamSnapshot>();
  private readonly maxRetentionMs = 24 * 60 * 60 * 1000; // 24 hours

  async append(event: DomainEvent): Promise<void> {
    persistenceEnvironment.assertSandboxPersistence();
    const stream = await this.getEvents(event.aggregateId);
    const expectedVersion = stream.length === 0 ? 1 : stream[stream.length - 1].aggregateVersion + 1;
    if (event.aggregateVersion !== expectedVersion) {
      throw new Error(`Aggregate version conflict: expected ${expectedVersion}, got ${event.aggregateVersion}`);
    }
    const serialized = serializeEvent(event);
    const envelope: PersistedEventEnvelope = JSON.parse(serialized);
    this.eventStream.push(envelope);
    this.cleanup();
  }

  async getEvents(aggregateId: string): Promise<DomainEvent[]> {
    persistenceEnvironment.assertSandboxPersistence();
    return this.eventStream
      .filter((entry) => entry.event.aggregateId === aggregateId)
      .sort((a, b) => a.event.aggregateVersion - b.event.aggregateVersion)
      .map((entry) => deserializeEvent(JSON.stringify(entry)));
  }

  async getEventsSince(timestamp: Date): Promise<DomainEvent[]> {
    persistenceEnvironment.assertSandboxPersistence();
    return this.eventStream
      .filter((entry) => new Date(entry.event.timestamp) >= timestamp)
      .sort((a, b) => new Date(a.event.timestamp).getTime() - new Date(b.event.timestamp).getTime())
      .map((entry) => deserializeEvent(JSON.stringify(entry)));
  }

  async getEventsByType(eventType: string, limit = 100): Promise<DomainEvent[]> {
    persistenceEnvironment.assertSandboxPersistence();
    return this.eventStream
      .filter((entry) => entry.event.eventType === eventType)
      .sort((a, b) => a.event.aggregateVersion - b.event.aggregateVersion)
      .slice(0, limit)
      .map((entry) => deserializeEvent(JSON.stringify(entry)));
  }

  async replay(aggregateId: string): Promise<DomainEvent[]> {
    persistenceEnvironment.assertSandboxPersistence();
    const snapshot = await this.getSnapshot(aggregateId);
    const events = await this.getEvents(aggregateId);
    if (!snapshot) {
      return events;
    }
    return events.filter((event) => event.aggregateVersion > snapshot.snapshotVersion);
  }

  async storeSnapshot(snapshot: EventStreamSnapshot): Promise<void> {
    persistenceEnvironment.assertSandboxPersistence();
    if (snapshot.snapshotVersion < (this.snapshots.get(snapshot.aggregateId)?.snapshotVersion ?? 0)) {
      throw new Error('Cannot store older snapshot version');
    }
    this.snapshots.set(snapshot.aggregateId, snapshot);
  }

  async getSnapshot(aggregateId: string): Promise<EventStreamSnapshot | null> {
    persistenceEnvironment.assertSandboxPersistence();
    return this.snapshots.get(aggregateId) ?? null;
  }

  private cleanup() {
    const cutoff = Date.now() - this.maxRetentionMs;
    this.eventStream = this.eventStream.filter((entry) => new Date(entry.event.timestamp).getTime() >= cutoff);
  }
}

export const durableEventStore = new InMemoryDurableEventStore();
