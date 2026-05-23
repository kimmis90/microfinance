import { DomainEvent, AnyDomainEvent, EventStore } from '@/lib/types/events';
import { logProviderEvent } from '@/lib/logger';

export class InMemoryEventStore implements EventStore {
  private events: DomainEvent[] = [];
  private readonly maxRetentionMs = 24 * 60 * 60 * 1000; // 24 hours

  async append(event: DomainEvent): Promise<void> {
    logProviderEvent('EVENT_STORE', 'event.appended', {
      eventType: event.eventType,
      aggregateId: event.aggregateId,
      aggregateVersion: event.aggregateVersion,
    });

    this.events.push(event);
    this.cleanup();
  }

  async getEvents(aggregateId: string): Promise<DomainEvent[]> {
    return this.events.filter((evt) => evt.aggregateId === aggregateId).sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }

  async getEventsSince(timestamp: Date): Promise<DomainEvent[]> {
    return this.events.filter((evt) => evt.timestamp >= timestamp).sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }

  private cleanup(): void {
    const cutoff = Date.now() - this.maxRetentionMs;
    this.events = this.events.filter((evt) => evt.timestamp.getTime() >= cutoff);
  }
}

export const eventStore = new InMemoryEventStore();
