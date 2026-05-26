import { sandbox } from '@/lib/testing/sandbox';
import { PersistenceMode } from './types';

export class PersistenceEnvironment {
  private mode: PersistenceMode = 'sandbox';
  private readonly allowedModes: PersistenceMode[] = ['sandbox'];

  isSandboxOnly() {
    return this.mode === 'sandbox';
  }

  assertSandboxPersistence() {
    if (!sandbox.isEnabled()) {
      throw new Error('Sandbox persistence disabled: refusing storage access');
    }
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Persistence may not execute in production mode');
    }
  }

  getMode() {
    return this.mode;
  }

  // Internal only: persistence mode is currently sandbox-only.
  getAllowedModes() {
    return [...this.allowedModes];
  }
}

export const persistenceEnvironment = new PersistenceEnvironment();
