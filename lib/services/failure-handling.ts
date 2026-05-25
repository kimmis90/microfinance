import { FailureIsolation, ErrorBoundary, BoundaryError, AsyncExecutionContract, RetryPolicy, DEFAULT_RETRY_POLICY, calculateBackoffDelay, RetryContext } from '@/lib/types/reliability';
import { logProviderEvent, logProviderError } from '@/lib/logger';
import { generateCorrelationId } from '@/lib/types/telemetry';

// Failure Isolation Structure - contain and isolate failures

export class FailureIsolationManager {
  private isolations: Map<string, FailureIsolation> = new Map();
  private readonly maxIsolations = 100;

  createIsolation(
    isolatedService: string,
    failureType: string,
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
    containmentStrategy: string,
    recoveryAction?: string
  ): FailureIsolation {
    const isolationId = generateCorrelationId('iso');
    const isolation: FailureIsolation = {
      isolationId,
      failureType,
      isolatedService,
      severity,
      containmentStrategy,
      recoveryAction,
    };

    this.isolations.set(isolationId, isolation);

    // Maintain max size
    if (this.isolations.size > this.maxIsolations) {
      const firstKey = this.isolations.keys().next().value;
      if (firstKey) {
        this.isolations.delete(firstKey);
      }
    }

    logProviderEvent('FAILURE_ISOLATION', 'isolation.created', {
      isolationId,
      failureType,
      isolatedService,
      severity,
    });

    return isolation;
  }

  getIsolation(isolationId: string): FailureIsolation | undefined {
    return this.isolations.get(isolationId);
  }

  getActiveIsolations(service: string): FailureIsolation[] {
    return Array.from(this.isolations.values()).filter((iso) => iso.isolatedService === service);
  }

  async executeWithIsolation<T>(
    service: string,
    operation: () => Promise<T>,
    containmentStrategy: string
  ): Promise<{ success: boolean; result?: T; error?: Error }> {
    try {
      const result = await operation();
      return { success: true, result };
    } catch (error) {
      const isolation = this.createIsolation(
        service,
        (error as Error).name || 'UnknownError',
        'MEDIUM',
        containmentStrategy,
        'ESCALATE_TO_MONITORING'
      );

      logProviderError('FAILURE_ISOLATION', 'operation.failed.isolated', {
        service,
        isolationId: isolation.isolationId,
        error: (error as Error).message,
      });

      return { success: false, error: error as Error };
    }
  }
}

// Circuit Breaker Pattern - Error Boundary

enum CircuitState {
  CLOSED = 'CLOSED', // Normal operation
  OPEN = 'OPEN', // Failing, reject requests
  HALF_OPEN = 'HALF_OPEN', // Testing recovery
}

export class ErrorBoundaryImplementation implements ErrorBoundary {
  boundaryId: string;
  service: string;
  errors: BoundaryError[] = [];
  isOpen: boolean = false;
  failureThreshold: number;
  successThreshold: number;
  resetTimeoutMs: number;

  private state: CircuitState = CircuitState.CLOSED;
  private successCount: number = 0;
  private failureCount: number = 0;
  private lastResetTime: Date = new Date();

  constructor(
    service: string,
    failureThreshold: number = 5,
    successThreshold: number = 2,
    resetTimeoutMs: number = 60000
  ) {
    this.boundaryId = generateCorrelationId('boundary');
    this.service = service;
    this.failureThreshold = failureThreshold;
    this.successThreshold = successThreshold;
    this.resetTimeoutMs = resetTimeoutMs;
  }

  recordError(error: Error, context?: Record<string, unknown>): void {
    this.errors.push({
      error,
      timestamp: new Date(),
      context,
    });

    // Maintain error history
    if (this.errors.length > 100) {
      this.errors = this.errors.slice(-100);
    }

    this.failureCount++;

    if (this.state === CircuitState.CLOSED && this.failureCount >= this.failureThreshold) {
      this.state = CircuitState.OPEN;
      this.isOpen = true;

      logProviderError('ERROR_BOUNDARY', 'circuit.opened', {
        boundaryId: this.boundaryId,
        service: this.service,
        failureCount: this.failureCount,
      });
    }
  }

  recordSuccess(): void {
    this.successCount++;

    if (this.state === CircuitState.HALF_OPEN && this.successCount >= this.successThreshold) {
      this.state = CircuitState.CLOSED;
      this.isOpen = false;
      this.failureCount = 0;
      this.successCount = 0;

      logProviderEvent('ERROR_BOUNDARY', 'circuit.closed', {
        boundaryId: this.boundaryId,
        service: this.service,
      });
    }
  }

