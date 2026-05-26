// Sandbox simulation utilities - safe, no external calls
export type ProviderName = 'mock-payments' | 'mock-webhooks' | 'mock-ledger';

export class SandboxIsolation {
  private enabled = true;
  private permittedProviders: Set<ProviderName> = new Set(['mock-payments', 'mock-webhooks', 'mock-ledger']);

  isEnabled() {
    return this.enabled;
  }

  assertSandboxMode() {
    if (!this.enabled) throw new Error('Sandbox disabled: refusing execution');
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Sandbox runner cannot execute in production mode');
    }
  }

  assertProviderAllowed(name: ProviderName) {
    if (!this.enabled) throw new Error('Sandbox disabled: refusing provider access');
    if (!this.permittedProviders.has(name)) throw new Error(`Provider ${name} not permitted in sandbox`);
  }

  // Register additional mock providers for tests
  allowProvider(name: ProviderName) {
    this.permittedProviders.add(name);
  }

  // Disable is intentionally not exposed to tests to prevent unsafe state changes.
}

export const sandbox = new SandboxIsolation();
