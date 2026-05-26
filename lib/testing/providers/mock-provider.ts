import { sandbox } from '../sandbox';
import { failureInjector } from '../failure-injection';
import { ProviderFailureMode } from '../simulation-config';

export type MockPaymentResult = { success: boolean; providerId?: string; error?: string };

export class MockPaymentProvider {
  private name = 'mock-payments';

  constructor() {
    // no-op
  }

  private async mayDelay(provider: string) {
    const scenario = failureInjector.findScenario(provider);
    if (!scenario) return;
    if (scenario.delayMs && scenario.delayMs > 0) {
      await new Promise((res) => setTimeout(res, scenario.delayMs));
    }
  }

  async processDeposit(amount: number): Promise<MockPaymentResult> {
    sandbox.assertProviderAllowed('mock-payments');
    if (failureInjector.shouldInject(this.name, 'outage')) {
      return { success: false, error: 'simulated outage' };
    }

    if (failureInjector.shouldInject(this.name, 'timeout')) {
      // simulate timeout by delaying then failing
      await new Promise((res) => setTimeout(res, 200));
      return { success: false, error: 'simulated timeout' };
    }

    await this.mayDelay(this.name);

    if (failureInjector.shouldInject(this.name, 'partial')) {
      // partial failure: succeed but flag partially completed
      return { success: true, providerId: 'mock-partial' };
    }

    return { success: true, providerId: 'mock-deposit-1' };
  }

  async processWithdrawal(amount: number): Promise<MockPaymentResult> {
    sandbox.assertProviderAllowed('mock-payments');
    if (failureInjector.shouldInject(this.name, 'timeout')) {
      await new Promise((res) => setTimeout(res, 200));
      return { success: false, error: 'simulated timeout' };
    }
    if (failureInjector.shouldInject(this.name, 'outage')) {
      return { success: false, error: 'simulated outage' };
    }
    await this.mayDelay(this.name);
    return { success: true, providerId: 'mock-withdraw-1' };
  }

  async processTransfer(from: string, to: string, amount: number): Promise<MockPaymentResult> {
    sandbox.assertProviderAllowed('mock-payments');
    if (failureInjector.shouldInject(this.name, 'partial')) {
      return { success: false, error: 'simulated partial failure' };
    }
    await this.mayDelay(this.name);
    return { success: true, providerId: 'mock-transfer-1' };
  }

  // webhook simulation utilities
  async sendWebhook(event: string, body: unknown) {
    sandbox.assertProviderAllowed('mock-webhooks');
    const provider = 'mock-webhooks';
    const scenario = failureInjector.findScenario(provider);

    if (failureInjector.shouldInject(provider, 'invalid_signature')) {
      return { sent: false, error: 'invalid_signature' };
    }

    if (failureInjector.shouldInject(provider, 'delayed_webhook')) {
      const delay = scenario?.delayMs ?? 100;
      await new Promise((res) => setTimeout(res, delay));
    }

    if (failureInjector.shouldInject(provider, 'duplicate_webhook')) {
      const dup = scenario?.duplicateCount ?? 2;
      const results = [] as any[];
      for (let i = 0; i < dup; i++) {
        results.push({ sent: true, id: `dup_${i}` });
      }
      return { sent: true, duplicates: results };
    }

    return { sent: true, id: `wh_${Date.now()}` };
  }
}

export const mockPaymentProvider = new MockPaymentProvider();