  async executeWithBoundary<T>(operation: () => Promise<T>): Promise<T> {
    if (this.isOpen) {
      // Check if we should attempt half-open state
      const timeSinceLastReset = Date.now() - this.lastResetTime.getTime();
      if (timeSinceLastReset >= this.resetTimeoutMs) {
        this.state = CircuitState.HALF_OPEN;
        logProviderEvent('ERROR_BOUNDARY', 'circuit.half_open', {
          boundaryId: this.boundaryId,
          service: this.service,
        });
      } else {
        throw new Error(`Circuit breaker is open for service: ${this.service}`);
      }
    }

    try {
      const result = await operation();
      this.recordSuccess();
      return result;
    } catch (error) {
      this.recordError(error as Error);
      throw error;
    }
  }

  reset(): void {
    this.state = CircuitState.CLOSED;
    this.isOpen = false;
    this.failureCount = 0;
    this.successCount = 0;
    this.lastResetTime = new Date();

    logProviderEvent('ERROR_BOUNDARY', 'circuit.reset', {
      boundaryId: this.boundaryId,
      service: this.service,
    });
  }

  getState(): CircuitState {
    return this.state;
  }

  getErrorSummary(): { errorCount: number; lastError?: BoundaryError } {
    return {
      errorCount: this.errors.length,
      lastError: this.errors[this.errors.length - 1],
    };
  }
}

// Async Execution Contract - enforce safe execution

export class AsyncExecutionManager {
  private contracts: Map<string, AsyncExecutionContract> = new Map();
  private activeExecutions: Map<string, Promise<any>> = new Map();

  createContract(
    operation: string,
    timeoutMs: number,
    cancellable: boolean = true,
    idempotent: boolean = false
  ): AsyncExecutionContract {
    const executionId = generateCorrelationId('exec');
    const deadlineAt = new Date(Date.now() + timeoutMs);

    const contract: AsyncExecutionContract = {
      executionId,
      operation,
      timeoutMs,
      deadlineAt,
      cancellable,
      idempotent,
    };

    this.contracts.set(executionId, contract);

    logProviderEvent('ASYNC_EXEC', 'contract.created', {
      executionId,
      operation,
      timeoutMs,
      idempotent,
    });

    return contract;
  }

  async executeWithContract<T>(
    contract: AsyncExecutionContract,
    operation: () => Promise<T>
  ): Promise<T> {
    const execution = Promise.race([
      operation(),
      new Promise<T>((_, reject) =>
        setTimeout(() => reject(new Error(`Execution timeout for ${contract.operation}`)), contract.timeoutMs)
      ),
    ]);

    this.activeExecutions.set(contract.executionId, execution);

    try {
      const result = await execution;

      logProviderEvent('ASYNC_EXEC', 'execution.completed', {
        executionId: contract.executionId,
        operation: contract.operation,
      });

      return result;
    } catch (error) {
      logProviderError('ASYNC_EXEC', 'execution.failed', {
        executionId: contract.executionId,
        operation: contract.operation,
        error: (error as Error).message,
      });

      throw error;
    } finally {
      this.activeExecutions.delete(contract.executionId);
    }
  }

  async cancelExecution(executionId: string): Promise<boolean> {
    if (!this.activeExecutions.has(executionId)) {
      return false;
    }

    this.activeExecutions.delete(executionId);

    logProviderEvent('ASYNC_EXEC', 'execution.cancelled', {
      executionId,
    });

    return true;
  }

  getActiveExecutions(): string[] {
    return Array.from(this.activeExecutions.keys());
  }
}

// Retry-safe event handler wrapper

export class RetryableEventHandler {
  private readonly policy: RetryPolicy;
  private readonly maxRetries: number;

  constructor(policy: RetryPolicy = DEFAULT_RETRY_POLICY) {
    this.policy = policy;
    this.maxRetries = policy.maxRetries;
  }

  async executeWithRetry<T>(operation: () => Promise<T>, context: string = 'unknown'): Promise<T> {
    let lastError: Error | undefined;
    let attempt = 0;

    while (attempt < this.maxRetries + 1) {
      attempt++;

      try {
        logProviderEvent('RETRY_HANDLER', 'operation.attempt', {
          context,
          attempt,
          maxRetries: this.maxRetries,
        });

        const result = await operation();

        if (attempt > 1) {
          logProviderEvent('RETRY_HANDLER', 'operation.recovered', {
            context,
            successAttempt: attempt,
          });
        }

        return result;
      } catch (error) {
        lastError = error as Error;

        if (attempt === this.maxRetries + 1) {
          logProviderError('RETRY_HANDLER', 'operation.exhausted', {
            context,
            totalAttempts: attempt,
            lastError: lastError.message,
          });

          throw lastError;
        }

        const delay = calculateBackoffDelay(attempt, this.policy);

        logProviderEvent('RETRY_HANDLER', 'operation.retrying', {
          context,
          attempt,
          delayMs: delay,
          error: lastError.message,
        });

        await this.delay(delay);
      }
    }

    throw lastError || new Error('Retry exhausted');
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  getRetryPolicy(): RetryPolicy {
    return this.policy;
  }
}

export const failureIsolationManager = new FailureIsolationManager();
export const asyncExecutionManager = new AsyncExecutionManager();
export const retryableHandler = new RetryableEventHandler();
