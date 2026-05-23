export interface RetryPolicy {
  maxRetries: number;
  backoffMultiplier: number;
  initialDelayMs: number;
  maxDelayMs: number;
}

export interface RetryContext {
  attempt: number;
  maxRetries: number;
  lastError?: Error;
  nextRetryAt?: Date;
}

export interface IIdempotentHandler {
  process(payload: any, idempotencyKey: string): Promise<any>;
}

export interface FailureIsolation {
  isolationId: string;
  failureType: string;
  isolatedService: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  containmentStrategy: string;
  recoveryAction?: string;
}

export interface ErrorBoundary {
  boundaryId: string;
  service: string;
  errors: BoundaryError[];
  isOpen: boolean;
  failureThreshold: number;
  successThreshold: number;
  resetTimeoutMs: number;
}

export interface BoundaryError {
  error: Error;
  timestamp: Date;
  context?: Record<string, unknown>;
}

export interface AsyncExecutionContract {
  executionId: string;
  operation: string;
  timeoutMs: number;
  deadlineAt: Date;
  cancellable: boolean;
  idempotent: boolean;
}

export const DEFAULT_RETRY_POLICY: RetryPolicy = {
  maxRetries: 3,
  backoffMultiplier: 2,
  initialDelayMs: 1000,
  maxDelayMs: 32000,
};

export function calculateBackoffDelay(attempt: number, policy: RetryPolicy): number {
  const delay = policy.initialDelayMs * Math.pow(policy.backoffMultiplier, attempt - 1);
  return Math.min(delay, policy.maxDelayMs);
}
