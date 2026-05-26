import { DomainEvent } from '@/lib/types/events';
import { InMemoryDurableEventStore } from '@/lib/persistence/durable-event-store';
import { deserializeEvent } from '@/lib/persistence/event-serializer';

// Event persistence interface
export interface IEventStoreRepository {
  append(event: DomainEvent): Promise<void>;
  getEvents(aggregateId: string): Promise<DomainEvent[]>;
  getEventsSince(timestamp: Date): Promise<DomainEvent[]>;
  getEventsByType(eventType: string, limit?: number): Promise<DomainEvent[]>;
  replayEvents(aggregateId: string): Promise<DomainEvent[]>;
}

// Safe implementation scaffold
export class EventStoreRepository extends InMemoryDurableEventStore implements IEventStoreRepository {
  async getEventsByType(eventType: string, limit = 100): Promise<DomainEvent[]> {
    return this.eventStream
      .filter((entry) => entry.event.eventType === eventType)
      .sort((a, b) => a.event.aggregateVersion - b.event.aggregateVersion)
      .slice(0, limit)
      .map((entry) => deserializeEvent(JSON.stringify(entry)));
  }

  async replayEvents(aggregateId: string): Promise<DomainEvent[]> {
    return this.replay(aggregateId);
  }
}
