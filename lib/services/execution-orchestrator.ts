/**
 * Stage 9: Transaction Execution Orchestrator
 * Internal execution orchestrator managing transaction execution pipelines
 * ⚠️ SANDBOX-ONLY - NO REAL FINANCIAL EXECUTION
 */

import type {
  ExecutionPipeline,
  ExecutionRequest,
  ExecutionContext,
  ExecutionResult,
  ExecutionState,
  ExecutionError,
  ExecutionValidationResult,
  ValidationError,
  ValidationWarning,
  RollbackResult,
  IExecutionOrchestrator,
  ExecutionMode,
  TransactionLifecycleEvent,
  LifecycleState,
} from '@/lib/types/execution-service';
import {
  ExecutionAtomicity,
  OperationType,
  ExecutionRequestType,
  TransactionLifecycleEventType,
  ExecutionStatus,
  ErrorSeverity,
  RiskLevel,
} from '@/lib/types/execution-service';
import { generateTraceId } from '@/lib/types/audit';

/**
 * Main execution orchestrator for transaction processing
 * Manages execution pipelines, state tracking, and lifecycle coordination
 * NO real financial transactions - validation and orchestration only
 */
export class ExecutionOrchestrator implements IExecutionOrchestrator {
  private executions: Map<string, ExecutionState> = new Map();
  private lifecycleEvents: Map<string, TransactionLifecycleEvent[]> = new Map();
  private pipelines: Map<string, ExecutionPipeline> = new Map();

  constructor() {
    this.initializeDefaultPipelines();
  }

  private initializeDefaultPipelines(): void {
    // Create default execution pipeline
    const defaultPipeline: ExecutionPipeline = {
      id: 'pipeline-default',
      name: 'Default Transaction Pipeline',
      enabled: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      stages: [
        {
          id: 'stage-validation',
          name: 'Validation',
          order: 1,
          handler: 'validateTransaction',
          config: { strict: true },
          timeout: 5000,
          retryPolicy: {
            maxRetries: 2,
            initialDelayMs: 100,
            maxDelayMs: 1000,
            backoffMultiplier: 2,
            retryableErrors: ['VALIDATION_TIMEOUT', 'TEMPORARY_ERROR'],
          },
        },
        {
          id: 'stage-approval',
          name: 'Approval',
          order: 2,
          handler: 'checkApproval',
          config: { requireApproval: true },
          timeout: 30000,
        },
        {
          id: 'stage-execution',
          name: 'Execution',
          order: 3,
          handler: 'executeTransaction',
          config: { atomic: true },
          timeout: 10000,
          fallback: 'rollback',
        },
        {
          id: 'stage-completion',
          name: 'Completion',
          order: 4,
          handler: 'completeTransaction',
          config: { recordResult: true },
          timeout: 5000,
        },
      ],
      configuration: {
        parallel: false,
        strictOrdering: true,
        atomicity: ExecutionAtomicity.STRICT,
        rollbackOnFailure: true,
        timeoutMs: 60000,
        maxRetries: 3,
      },
    };

    this.pipelines.set(defaultPipeline.id, defaultPipeline);
  }

