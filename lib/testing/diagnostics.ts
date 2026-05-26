import { TraceContext } from './trace';

export type ExecRecord = {
  eventId: string;
  type: string;
  handlerName: string;
  startedAt: string;
  finishedAt?: string;
  error?: string;
  trace?: TraceContext;
};

export class DiagnosticsStore {
  private records: ExecRecord[] = [];

  recordStart(eventId: string, type: string, handlerName: string, trace?: TraceContext) {
    this.records.push({ eventId, type, handlerName, startedAt: new Date().toISOString(), trace });
  }

  recordFinish(eventId: string, handlerName: string, error?: unknown) {
    const rec = this.records.find((r) => r.eventId === eventId && r.handlerName === handlerName && !r.finishedAt);
    if (!rec) return;
    rec.finishedAt = new Date().toISOString();
    if (error) rec.error = (error as any).message ?? String(error);
  }

  list() {
    return [...this.records];
  }

  clear() {
    this.records = [];
  }
}

export const diagnostics = new DiagnosticsStore();
