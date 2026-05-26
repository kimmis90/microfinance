export type TraceContext = {
  traceId: string;
  spanId?: string;
  parentId?: string;
  correlationId?: string;
};

export function createTrace(traceId: string, correlationId?: string): TraceContext {
  return { traceId, correlationId, spanId: `${traceId}-root` };
}

export function propagate(ctx: TraceContext, obj: Record<string, unknown>) {
  return { ...obj, _trace: ctx } as Record<string, unknown> & { _trace: TraceContext };
}
