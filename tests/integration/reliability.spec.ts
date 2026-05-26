import { SimulationRunner } from '../../lib/testing/scaffold';
import { EventRouter } from '../../lib/testing/event-router';

export async function failureScenarios() {
  const router = new EventRouter();
  const runner = new SimulationRunner(router);

  // Simulate provider timeouts and retry exhaustion
  let attempt = 0;
  router.register('withdrawal.requested', async (e) => {
    attempt += 1;
    if (attempt <= 3) {
      // simulate timeout / transient failure
      throw new Error('simulated timeout');
    }
    // succeed on 4th attempt
  });

  await runner.simulateWithdrawal(10);

  // Consumers can implement retry orchestration around router.replay
  return { router, runner };
}
