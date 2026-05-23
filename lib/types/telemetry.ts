export interface Telemetry {
  id: string;
  timestamp: Date;
  service: string;
  operation: string;
  durationMs: number;
  status: 'SUCCESS' | 'FAILURE';
  errorCode?: string;
  metadata?: Record<string, unknown>;
}

export interface Metric {
  name: string;
  value: number;
  unit: string;
  timestamp: Date;
  tags?: Record<string, string>;
}

export interface MetricSnapshot {
  service: string;
  timestamp: Date;
  requestCount: number;
  errorCount: number;
  averageResponseTimeMs: number;
  maxResponseTimeMs: number;
}

export interface DistributedTrace {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  service: string;
  operation: string;
  startTime: Date;
  endTime: Date;
  durationMs: number;
  status: 'SUCCESS' | 'FAILURE' | 'TIMEOUT';
  metadata?: Record<string, unknown>;
}

export interface CorrelationContext {
  correlationId: string;
  traceId: string;
  userId?: string;
  sessionId?: string;
  source: string;
  startTime: Date;
  metadata?: Record<string, unknown>;
}

export interface HealthStatus {
  service: string;
  status: 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY';
  checkedAt: Date;
  details?: Record<string, unknown>;
}

export function generateCorrelationId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export function generateSpanId(): string {
  return `span_${Math.random().toString(36).substring(2, 16)}`;
}
