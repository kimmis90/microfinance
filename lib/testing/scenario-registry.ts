import { EventRouter } from './event-router';
import { SimulationRunner } from './scaffold';
import { wireEventHandlers } from './wiring';
import { diagnostics } from './diagnostics';
import { idempotency } from './idempotency';
import { failureInjector } from './failure-injection';
import { RecoveryOrchestrator, RecoveryRecord } from './recovery';
import { Event } from './event-router';

export type ScenarioResult = {
  name: string;
  command: string;
  description: string;
  success: boolean;
  events: Event[];
  diagnostics: ReturnType<typeof diagnostics.list>;
  recoveryRecords: RecoveryRecord[];
  errors: string[];
  timestamp: string;
};

export type ScenarioDefinition = {
  id: string;
  name: string;
  command: string;
  description: string;
  run: () => Promise<ScenarioResult>;
};

function createScenario(name: string, command: string, description: string, runnerFn: (runner: SimulationRunner, router: EventRouter, recovery: RecoveryOrchestrator) => Promise<void>): ScenarioDefinition {
  return {
    id: name.toLowerCase().replace(/\s+/g, '-'),
    name,
    command,
    description,
    run: async () => {
      diagnostics.clear();
      idempotency.clear();
      failureInjector.setConfig({ enableFailureInjection: false, scenarios: [] });
      const router = new EventRouter();
      const { recovery } = wireEventHandlers(router);
      const runner = new SimulationRunner(router);
      const errors: string[] = [];
      let success = true;
      const timestamp = new Date().toISOString();

      try {
        await runnerFn(runner, router, recovery);
      } catch (error) {
        success = false;
        errors.push((error as Error).message || String(error));
      }

      return {
        name,
        command,
        description,
        success,
        events: router.getStore().list(),
        diagnostics: diagnostics.list(),
        recoveryRecords: recovery.getRecords(),
        errors,
        timestamp,
      };
    },
  };
}

const scenarios: ScenarioDefinition[] = [
  createScenario('Deposit Simulation', 'deposit', 'Simulate a sandbox-only deposit workflow.', async (runner) => {
    await runner.simulateDeposit(200, { correlationId: `deposit-${Date.now()}` });
  }),
  createScenario('Withdrawal Simulation', 'withdrawal', 'Simulate a sandbox-only withdrawal workflow.', async (runner) => {
    await runner.simulateWithdrawal(125, { correlationId: `withdrawal-${Date.now()}` });
  }),
  createScenario('Transfer Simulation', 'transfer', 'Simulate an internal transfer workflow in sandbox.', async (runner) => {
    await runner.simulateTransfer('acct-sim-1', 'acct-sim-2', 80, { correlationId: `transfer-${Date.now()}` });
  }),
  createScenario('Webhook Retry Simulation', 'webhook-retry', 'Simulate webhook delivery retries and invalid signature behavior.', async (runner, router) => {
    failureInjector.setConfig({
      enableFailureInjection: true,
      scenarios: [
        { provider: 'mock-webhooks', mode: 'duplicate_webhook', probability: 1, duplicateCount: 2 },
        { provider: 'mock-webhooks', mode: 'invalid_signature', probability: 0.5 },
      ],
    });
    await runner.simulateWebhook('payment.completed', { state: 'completed' }, `webhook-${Date.now()}`);
  }),
  createScenario('Provider Timeout Simulation', 'timeout', 'Simulate a sandbox provider timeout and safe failure handling.', async (runner) => {
    failureInjector.setConfig({
      enableFailureInjection: true,
      scenarios: [{ provider: 'mock-payments', mode: 'timeout', probability: 1, delayMs: 150 }],
    });
    await runner.simulateDeposit(50, { correlationId: `timeout-${Date.now()}` });
  }),
  createScenario('Failure Recovery Simulation', 'recovery', 'Validate retry orchestration, replay protection, and escalation workflows.', async (runner, router, recovery) => {
    failureInjector.setConfig({
      enableFailureInjection: true,
      scenarios: [{ provider: 'mock-payments', mode: 'outage', probability: 1 }],
    });
    const correlationId = `recovery-${Date.now()}`;
    const event = runner.createEvent('withdrawal.requested', { amount: 20 }, correlationId);
    for (let attempt = 0; attempt < 4; attempt += 1) {
      await router.route(event);
    }
    await router.replay((e) => e.type === 'withdrawal.requested' && e.correlationId === correlationId);
    const escalation = recovery.getRecords().find((record) => record.escalated);
    if (!escalation) {
      throw new Error('Expected escalation event after retry exhaustion');
    }
  }),
];

export function listScenarios() {
  return scenarios.map(({ id, command, description }) => ({ id, command, description }));
}

export function getScenarioByCommand(command: string) {
  return scenarios.find((scenario) => scenario.command === command || scenario.id === command);
}
