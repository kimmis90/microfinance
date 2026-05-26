import { SimulationConfig, ProviderScenario, ProviderFailureMode } from './simulation-config';

export class FailureInjector {
  private config: SimulationConfig = { enableFailureInjection: false, scenarios: [] };

  setConfig(cfg: SimulationConfig) {
    this.config = cfg;
  }

  getConfig(): SimulationConfig {
    return this.config;
  }

  shouldInject(provider: string, mode: ProviderFailureMode, probabilityOverride?: number) {
    if (!this.config.enableFailureInjection) return false;
    const p = Math.max(0, Math.min(1, this.config.globalFailureProbability ?? 0));
    if (probabilityOverride !== undefined && Math.random() > probabilityOverride) return false;
    if (p > 0 && Math.random() < p) return true;
    const matching = (this.config.scenarios ?? []).find((s) => s.provider === provider && s.mode === mode);
    if (!matching) return false;
    const prob = Math.max(0, Math.min(1, matching.probability ?? 1));
    return Math.random() < prob;
  }

  findScenario(provider: string) {
    return (this.config.scenarios ?? []).find((s) => s.provider === provider);
  }
}

export const failureInjector = new FailureInjector();
