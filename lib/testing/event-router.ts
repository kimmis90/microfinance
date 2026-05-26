import { sandbox } from './sandbox';

export type Event = {
  id: string;
  type: string;
  payload: unknown;
  correlationId?: string;
  createdAt: string;
};

export type EventHandler = (e: Event) => Promise<void> | void;

export type EventValidator = (e: Event) => boolean;

export class InMemoryEventStore {
  private events: Event[] = [];

  append(e: Event) {
    this.events.push(e);
  }

  list() {
    return [...this.events];
  }

  clear() {
    this.events = [];
  }
}

type HandlerEntry = {
  handler: EventHandler;
  validator?: EventValidator;
};

export class EventRouter {
  private handlers: Map<string, HandlerEntry[]> = new Map();
  private store: InMemoryEventStore;
  private defaultRetries = 3;

  constructor(store?: InMemoryEventStore) {
    this.store = store ?? new InMemoryEventStore();
  }

  // register with optional validator for typed subscription validation
  register(type: string, handler: EventHandler, validator?: EventValidator) {
    const list = this.handlers.get(type) ?? [];
    list.push({ handler, validator });
    this.handlers.set(type, list);
  }

  private async invokeWithRetry(entry: HandlerEntry, event: Event, maxRetries = this.defaultRetries) {
    let attempt = 0;
    while (attempt <= maxRetries) {
      try {
        // validator check before invoke
        if (entry.validator && !entry.validator(event)) {
          throw new Error('Event validation failed for handler');
        }
        await entry.handler(event);
        return;
      } catch (err) {
        attempt += 1;
        if (attempt > maxRetries) {
          // final failure bubbled to caller (router will swallow, recovery can be used)
          throw err;
        }
        // small backoff for tests (non-blocking)
        await new Promise((res) => setTimeout(res, 5 * attempt));
      }
    }
  }

  async route(event: Event) {
    if (!sandbox.isEnabled()) throw new Error('Event routing disabled: sandbox is off');
    // validation
    if (!event || !event.id || !event.type) throw new Error('Invalid event');
    this.store.append(event);

    const entries = this.handlers.get(event.type) ?? [];
    for (const entry of entries) {
      try {
        await this.invokeWithRetry(entry, event);
      } catch (err) {
        // swallow to keep routing resilient; recovery orchestrator can subscribe to failure events
      }
    }
  }

  async replay(filter?: (e: Event) => boolean) {
    const toReplay = this.store.list().filter(filter ?? (() => true));
    for (const e of toReplay) {
      await this.route(e);
    }
  }

  getStore() {
    return this.store;
  }
}
