import { SimulationRunner } from '../../lib/testing/scaffold';
import { EventRouter } from '../../lib/testing/event-router';

export async function complianceScenarios() {
  const router = new EventRouter();
  const runner = new SimulationRunner(router);

  // Fraud rule: block transfers over threshold
  const fraudThreshold = 10000;
  router.register('transfer.requested', async (e) => {
    const payload = e.payload as any;
    if (payload.amount > fraudThreshold) {
      // raise fraud alert (no external calls)
      // attach an audit event
      await router.route({ id: `audit_${Date.now()}`, type: 'audit.fraud_detected', payload: { reason: 'threshold', original: payload }, createdAt: new Date().toISOString() });
      return;
    }
  });

  await runner.simulateTransfer('acctX', 'acctY', 50000);

  return { router, runner };
}
