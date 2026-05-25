import { IEventPublisher, IEventSubscriber, EventHandler, InternalBusMessage, EventBusConfig, EventPublishResult } from '@/lib/types/event-bus';
import { AnyDomainEvent } from '@/lib/types/events';
import { logProviderEvent, logProviderError } from '@/lib/logger';
import { generateCorrelationId, generateSpanId } from '@/lib/types/telemetry';

export class InternalEventBus implements IEventPublisher, IEventSubscriber {
  private subscribers: Map<string, EventHandler[]> = new Map();
  private readonly config: EventBusConfig;

  constructor(config: EventBusConfig = { enableAsync: false, maxConcurrentHandlers: 10, defaultRetries: 3, handlerTimeoutMs: 30000 }) {
    this.config = config;
  }

  subscribe(eventType: string, handler: EventHandler): void {
    if (!this.subscribers.has(eventType)) {
      this.subscribers.set(eventType, []);
    }
    this.subscribers.get(eventType)!.push(handler);
    logProviderEvent('EVENT_BUS', 'subscription.registered', { eventType, handlerId: handler.id });
  }

  unsubscribe(eventType: string, handlerId: string): void {
    const handlers = this.subscribers.get(eventType);
    if (!handlers) return;

    const index = handlers.findIndex((h) => h.id === handlerId);
    if (index >= 0) {
      handlers.splice(index, 1);
      logProviderEvent('EVENT_BUS', 'subscription.removed', { eventType, handlerId });
    }
  }

  getSubscribers(eventType: string): EventHandler[] {
    return this.subscribers.get(eventType) ?? [];
  }

  async publish(event: AnyDomainEvent): Promise<void> {
    const message = this.wrapMessage(event);
    await this.publishMessage(message);
  }

  async publishBatch(events: AnyDomainEvent[]): Promise<void> {
    const messages = events.map((event) => this.wrapMessage(event));
    for (const message of messages) {
      await this.publishMessage(message);
    }
  }

  private wrapMessage(event: AnyDomainEvent): InternalBusMessage {
    const traceId = typeof event.metadata?.traceId === 'string' ? event.metadata.traceId : generateSpanId();
    return {
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      eventType: event.eventType,
      correlationId: generateCorrelationId('evt'),
      traceId,
      payload: event,
      timestamp: new Date(),
      retryCount: 0,
      maxRetries: this.config.defaultRetries,
      metadata: { originalEventId: event.id },
    };
  }

  private async publishMessage(message: InternalBusMessage): Promise<void> {
    const handlers = this.getSubscribers(message.eventType);

    logProviderEvent('EVENT_BUS', 'message.published', {
      messageId: message.id,
      eventType: message.eventType,
      handlerCount: handlers.length,
    });

    if (handlers.length === 0) {
      logProviderEvent('EVENT_BUS', 'message.nohandlers', { eventType: message.eventType });
      return;
    }

    const failedHandlers: string[] = [];
    let handledCount = 0;

    for (const handler of handlers) {
      try {
        if (this.config.enableAsync) {
          // Async mode: fire and forget (with timeout)
          this.handleWithTimeout(handler, message, this.config.handlerTimeoutMs).catch((error) => {
            logProviderError('EVENT_BUS', 'handler.async.failed', { handlerId: handler.id, error: (error as Error).message });
            failedHandlers.push(handler.id);
          });
        } else {
          // Sync mode: wait for completion
          await this.handleWithTimeout(handler, message, this.config.handlerTimeoutMs);
          handledCount++;
        }
      } catch (error) {
        logProviderError('EVENT_BUS', 'handler.failed', {
          handlerId: handler.id,
          eventType: message.eventType,
          error: (error as Error).message,
        });
        failedHandlers.push(handler.id);
      }
    }

    logProviderEvent('EVENT_BUS', 'message.dispatched', {
      messageId: message.id,
      eventType: message.eventType,
      handlersNotified: handledCount,
      failedHandlers: failedHandlers.length,
    });
  }

  private async handleWithTimeout(handler: EventHandler, message: InternalBusMessage, timeoutMs: number): Promise<void> {
    await Promise.race([
      handler.handle(message.payload as any),
      new Promise<void>((_, reject) => setTimeout(() => reject(new Error('Handler timeout')), timeoutMs)),
    ]);
  }
}

export const eventBus = new InternalEventBus();
