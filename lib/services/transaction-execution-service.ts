/**
 * Stage 9: Transaction Execution Service
 * Internal execution orchestrator, NO real financial execution
 * All execution is sandboxed and validated
 */

import type {
  ExecutionState,
  ExecutionContext,
  ExecutionResult,
  PipelineStageResult,
  ValidationResult,
  IExecutionOrchestrator,
  ExecutionFilter,
  ExecutionEvent,
} from '@/lib/types/execution-foundation';
import {
  ExecutionPhase,
  ExecutionStatus,
  ExecutionMode,
  TransactionType,
} from '@/lib/types/execution-foundation';

export class TransactionExecutionService implements IExecutionOrchestrator {
  private executionStates: Map<string, ExecutionState> = new Map();
  private executionEvents: ExecutionEvent[] = [];

  async initiate(context: ExecutionContext, payload: unknown): Promise<ExecutionState> {
    // Validate context and payload
    if (!context.transactionId) {
      throw new Error('Transaction ID is required');
    }

    // Create execution state
    const state: ExecutionState = {
      id: context.executionId,
      transactionId: context.transactionId,
      phase: ExecutionPhase.INITIATED,
      status: ExecutionStatus.PENDING,
      mode: context.mode,
      type: (payload as Record<string, unknown>)?.type as TransactionType,
      createdAt: new Date(),
      updatedAt: new Date(),
      retryCount: 0,
      maxRetries: 3,
      metadata: {
        initiatedBy: context.initiatedBy,
        requestId: context.requestId,
        correlationId: context.correlationId,
      },
    };

    this.executionStates.set(state.id, state);
    this.emitEvent('EXECUTION_INITIATED', context, state);

    return state;
  }

  async validate(state: ExecutionState, payload: unknown): Promise<ValidationResult> {
    // ⚠️ VALIDATION ONLY - NO EXECUTION
    const errors: string[] = [];
    const warnings: string[] = [];
    const suggestions: string[] = [];

    if (!state.transactionId) {
      errors.push('Transaction ID is missing');
    }

    if (!state.type) {
      errors.push('Transaction type is missing');
    }

    if (state.mode === ExecutionMode.LIVE) {
      errors.push('LIVE mode is not enabled - use SANDBOX mode');
    }

    return {
      valid: errors.length === 0,
      errors: errors.map((e) => ({ code: 'VALIDATION_ERROR', message: e, severity: 'ERROR' as const })),
      warnings: warnings,
      suggestions,
    };
  }

  async execute(state: ExecutionState): Promise<ExecutionResult> {
    // ⚠️ SANDBOX ONLY - NO REAL EXECUTION
    if (state.mode !== ExecutionMode.SANDBOX && state.mode !== ExecutionMode.DRY_RUN) {
      return {
        success: false,
        executionId: state.id,
        transactionId: state.transactionId,
        phase: ExecutionPhase.FAILED,
        status: ExecutionStatus.FAILED,
        errors: [
          {
            code: 'LIVE_MODE_NOT_ENABLED',
            message: 'Live execution is not enabled',
            retryable: false,
            timestamp: new Date(),
          },
        ],
        warnings: [],
        timestamp: new Date(),
        duration: 0,
      };
    }

    const startTime = Date.now();

    try {
      // Transition to PROCESSING
      await this.transition(state, ExecutionPhase.PROCESSING);
      const updatedState = this.executionStates.get(state.id)!;

      // Simulate execution (no real changes)
      await this.simulateExecution(updatedState);

      // Transition to completion
      await this.transition(updatedState, ExecutionPhase.COMPLETED);

      return {
        success: true,
        executionId: state.id,
        transactionId: state.transactionId,
        phase: ExecutionPhase.COMPLETED,
        status: ExecutionStatus.SUCCESS,
        data: { simulatedOnly: true },
        errors: [],
        warnings: [],
        timestamp: new Date(),
        duration: Date.now() - startTime,
      };
    } catch (error) {
      await this.transition(state, ExecutionPhase.FAILED);
      return {
        success: false,
        executionId: state.id,
        transactionId: state.transactionId,
        phase: ExecutionPhase.FAILED,
        status: ExecutionStatus.FAILED,
        errors: [
          {
            code: 'EXECUTION_FAILED',
            message: error instanceof Error ? error.message : 'Unknown error',
            retryable: true,
            timestamp: new Date(),
          },
        ],
        warnings: [],
        timestamp: new Date(),
        duration: Date.now() - startTime,
      };
    }
  }