  async executeTransaction(
    request: ExecutionRequest,
    context: ExecutionContext
  ): Promise<ExecutionResult> {
    const executionId = `exec-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const traceId = context.traceId || generateTraceId('execution');

    // Record lifecycle event: INITIATED
    this.recordLifecycleEvent(request.transactionId, {
      id: `event-${Date.now()}`,
      transactionId: request.transactionId,
      executionId,
      eventType: TransactionLifecycleEventType.INITIATED,
      previousStatus: ExecutionStatus.PENDING,
      newStatus: ExecutionStatus.VALIDATING,
      stage: 'initialization',
      timestamp: new Date(),
    });

    // Initialize execution state
    const state: ExecutionState = {
      id: executionId,
      executionId,
      transactionId: request.transactionId,
      currentStatus: ExecutionStatus.VALIDATING,
      previousStatuses: [ExecutionStatus.PENDING],
      currentStage: 'validation',
      completedStages: [],
      failedStages: [],
      startedAt: new Date(),
      lastStatusChange: new Date(),
      stateData: new Map(),
      errors: [],
    };

    this.executions.set(executionId, state);

    try {
      // Step 1: Validation
      const validationResult = await this.validateExecution(request);
      if (!validationResult.valid) {
        state.currentStatus = ExecutionStatus.FAILED;
        state.errors = validationResult.errors.map((e) => ({
          id: `err-${Date.now()}`,
          stage: 'validation',
          code: e.code,
          message: e.message,
          severity: e.severity,
          recoverable: false,
          timestamp: new Date(),
        }));

        this.recordLifecycleEvent(request.transactionId, {
          id: `event-${Date.now()}`,
          transactionId: request.transactionId,
          executionId,
          eventType: TransactionLifecycleEventType.VALIDATION_COMPLETED,
          previousStatus: ExecutionStatus.VALIDATING,
          newStatus: ExecutionStatus.FAILED,
          stage: 'validation',
          timestamp: new Date(),
        });

        return {
          executionId,
          transactionId: request.transactionId,
          status: ExecutionStatus.FAILED,
          success: false,
          errors: state.errors,
          completedAt: new Date(),
          finalState: state,
        };
      }

      state.completedStages.push('validation');
      state.currentStage = 'approval-check';
      state.currentStatus = ExecutionStatus.AUTHORIZED;

      this.recordLifecycleEvent(request.transactionId, {
        id: `event-${Date.now()}`,
        transactionId: request.transactionId,
        executionId,
        eventType: TransactionLifecycleEventType.VALIDATION_COMPLETED,
        previousStatus: ExecutionStatus.VALIDATING,
        newStatus: ExecutionStatus.AUTHORIZED,
        stage: 'validation',
        timestamp: new Date(),
      });

      // Step 2: Check if approval is required
      if (validationResult.requiresApproval) {
        state.currentStatus = ExecutionStatus.PENDING_REVIEW;

        this.recordLifecycleEvent(request.transactionId, {
          id: `event-${Date.now()}`,
          transactionId: request.transactionId,
          executionId,
          eventType: TransactionLifecycleEventType.APPROVED,
          previousStatus: ExecutionStatus.AUTHORIZED,
          newStatus: ExecutionStatus.PENDING_REVIEW,
          stage: 'approval',
          timestamp: new Date(),
        });

        // In sandbox mode, auto-approve low-risk transactions
        if (context.executionMode === 'SANDBOX' && validationResult.riskLevel === RiskLevel.LOW) {
          state.currentStatus = ExecutionStatus.APPROVED;
          state.completedStages.push('approval');

          this.recordLifecycleEvent(request.transactionId, {
            id: `event-${Date.now()}`,
            transactionId: request.transactionId,
            executionId,
            eventType: TransactionLifecycleEventType.STAGE_COMPLETED,
            previousStatus: ExecutionStatus.PENDING_REVIEW,
            newStatus: ExecutionStatus.APPROVED,
            stage: 'approval',
            timestamp: new Date(),
          });
        } else if (context.executionMode === 'SANDBOX') {
          // In sandbox mode, other transactions hold for manual review
          // For now, auto-approve for demonstration
          state.currentStatus = ExecutionStatus.APPROVED;
          state.completedStages.push('approval');
        } else {
          // In production mode, would require actual approval
          // Return with PENDING_REVIEW status
          state.currentStatus = ExecutionStatus.PENDING_REVIEW;
          state.completedAt = new Date();

          return {
            executionId,
            transactionId: request.transactionId,
            status: ExecutionStatus.PENDING_REVIEW,
            success: false,
            errors: [],
            completedAt: new Date(),
            finalState: state,
          };
        }
      }

      // Step 3: Execution
      state.currentStatus = ExecutionStatus.EXECUTING;
      state.currentStage = 'execution';

      this.recordLifecycleEvent(request.transactionId, {
        id: `event-${Date.now()}`,
        transactionId: request.transactionId,
        executionId,
        eventType: TransactionLifecycleEventType.EXECUTION_STARTED,
        previousStatus: state.previousStatuses[state.previousStatuses.length - 1],
        newStatus: ExecutionStatus.EXECUTING,
        stage: 'execution',
        timestamp: new Date(),
      });

      // Execute transaction (in sandbox, this is just simulated)
      const executionSuccess = await this.simulateTransactionExecution(request, context, state);

      if (!executionSuccess) {
        state.currentStatus = ExecutionStatus.FAILED;
        state.failedStages.push('execution');

        this.recordLifecycleEvent(request.transactionId, {
          id: `event-${Date.now()}`,
          transactionId: request.transactionId,
          executionId,
          eventType: TransactionLifecycleEventType.EXECUTION_FAILED,
          previousStatus: ExecutionStatus.EXECUTING,
          newStatus: ExecutionStatus.FAILED,
          stage: 'execution',
          timestamp: new Date(),
        });

        state.completedAt = new Date();
        return {
          executionId,
          transactionId: request.transactionId,
          status: ExecutionStatus.FAILED,
          success: false,
          errors: state.errors,
          completedAt: state.completedAt,
          finalState: state,
        };
      }

      state.completedStages.push('execution');
      state.currentStatus = ExecutionStatus.COMPLETED;
      state.completedAt = new Date();

      this.recordLifecycleEvent(request.transactionId, {
        id: `event-${Date.now()}`,
        transactionId: request.transactionId,
        executionId,
        eventType: TransactionLifecycleEventType.EXECUTION_COMPLETED,
        previousStatus: ExecutionStatus.EXECUTING,
        newStatus: ExecutionStatus.COMPLETED,
        stage: 'execution',
        timestamp: new Date(),
      });

      return {
        executionId,
        transactionId: request.transactionId,
        status: ExecutionStatus.COMPLETED,
        success: true,
        result: {
          message: 'Transaction executed successfully in sandbox mode',
          mode: context.executionMode,
          stages: state.completedStages,
        },
        errors: [],
        completedAt: state.completedAt,
        finalState: state,
      };
    } catch (error) {
      state.currentStatus = ExecutionStatus.FAILED;
      state.errors.push({
        id: `err-${Date.now()}`,
        stage: state.currentStage,
        code: 'EXECUTION_ERROR',
        message: error instanceof Error ? error.message : 'Unknown error',
        severity: ErrorSeverity.CRITICAL,
        recoverable: false,
        timestamp: new Date(),
        stackTrace: error instanceof Error ? error.stack : undefined,
      });
      state.completedAt = new Date();

      return {
        executionId,
        transactionId: request.transactionId,
        status: ExecutionStatus.FAILED,
        success: false,
        errors: state.errors,
        completedAt: state.completedAt,
        finalState: state,
      };
    }
  }

  async validateExecution(request: ExecutionRequest): Promise<ExecutionValidationResult> {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];

    // Basic validation
    if (!request.transactionId) {
      errors.push({
        code: 'MISSING_TRANSACTION_ID',
        message: 'Transaction ID is required',
        severity: ErrorSeverity.CRITICAL,
      });
    }

    if (!request.customerId) {
      errors.push({
        code: 'MISSING_CUSTOMER_ID',
        message: 'Customer ID is required',
        severity: ErrorSeverity.CRITICAL,
      });
    }

    if (request.amount <= 0n) {
      errors.push({
        code: 'INVALID_AMOUNT',
        message: 'Amount must be greater than 0',
        severity: ErrorSeverity.CRITICAL,
      });
    }

    if (!request.currency) {
      errors.push({
        code: 'MISSING_CURRENCY',
        message: 'Currency is required',
        severity: ErrorSeverity.CRITICAL,
      });
    }

    // Risk assessment
    let riskLevel = RiskLevel.LOW;
    let requiresApproval = false;

    if (request.amount > 10000000n) {
      riskLevel = RiskLevel.HIGH;
      requiresApproval = true;
      warnings.push({
        code: 'HIGH_AMOUNT',
        message: 'Transaction amount exceeds 10,000,000 - requires approval',
        suggestion: 'Consider splitting into multiple transactions',
      });
    }

    if (request.amount > 50000000n) {
      riskLevel = RiskLevel.CRITICAL;
      errors.push({
        code: 'CRITICAL_AMOUNT',
        message: 'Transaction amount exceeds maximum limit',
        severity: ErrorSeverity.CRITICAL,
      });
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      requiresApproval,
      riskLevel,
    };
  }

  async getExecutionState(executionId: string): Promise<ExecutionState> {
    const state = this.executions.get(executionId);
    if (!state) {
      throw new Error(`Execution ${executionId} not found`);
    }
    return state;
  }

  async retryExecution(executionId: string, fromStage?: string): Promise<ExecutionResult> {
    const state = this.executions.get(executionId);
    if (!state) {
      throw new Error(`Execution ${executionId} not found`);
    }

    // Reset state for retry
    state.previousStatuses.push(state.currentStatus);
    state.currentStatus = ExecutionStatus.VALIDATING;
    state.errors = [];

    this.recordLifecycleEvent(state.transactionId, {
      id: `event-${Date.now()}`,
      transactionId: state.transactionId,
      executionId,
      eventType: TransactionLifecycleEventType.VALIDATION_STARTED,
      previousStatus: ExecutionStatus.FAILED,
      newStatus: ExecutionStatus.VALIDATING,
      stage: fromStage || 'retry',
      timestamp: new Date(),
    });

    // In sandbox mode, simply mark as completed
    state.currentStatus = ExecutionStatus.COMPLETED;
    state.completedAt = new Date();

    return {
      executionId,
      transactionId: state.transactionId,
      status: ExecutionStatus.COMPLETED,
      success: true,
      result: { retried: true, fromStage },
      errors: [],
      completedAt: state.completedAt,
      finalState: state,
    };
  }

  async rollbackExecution(executionId: string, reason: string): Promise<RollbackResult> {
    const state = this.executions.get(executionId);
    if (!state) {
      throw new Error(`Execution ${executionId} not found`);
    }

    const rollbackId = `rollback-${Date.now()}`;
    const previousStatus = state.currentStatus;

    state.previousStatuses.push(previousStatus);
    state.currentStatus = ExecutionStatus.ROLLED_BACK;
    state.completedAt = new Date();

    this.recordLifecycleEvent(state.transactionId, {
      id: `event-${Date.now()}`,
      transactionId: state.transactionId,
      executionId,
      eventType: TransactionLifecycleEventType.ROLLBACK_COMPLETED,
      previousStatus: previousStatus,
      newStatus: ExecutionStatus.ROLLED_BACK,
      stage: 'rollback',
      timestamp: new Date(),
      metadata: { reason },
    });

    return {
      success: true,
      executionId,
      rollbackId,
      previousState: { ...state } as ExecutionState,
      newState: state,
      reason,
      timestamp: new Date(),
    };
  }

  private async simulateTransactionExecution(
    request: ExecutionRequest,
    context: ExecutionContext,
    state: ExecutionState
  ): Promise<boolean> {
    // Simulate execution with a small delay
    await new Promise((resolve) => setTimeout(resolve, Math.random() * 100));

    // In sandbox mode, randomly succeed or fail based on amount
    if (context.executionMode === 'SANDBOX') {
      // Lower amounts have higher success rate
      const successRate = request.amount > 5000000n ? 0.7 : 0.95;
      return Math.random() < successRate;
    }

    // In other modes, would actually process
    return true;
  }

  private recordLifecycleEvent(
    transactionId: string,
    event: TransactionLifecycleEvent
  ): void {
    if (!this.lifecycleEvents.has(transactionId)) {
      this.lifecycleEvents.set(transactionId, []);
    }
    this.lifecycleEvents.get(transactionId)!.push(event);
  }

  // Helper method to get lifecycle history
  getLifecycleHistory(transactionId: string): TransactionLifecycleEvent[] {
    return this.lifecycleEvents.get(transactionId) || [];
  }
}
