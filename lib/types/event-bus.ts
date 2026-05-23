import { AnyDomainEvent, DomainEvent } from '@/lib/types/events';

export interface IEventPublisher {
  publish(event: AnyDomainEvent): Promise<void>;
  publishBatch(events: AnyDomainEvent[]): Promise<void>;
}

export interface IEventSubscriber {
  subscribe(eventType: string, handler: EventHandler): void;
  unsubscribe(eventType: string, handlerId: string): void;
  getSubscribers(eventType: string): EventHandler[];
}

export interface EventHandler {
  id: string;
  handle(event: AnyDomainEvent): Promise<void>;
}

export interface InternalBusMessage<T = any> {
  id: string;
  eventType: string;
  correlationId: string;
  traceId: string;
  payload: T;
  timestamp: Date;
  retryCount: number;
  maxRetries: number;
  metadata?: Record<string, unknown>;
}

export interface EventBusConfig {
  enableAsync: boolean;
  maxConcurrentHandlers: number;
  defaultRetries: number;
  handlerTimeoutMs: number;
}

export interface EventPublishResult {
  messageId: string;
  eventType: string;
  published: boolean;
  handlersNotified: number;
  failedHandlers: string[];
  publishedAt: Date;
}
