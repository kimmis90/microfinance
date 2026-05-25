import { Telemetry, Metric, DistributedTrace, CorrelationContext, Metric as TelemetryMetric } from '@/lib/types/telemetry';
import { logProviderEvent, logProviderError } from '@/lib/logger';

// Observability Integration Layer

export interface ObservabilityConfig {
  enableTracing: boolean;
  enableMetrics: boolean;
  enableProfiling: boolean;
  sampleRate: number; // 0 to 1
}

export interface MetricsHook {
  onOperationStart(operationName: string, context: Record<string, unknown>): string;
  onOperationEnd(operationId: string, durationMs: number, status: 'SUCCESS' | 'FAILURE', error?: Error): void;
  onEventPublished(eventType: string, correlationId: string): void;
  onEventConsumed(eventType: string, correlationId: string, durationMs: number): void;
  onJobQueued(jobType: string, jobId: string): void;
  onJobProcessed(jobType: string, jobId: string, durationMs: number, status: 'SUCCESS' | 'FAILURE'): void;
  onNotificationSent(channel: string, recipientId: string, status: 'SUCCESS' | 'FAILURE'): void;
  recordCustomMetric(name: string, value: number, unit: string, tags?: Record<string, string>): void;
}

export class StructuredTelemetryCollector {
  private telemetryBuffer: Telemetry[] = [];
  private readonly maxBufferSize = 1000;

  recordTelemetry(
    service: string,
    operation: string,
    durationMs: number,
    status: 'SUCCESS' | 'FAILURE',
    errorCode?: string,
    metadata?: Record<string, unknown>
  ): Telemetry {
    const telemetry: Telemetry = {
      id: `tel_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      timestamp: new Date(),
      service,
      operation,
      durationMs,
      status,
      errorCode,
      metadata,
    };

    this.telemetryBuffer.push(telemetry);

    // Maintain buffer size
    if (this.telemetryBuffer.length > this.maxBufferSize) {
      this.telemetryBuffer = this.telemetryBuffer.slice(-this.maxBufferSize);
    }

    return telemetry;
  }

  getTelemetry(limit?: number): Telemetry[] {
    return limit ? this.telemetryBuffer.slice(-limit) : [...this.telemetryBuffer];
  }

  getServiceMetrics(service: string, limit?: number): Telemetry[] {
    const filtered = this.telemetryBuffer.filter((t) => t.service === service);
    return limit ? filtered.slice(-limit) : filtered;
  }

  getAverageResponseTime(service: string, operation?: string): number {
    const filtered = this.telemetryBuffer.filter(
      (t) => t.service === service && (!operation || t.operation === operation)
    );

    if (filtered.length === 0) return 0;

    const total = filtered.reduce((sum, t) => sum + t.durationMs, 0);
    return Math.round(total / filtered.length);
  }

  getErrorRate(service: string, operation?: string): number {
    const filtered = this.telemetryBuffer.filter(
      (t) => t.service === service && (!operation || t.operation === operation)
    );

    if (filtered.length === 0) return 0;

    const failures = filtered.filter((t) => t.status === 'FAILURE').length;
    return Math.round((failures / filtered.length) * 100);
  }
}

// Distributed Tracing Support

export class DistributedTracingCollector {
  private traces: Map<string, DistributedTrace[]> = new Map();
  private readonly maxTracesPerId = 100;

  createSpan(
    traceId: string,
    spanId: string,
    service: string,
    operation: string,
    startTime: Date,
    parentSpanId?: string
  ): DistributedTrace {
    const span: DistributedTrace = {
      traceId,
      spanId,
      parentSpanId,
      service,
      operation,
      startTime,
      endTime: new Date(),
      durationMs: 0,
      status: 'SUCCESS',
    };

    if (!this.traces.has(traceId)) {
      this.traces.set(traceId, []);
    }

    const traceSpans = this.traces.get(traceId)!;
    traceSpans.push(span);

    // Limit spans per trace
    if (traceSpans.length > this.maxTracesPerId) {
      traceSpans.shift();
    }

    return span;
  }

  endSpan(traceId: string, spanId: string, status: 'SUCCESS' | 'FAILURE' | 'TIMEOUT', endTime: Date): void {
    const traces = this.traces.get(traceId);
    if (!traces) return;

    const span = traces.find((s) => s.spanId === spanId);
    if (span) {
      span.endTime = endTime;
      span.durationMs = endTime.getTime() - span.startTime.getTime();
      span.status = status;
    }
  }

  getTrace(traceId: string): DistributedTrace[] {
    return this.traces.get(traceId) ?? [];
  }

  getTraceTree(traceId: string): Record<string, any> {
    const spans = this.traces.get(traceId) ?? [];

    const tree: Record<string, any> = {
      traceId,
      spans: spans.length,
      duration: spans.length > 0 ? spans[spans.length - 1].endTime.getTime() - spans[0].startTime.getTime() : 0,
      children: [],
    };

    const spanMap = new Map<string, any>();

    // Build span hierarchy
    for (const span of spans) {
      const spanNode = {
        spanId: span.spanId,
        service: span.service,
        operation: span.operation,
        duration: span.durationMs,
        status: span.status,
        children: [],
      };

      spanMap.set(span.spanId, spanNode);

      if (!span.parentSpanId) {
        tree.children.push(spanNode);
      }
    }

    // Attach children
    for (const span of spans) {
      if (span.parentSpanId) {
        const parent = spanMap.get(span.parentSpanId);
        const child = spanMap.get(span.spanId);
        if (parent && child) {
          parent.children.push(child);
        }
      }
    }

    return tree;
  }
}

// Metrics Hook Implementation

export class MetricsHookImpl implements MetricsHook {
  private collector: StructuredTelemetryCollector;
  private customMetrics: TelemetryMetric[] = [];
  private activeOperations: Map<string, { startTime: Date; operationName: string }> = new Map();

  constructor(collector: StructuredTelemetryCollector) {
    this.collector = collector;
  }

  onOperationStart(operationName: string, context: Record<string, unknown>): string {
    const operationId = `op_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    this.activeOperations.set(operationId, { startTime: new Date(), operationName });

    logProviderEvent('METRICS_HOOK', 'operation.started', {
      operationId,
      operationName,
      context,
    });

    return operationId;
  }

  onOperationEnd(operationId: string, durationMs: number, status: 'SUCCESS' | 'FAILURE', error?: Error): void {
    const operation = this.activeOperations.get(operationId);

    if (operation) {
      this.collector.recordTelemetry('APPLICATION', operation.operationName, durationMs, status, error?.name, {
        operationId,
        error: error?.message,
      });

      this.activeOperations.delete(operationId);
    }

    logProviderEvent('METRICS_HOOK', 'operation.completed', {
      operationId,
      durationMs,
      status,
      errorName: error?.name,
    });
  }

  onEventPublished(eventType: string, correlationId: string): void {
    this.collector.recordTelemetry('EVENT_BUS', `publish.${eventType}`, 0, 'SUCCESS', undefined, {
      correlationId,
    });
  }

  onEventConsumed(eventType: string, correlationId: string, durationMs: number): void {
    this.collector.recordTelemetry('EVENT_BUS', `consume.${eventType}`, durationMs, 'SUCCESS', undefined, {
      correlationId,
    });
  }

  onJobQueued(jobType: string, jobId: string): void {
    logProviderEvent('METRICS_HOOK', 'job.queued', {
      jobType,
      jobId,
    });
  }

  onJobProcessed(jobType: string, jobId: string, durationMs: number, status: 'SUCCESS' | 'FAILURE'): void {
    this.collector.recordTelemetry('JOB_QUEUE', `process.${jobType}`, durationMs, status, undefined, {
      jobId,
    });
  }

  onNotificationSent(channel: string, recipientId: string, status: 'SUCCESS' | 'FAILURE'): void {
    this.collector.recordTelemetry('NOTIFICATION', `send.${channel}`, 0, status, undefined, {
      recipientId,
    });
  }

  recordCustomMetric(name: string, value: number, unit: string, tags?: Record<string, string>): void {
    const metric: TelemetryMetric = {
      name,
      value,
      unit,
      timestamp: new Date(),
      tags,
    };

    this.customMetrics.push(metric);

    // Maintain buffer
    if (this.customMetrics.length > 10000) {
      this.customMetrics = this.customMetrics.slice(-10000);
    }
  }

  getMetrics(limit?: number): TelemetryMetric[] {
    return limit ? this.customMetrics.slice(-limit) : [...this.customMetrics];
  }
}

// Internal Monitoring Event Contracts

export interface InternalMonitoringEvent {
  eventId: string;
  timestamp: Date;
  severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
  component: string;
  message: string;
  metadata?: Record<string, unknown>;
}

export class InternalMonitoringEventBus {
  private events: InternalMonitoringEvent[] = [];
  private readonly maxEvents = 1000;
  private subscribers: Map<string, (event: InternalMonitoringEvent) => void> = new Map();

