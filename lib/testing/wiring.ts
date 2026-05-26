import { EventRouter, Event } from './event-router';
import { mockPaymentProvider } from './providers/mock-provider';
import { idempotency } from './idempotency';
import RecoveryOrchestrator from './recovery';
import { diagnostics } from './diagnostics';
import { createTrace, TraceContext } from './trace';
import { sandbox } from './sandbox';

export function wireEventHandlers(router: EventRouter) {
  const recovery = new RecoveryOrchestrator(router, 3);

  // deposit handler
  router.register('deposit.requested', async (e: Event) => {
    diagnostics.recordStart(e.id, e.type, 'deposit-handler', (e.payload as any)?._trace);
    try {
      const payload = e.payload as any;
      const key = `deposit:${e.id}`;
      if (idempotency.has(key)) return;

      // safe provider call (mock)
      const trace: TraceContext = createTrace(`deposit-${Date.now()}`, e.correlationId);
      const p = await mockPaymentProvider.processDeposit(payload.amount);
      if (!p.success) throw new Error(p.error ?? 'provider-failed');

      // mark idempotent
      idempotency.set(key, { posted: true, providerId: p.providerId });

      // emit completion event
      await router.route({ id: `deposit.completed.${Date.now()}`, type: 'deposit.completed', payload: { providerId: p.providerId }, correlationId: e.correlationId, createdAt: new Date().toISOString() });
    } catch (err) {
      await router.route({ id: `rollback.prepared.${Date.now()}`, type: 'rollback.preparation', payload: { originalEvent: e, reason: (err as Error).message }, correlationId: e.correlationId, createdAt: new Date().toISOString() });
      recovery.recordFailure(e, err);
      throw err;
    } finally {
      diagnostics.recordFinish(e.id, 'deposit-handler');
    }
  });

  // withdrawal handler
  router.register('withdrawal.requested', async (e: Event) => {
    diagnostics.recordStart(e.id, e.type, 'withdrawal-handler', (e.payload as any)?._trace);
    try {
      const payload = e.payload as any;
      const key = `withdraw:${e.correlationId ?? e.id}`;
      if (idempotency.has(key)) return;
      const p = await mockPaymentProvider.processWithdrawal(payload.amount);
      if (!p.success) throw new Error(p.error ?? 'provider-failed');
      idempotency.set(key, { posted: true, providerId: p.providerId });
      await router.route({ id: `withdrawal.completed.${Date.now()}`, type: 'withdrawal.completed', payload: { providerId: p.providerId }, correlationId: e.correlationId, createdAt: new Date().toISOString() });
    } catch (err) {
      await router.route({ id: `rollback.prepared.${Date.now()}`, type: 'rollback.preparation', payload: { originalEvent: e, reason: (err as Error).message }, correlationId: e.correlationId, createdAt: new Date().toISOString() });
      recovery.recordFailure(e, err);
      throw err;
    } finally {
      diagnostics.recordFinish(e.id, 'withdrawal-handler');
    }
  });

  // transfer handler
  router.register('transfer.requested', async (e: Event) => {
    diagnostics.recordStart(e.id, e.type, 'transfer-handler', (e.payload as any)?._trace);
    try {
      const payload = e.payload as any;
      const key = `transfer:${e.id}`;
      if (idempotency.has(key)) return;
      const p = await mockPaymentProvider.processTransfer(payload.from, payload.to, payload.amount);
      if (!p.success) throw new Error(p.error ?? 'provider-failed');
      idempotency.set(key, { posted: true, providerId: p.providerId });
      await router.route({ id: `transfer.completed.${Date.now()}`, type: 'transfer.completed', payload: { providerId: p.providerId }, correlationId: e.correlationId, createdAt: new Date().toISOString() });
    } catch (err) {
      await router.route({ id: `rollback.prepared.${Date.now()}`, type: 'rollback.preparation', payload: { originalEvent: e, reason: (err as Error).message }, correlationId: e.correlationId, createdAt: new Date().toISOString() });
      recovery.recordFailure(e, err);
      throw err;
    } finally {
      diagnostics.recordFinish(e.id, 'transfer-handler');
    }
  });

  // webhook emitter (simulate delayed/duplicate/invalid signature)
  router.register('webhook.emit', async (e: Event) => {
    diagnostics.recordStart(e.id, e.type, 'webhook-emitter', (e.payload as any)?._trace);
    try {
      const payload = e.payload as any;
      const res = await mockPaymentProvider.sendWebhook(payload.event, payload.body);
      await router.route({ id: `webhook.sent.${Date.now()}`, type: 'webhook.sent', payload: { result: res }, correlationId: e.correlationId, createdAt: new Date().toISOString() });
    } catch (err) {
      recovery.recordFailure(e, err);
      throw err;
    } finally {
      diagnostics.recordFinish(e.id, 'webhook-emitter');
    }
  });

  // rollback preparation listeners
  router.register('rollback.preparation', async (e: Event) => {
    diagnostics.recordStart(e.id, e.type, 'rollback-preparation');
    diagnostics.recordFinish(e.id, 'rollback-preparation');
  });

  // recovery listeners
  router.register('recovery.escalation', async (e: Event) => {
    // auditors/ops notification (sandbox-only, no external calls)
    diagnostics.recordStart(e.id, e.type, 'recovery-listener');
    diagnostics.recordFinish(e.id, 'recovery-listener');
  });

  return { recovery };
}
