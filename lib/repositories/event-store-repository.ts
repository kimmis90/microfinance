import { DomainEvent } from '@/lib/types/events';

// Event persistence interface
export interface IEventStoreRepository {
  append(event: DomainEvent): Promise<void>;
  getEvents(aggregateId: string): Promise<DomainEvent[]>;
  getEventsSince(timestamp: Date): Promise<DomainEvent[]>;
  getEventsByType(eventType: string, limit?: number): Promise<DomainEvent[]>;
  replayEvents(aggregateId: string): Promise<DomainEvent[]>;
}

// Safe implementation scaffold
export class EventStoreRepository implements IEventStoreRepository {
  async append(_event: DomainEvent): Promise<void> {
    // Persistence scaffold only
    return Promise.resolve();
  }

  async getEvents(_aggregateId: string): Promise<DomainEvent[]> {
    // Persistence scaffold only
    return [];
  }

  async getEventsSince(_timestamp: Date): Promise<DomainEvent[]> {
    // Persistence scaffold only
    return [];
  }

  async getEventsByType(_eventType: string, _limit?: number): Promise<DomainEvent[]> {
    // Persistence scaffold only
    return [];
  }

  async replayEvents(_aggregateId: string): Promise<DomainEvent[]> {
    // Persistence scaffold only
    return [];
  }
}
