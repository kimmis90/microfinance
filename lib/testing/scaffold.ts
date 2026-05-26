import { sandbox } from './sandbox';
import { EventRouter, Event } from './event-router';
import { idempotency } from './idempotency';
import { createTrace, TraceContext, propagate } from './trace';
import { TestReporter, TestResult } from './reporting';

export type SimulationOptions = {
  correlationId?: string;
};

export class SimulationRunner {
  public router: EventRouter;
  public reporter = new TestReporter();

  constructor(router?: EventRouter) {
    this.router = router ?? new EventRouter();
  }

  createEvent(type: string, payload: unknown, correlationId?: string): Event {
    const id = `evt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    return { id, type, payload, correlationId, createdAt: new Date().toISOString() };
  }

  async simulateDeposit(amount: number, opts?: SimulationOptions) {
    sandbox.assertProviderAllowed('mock-payments');
    const trace: TraceContext = createTrace(`trace-deposit-${Date.now()}`, opts?.correlationId);
    const evt = this.createEvent('deposit.requested', { amount }, trace.correlationId);
    Object.assign(evt.payload as any, propagate(trace, {}));
    await this.router.route(evt);
    return evt;
  }

  async simulateWithdrawal(amount: number, opts?: SimulationOptions) {
    sandbox.assertProviderAllowed('mock-payments');
    const trace: TraceContext = createTrace(`trace-withdraw-${Date.now()}`, opts?.correlationId);
    const evt = this.createEvent('withdrawal.requested', { amount }, trace.correlationId);
    Object.assign(evt.payload as any, propagate(trace, {}));
    await this.router.route(evt);
    return evt;
  }

  async simulateTransfer(from: string, to: string, amount: number, opts?: SimulationOptions) {
    sandbox.assertProviderAllowed('mock-payments');
    const trace: TraceContext = createTrace(`trace-transfer-${Date.now()}`, opts?.correlationId);
    const evt = this.createEvent('transfer.requested', { from, to, amount }, trace.correlationId);
    Object.assign(evt.payload as any, propagate(trace, {}));
    await this.router.route(evt);
    return evt;
  }

  async simulateWebhook(eventType: string, body: unknown, correlationId?: string) {
    sandbox.assertProviderAllowed('mock-webhooks');
    const trace: TraceContext = createTrace(`trace-webhook-${Date.now()}`, correlationId);
    const evt = this.createEvent('webhook.emit', { event: eventType, body, trace }, trace.correlationId);
    await this.router.route(evt);
    return evt;
  }

  // idempotency helper
  async safeProcess(key: string, fn: () => Promise<void> | void) {
    if (idempotency.has(key)) return idempotency.get(key);
    const res = await Promise.resolve().then(() => fn());
    idempotency.set(key, res ?? true);
    return res;
  }

  recordResult(result: TestResult) {
    this.reporter.add(result);
  }
}
