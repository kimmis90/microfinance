import { EventRouter, Event } from './event-router';

export type RecoveryRecord = {
  eventId: string;
  attempts: number;
  lastError?: string;
  escalated?: boolean;
};

export class RecoveryOrchestrator {
  private records = new Map<string, RecoveryRecord>();
  private router: EventRouter;
  private escalateAfter = 3;

  constructor(router: EventRouter, escalateAfter = 3) {
    this.router = router;
    this.escalateAfter = escalateAfter;
  }

  recordFailure(event: Event, error: unknown) {
    const rec = this.records.get(event.id) ?? { eventId: event.id, attempts: 0 } as RecoveryRecord;
    rec.attempts += 1;
    rec.lastError = (error && (error as any).message) || String(error);
    if (rec.attempts >= this.escalateAfter && !rec.escalated) {
      rec.escalated = true;
      // emit an escalation event to the router (sandbox-only)
      this.router.route({ id: `escalation_${Date.now()}_${event.id}`, type: 'recovery.escalation', payload: { eventId: event.id, attempts: rec.attempts, error: rec.lastError }, createdAt: new Date().toISOString() });
    }
    this.records.set(event.id, rec);
  }

  getRecord(eventId: string) {
    return this.records.get(eventId);
  }

  getRecords() {
    return Array.from(this.records.values());
  }

  clear() {
    this.records.clear();
  }
}

export default RecoveryOrchestrator;
