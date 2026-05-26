import { SimulationRunner } from '../../lib/testing/scaffold';
import { EventRouter } from '../../lib/testing/event-router';
import { idempotency } from '../../lib/testing/idempotency';

export async function idempotencyConcurrencyScenario() {
  const router = new EventRouter();
  const runner = new SimulationRunner(router);

  // Handler that uses idempotency key derived from request
  router.register('withdrawal.requested', async (e) => {
    const payload = e.payload as any;
    const key = `withdraw:${payload.amount}:${e.correlationId ?? e.id}`;
    if (idempotency.has(key)) return;
    // simulate processing delay
    await new Promise((res) => setTimeout(res, 5));
    idempotency.set(key, { processed: true });
  });

  // Simulate concurrent duplicate requests
  const correlation = `corr_${Date.now()}`;
  const promises = Array.from({ length: 5 }).map(() => runner.simulateWithdrawal(30, { correlationId: correlation }));
  await Promise.all(promises);

  // After processing, idempotency store should only have one entry for that key
  // Consumers of this scenario can inspect idempotency state
  return { router, runner };
}
