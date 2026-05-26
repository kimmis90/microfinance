import { DurableEventStore } from './durable-event-store';
import { PersistenceDiagnosticsStore } from './persistence-diagnostics';
import { persistenceEnvironment } from './persistence-environment';
import { idempotency } from '@/lib/testing/idempotency';
import { DomainEvent } from '@/lib/types/events';

export interface ReplayOptions {
  correlationId?: string;
  targetAggregateId?: string;
  debug?: boolean;
}

export class ReplayOrchestrator {
  private readonly diagnostics = new PersistenceDiagnosticsStore();
  private readonly eventStore: DurableEventStore;

  constructor(eventStore: DurableEventStore) {
    this.eventStore = eventStore;
  }

  async rebuildAggregateState(aggregateId: string): Promise<DomainEvent[]> {
    persistenceEnvironment.assertSandboxPersistence();
    const opId = `persistence_${Date.now()}_rebuild`;
    this.diagnostics.record({
      operationId: opId,
      type: 'replay',
      target: aggregateId,
      startedAt: new Date(),
    });
    const snapshot = await this.eventStore.getSnapshot(aggregateId);
    const events = await this.eventStore.replay(aggregateId);
    const result = snapshot ? [...events] : events;
    this.diagnostics.complete(opId, true);
    return result;
  }

  async replayEvents(options: ReplayOptions = {}): Promise<DomainEvent[]> {
    persistenceEnvironment.assertSandboxPersistence();
    const opId = `persistence_${Date.now()}_events`; 
    this.diagnostics.record({ operationId: opId, type: 'replay', target: options.targetAggregateId ?? 'all', traceId: options.correlationId, startedAt: new Date() });
    const events = options.targetAggregateId ? await this.eventStore.replay(options.targetAggregateId) : [];
    const replayed = [] as DomainEvent[];
    for (const event of events) {
      const idempotencyKey = `${event.aggregateId}:${event.aggregateVersion}`;
      if (idempotency.has(idempotencyKey)) continue;
      idempotency.set(idempotencyKey, true);
      replayed.push(event);
    }
    this.diagnostics.complete(opId, true);
    return replayed;
  }

  getDiagnostics() {
    return this.diagnostics.list();
  }
}