  publishMonitoringEvent(
    severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL',
    component: string,
    message: string,
    metadata?: Record<string, unknown>
  ): InternalMonitoringEvent {
    const event: InternalMonitoringEvent = {
      eventId: `mon_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      timestamp: new Date(),
      severity,
      component,
      message,
      metadata,
    };

    this.events.push(event);

    if (this.events.length > this.maxEvents) {
      this.events = this.events.slice(-this.maxEvents);
    }

    // Notify subscribers
    for (const subscriber of this.subscribers.values()) {
      try {
        subscriber(event);
      } catch (error) {
        logProviderError('MONITORING_BUS', 'subscriber.error', {
          error: (error as Error).message,
        });
      }
    }

    return event;
  }

  subscribe(subscriberId: string, handler: (event: InternalMonitoringEvent) => void): void {
    this.subscribers.set(subscriberId, handler);
  }

  unsubscribe(subscriberId: string): void {
    this.subscribers.delete(subscriberId);
  }

  getEvents(limit?: number, severity?: string): InternalMonitoringEvent[] {
    const filtered = severity ? this.events.filter((e) => e.severity === severity) : this.events;
    return limit ? filtered.slice(-limit) : filtered;
  }
}

export const telemetryCollector = new StructuredTelemetryCollector();
export const tracingCollector = new DistributedTracingCollector();
export const metricsHook = new MetricsHookImpl(telemetryCollector);
export const monitoringEventBus = new InternalMonitoringEventBus();