  async transition(state: ExecutionState, targetPhase: ExecutionPhase): Promise<ExecutionState> {
    const currentState = this.executionStates.get(state.id);
    if (!currentState) {
      throw new Error(`Execution state ${state.id} not found`);
    }

    currentState.phase = targetPhase;
    currentState.updatedAt = new Date();

    if (targetPhase === ExecutionPhase.COMPLETED) {
      currentState.completedAt = new Date();
      currentState.status = ExecutionStatus.SUCCESS;
    } else if (targetPhase === ExecutionPhase.FAILED) {
      currentState.completedAt = new Date();
      currentState.status = ExecutionStatus.FAILED;
    }

    this.executionStates.set(state.id, currentState);
    this.emitEvent('PHASE_TRANSITIONED', { transactionId: state.transactionId } as ExecutionContext, currentState);

    return currentState;
  }

  async rollback(state: ExecutionState, reason: string): Promise<ExecutionResult> {
    // ⚠️ SANDBOX ONLY - SIMULATED ROLLBACK
    const startTime = Date.now();

    try {
      const updatedState = this.executionStates.get(state.id);
      if (!updatedState) {
        throw new Error(`Execution state ${state.id} not found`);
      }

      await this.transition(updatedState, ExecutionPhase.REVERSED);
      updatedState.failureReason = reason;

      return {
        success: true,
        executionId: state.id,
        transactionId: state.transactionId,
        phase: ExecutionPhase.REVERSED,
        status: ExecutionStatus.SUCCESS,
        data: { rollbackReason: reason },
        errors: [],
        warnings: [],
        timestamp: new Date(),
        duration: Date.now() - startTime,
      };
    } catch (error) {
      return {
        success: false,
        executionId: state.id,
        transactionId: state.transactionId,
        phase: ExecutionPhase.FAILED,
        status: ExecutionStatus.FAILED,
        errors: [
          {
            code: 'ROLLBACK_FAILED',
            message: error instanceof Error ? error.message : 'Rollback failed',
            retryable: false,
            timestamp: new Date(),
          },
        ],
        warnings: [],
        timestamp: new Date(),
        duration: Date.now() - startTime,
      };
    }
  }

  async getState(executionId: string): Promise<ExecutionState> {
    const state = this.executionStates.get(executionId);
    if (!state) {
      throw new Error(`Execution state ${executionId} not found`);
    }
    return state;
  }

  async listStates(filter: ExecutionFilter): Promise<ExecutionState[]> {
    let states = Array.from(this.executionStates.values());

    if (filter.transactionId) {
      states = states.filter((s) => s.transactionId === filter.transactionId);
    }
    if (filter.userId) {
      states = states.filter((s) => (s.metadata as Record<string, unknown>)?.userId === filter.userId);
    }
    if (filter.phase) {
      states = states.filter((s) => s.phase === filter.phase);
    }
    if (filter.status) {
      states = states.filter((s) => s.status === filter.status);
    }
    if (filter.mode) {
      states = states.filter((s) => s.mode === filter.mode);
    }
    if (filter.createdAfter) {
      states = states.filter((s) => s.createdAt >= filter.createdAfter!);
    }
    if (filter.createdBefore) {
      states = states.filter((s) => s.createdAt <= filter.createdBefore!);
    }

    // Pagination
    const offset = filter.offset || 0;
    const limit = filter.limit || 100;
    return states.slice(offset, offset + limit);
  }

  private async simulateExecution(state: ExecutionState): Promise<void> {
    // Simulate processing delay
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Validate state is still valid
    if (!state.transactionId) {
      throw new Error('Invalid transaction state');
    }
  }

  private emitEvent(eventType: string, context: ExecutionContext, state: ExecutionState): void {
    const event: ExecutionEvent = {
      id: `evt-${Date.now()}`,
      executionId: state.id,
      transactionId: state.transactionId,
      phase: state.phase,
      status: state.status,
      eventType,
      timestamp: new Date(),
      data: {
        mode: state.mode,
        type: state.type,
      },
    };

    this.executionEvents.push(event);
  }
}
