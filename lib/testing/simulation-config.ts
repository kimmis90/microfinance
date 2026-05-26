export type ProviderFailureMode =
  | 'none'
  | 'timeout'
  | 'partial'
  | 'delayed_webhook'
  | 'duplicate_webhook'
  | 'invalid_signature'
  | 'outage';

export type ProviderScenario = {
  provider: string;
  mode: ProviderFailureMode;
  probability?: number; // 0-1
  delayMs?: number;
  duplicateCount?: number;
  startAt?: string; // ISO
  endAt?: string; // ISO
};

export type SimulationConfig = {
  globalFailureProbability?: number;
  scenarios?: ProviderScenario[];
  enableFailureInjection?: boolean;
};
