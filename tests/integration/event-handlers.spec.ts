import { SimulationRunner } from '../../lib/testing/scaffold';
import { EventRouter } from '../../lib/testing/event-router';
import { idempotency } from '../../lib/testing/idempotency';

export async function registerAndRunEventHandlerScenarios() {
  const router = new EventRouter();
  const runner = new SimulationRunner(router);

  // Example handler: ledger posting (idempotent)
  router.register('deposit.requested', async (e) => {
    const key = `deposit:${(e.payload as any).amount}:${e.id}`;
    if (idempotency.has(key)) return;
    // safe, in-memory ledger entry (no real ledger calls)
    idempotency.set(key, { posted: true });
  });

  // register a failing handler to exercise retry/replay behavior
  let failingOnce = true;
  router.register('transfer.requested', async (e) => {
    if (failingOnce) {
      failingOnce = false;
      throw new Error('simulated transient failure');
    }
    // on retry, succeed
  });

  // run scenarios
  await runner.simulateDeposit(100);
  try {
    await runner.simulateTransfer('acctA', 'acctB', 50);
  } catch (err) {
    // route will swallow handler errors; we expose a replay test below
  }

  // replay events to validate retry-safe processing
  await router.replay((e) => e.type === 'transfer.requested' || e.type === 'deposit.requested');

  return { router, runner };
}
