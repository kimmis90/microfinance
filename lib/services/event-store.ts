import { EventStore } from '@/lib/types/events';
import { InMemoryDurableEventStore, durableEventStore } from '@/lib/persistence/durable-event-store';

export const eventStore: EventStore = durableEventStore;

export type { InMemoryDurableEventStore as InMemoryEventStore };
export { durableEventStore };

