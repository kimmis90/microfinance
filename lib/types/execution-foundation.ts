/**
 * Stage 9: Transaction Execution Service Foundation
 * Internal execution orchestrator, pipeline interfaces, safe state tracking
 * ⚠️ SANDBOX-ONLY - NO REAL FINANCIAL EXECUTION
 */

// =============================================================================
// Execution Pipeline & Lifecycle
// =============================================================================

export enum ExecutionPhase {
  INITIATED = 'INITIATED',
  VALIDATED = 'VALIDATED',
  APPROVED = 'APPROVED',
  PROCESSING = 'PROCESSING',
  AWAITING_SETTLEMENT = 'AWAITING_SETTLEMENT',
  SETTLED = 'SETTLED',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REVERSED = 'REVERSED',
  CANCELLED = 'CANCELLED',
}

export enum ExecutionStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  PARTIAL_SUCCESS = 'PARTIAL_SUCCESS',
  RETRY_SCHEDULED = 'RETRY_SCHEDULED',
  ABANDONED = 'ABANDONED',
}

export enum ExecutionMode {
  SANDBOX = 'SANDBOX',
  STAGED = 'STAGED',
  LIVE = 'LIVE',
  DRY_RUN = 'DRY_RUN',
}

export enum TransactionType {
  DEPOSIT = 'DEPOSIT',
  WITHDRAWAL = 'WITHDRAWAL',
  TRANSFER = 'TRANSFER',
  PAYMENT = 'PAYMENT',
  REFUND = 'REFUND',
  REVERSAL = 'REVERSAL',
  ADJUSTMENT = 'ADJUSTMENT',
  FEE = 'FEE',
}

// =============================================================================
// Execution State Tracking
// =============================================================================

export interface ExecutionState {
  id: string;
  transactionId: string;
  phase: ExecutionPhase;
  status: ExecutionStatus;
  mode: ExecutionMode;
  type: TransactionType;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
  failureReason?: string;
  retryCount: number;
  maxRetries: number;
  metadata: Record<string, unknown>;
}

export interface ExecutionContext {
  executionId: string;
  transactionId: string;
  userId: string;
  initiatedBy: string;
  timestamp: Date;
  requestId: string;
  correlationId: string;
  sessionId: string;
  mode: ExecutionMode;
  securityContext: SecurityContext;
}

export interface SecurityContext {
  userId: string;
  roles: string[];
  permissions: string[];
  auditTrail: AuditEntry[];
  encryptionKey?: string;
}

export interface AuditEntry {
  timestamp: Date;
  action: string;
  actor: string;
  status: 'SUCCESS' | 'FAILURE' | 'PENDING';
  details: Record<string, unknown>;
}

// =============================================================================
// Execution Pipeline Interfaces
// =============================================================================

export interface ExecutionPipelineStage {
  name: string;
  order: number;
  enabled: boolean;
  timeout?: number;
  retryable: boolean;
  execute: (context: ExecutionContext) => Promise<PipelineStageResult>;
}

export interface PipelineStageResult {
  success: boolean;
  phase: ExecutionPhase;
  status: ExecutionStatus;
  data?: Record<string, unknown>;
  error?: ExecutionError;
  warnings: string[];
  timestamp: Date;
}

export interface ExecutionPipeline {
  id: string;
  name: string;
  description: string;
  stages: ExecutionPipelineStage[];
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

// =============================================================================
// Execution Validation Hooks
// =============================================================================

export interface ValidationHook {
  name: string;
  priority: number;
  validate: (context: ExecutionContext, payload: unknown) => Promise<ValidationResult>;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: string[];
  suggestions: string[];
}

export interface ValidationError {
  code: string;
  message: string;
  field?: string;
  severity: 'ERROR' | 'WARNING' | 'INFO';
}

// =============================================================================
// Execution Results
// =============================================================================

export interface ExecutionResult<T = unknown> {
  success: boolean;
  executionId: string;
  transactionId: string;
  phase: ExecutionPhase;
  status: ExecutionStatus;
  data?: T;
  errors: ExecutionError[];
  warnings: ExecutionWarning[];
  timestamp: Date;
  duration: number;
}

export interface ExecutionError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
  retryable: boolean;
  timestamp: Date;
}

export interface ExecutionWarning {
  code: string;
  message: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  recommendation?: string;
}

// =============================================================================
// Transaction Lifecycle Coordination
// =============================================================================

export interface TransactionLifecycle {
  id: string;
  transactionId: string;
  phases: LifecyclePhase[];
  currentPhase: ExecutionPhase;
  nextPhaseEligible: boolean;
  canReverse: boolean;
  canCancel: boolean;
}

export interface LifecyclePhase {
  phase: ExecutionPhase;
  enteredAt: Date;
  exitedAt?: Date;
  status: ExecutionStatus;
  transitionedBy: string;
  reason?: string;
  metadata: Record<string, unknown>;
}

// =============================================================================
// Execution Orchestrator Contracts
// =============================================================================

export interface IExecutionOrchestrator {
  initiate(context: ExecutionContext, payload: unknown): Promise<ExecutionState>;
  validate(state: ExecutionState, payload: unknown): Promise<ValidationResult>;
  execute(state: ExecutionState): Promise<ExecutionResult>;
  transition(state: ExecutionState, targetPhase: ExecutionPhase): Promise<ExecutionState>;
  rollback(state: ExecutionState, reason: string): Promise<ExecutionResult>;
  getState(executionId: string): Promise<ExecutionState>;
  listStates(filter: ExecutionFilter): Promise<ExecutionState[]>;
}

export interface ExecutionFilter {
  transactionId?: string;
  userId?: string;
  phase?: ExecutionPhase;
  status?: ExecutionStatus;
  mode?: ExecutionMode;
  createdAfter?: Date;
  createdBefore?: Date;
  limit?: number;
  offset?: number;
}

// =============================================================================
// Execution Hooks & Events
// =============================================================================

export interface ExecutionHook {
  name: string;
  phase: ExecutionPhase;
  trigger: 'BEFORE' | 'AFTER' | 'ON_ERROR';
  handler: (context: ExecutionContext, state: ExecutionState) => Promise<void>;
}

export interface ExecutionEvent {
  id: string;
  executionId: string;
  transactionId: string;
  phase: ExecutionPhase;
  status: ExecutionStatus;
  eventType: string;
  timestamp: Date;
  data: Record<string, unknown>;
}

// =============================================================================
// Execution Helpers
// =============================================================================

export function createExecutionContext(
  transactionId: string,
  userId: string,
  mode: ExecutionMode = ExecutionMode.SANDBOX,
): ExecutionContext {
  return {
    executionId: generateId(),
    transactionId,
    userId,
    initiatedBy: userId,
    timestamp: new Date(),
    requestId: generateId(),
    correlationId: generateId(),
    sessionId: generateId(),
    mode,
    securityContext: {
      userId,
      roles: [],
      permissions: [],
      auditTrail: [],
    },
  };
}

export function createExecutionState(
  executionId: string,
  transactionId: string,
  type: TransactionType,
  mode: ExecutionMode = ExecutionMode.SANDBOX,
): ExecutionState {
  return {
    id: executionId,
    transactionId,
    phase: ExecutionPhase.INITIATED,
    status: ExecutionStatus.PENDING,
    mode,
    type,
    createdAt: new Date(),
    updatedAt: new Date(),
    retryCount: 0,
    maxRetries: 3,
    metadata: {},
  };
}

export function isValidPhaseTransition(from: ExecutionPhase, to: ExecutionPhase): boolean {
  const validTransitions: Record<ExecutionPhase, ExecutionPhase[]> = {
    [ExecutionPhase.INITIATED]: [ExecutionPhase.VALIDATED, ExecutionPhase.CANCELLED],
    [ExecutionPhase.VALIDATED]: [ExecutionPhase.APPROVED, ExecutionPhase.FAILED, ExecutionPhase.CANCELLED],
    [ExecutionPhase.APPROVED]: [ExecutionPhase.PROCESSING, ExecutionPhase.FAILED, ExecutionPhase.CANCELLED],
    [ExecutionPhase.PROCESSING]: [ExecutionPhase.AWAITING_SETTLEMENT, ExecutionPhase.FAILED, ExecutionPhase.REVERSED],
    [ExecutionPhase.AWAITING_SETTLEMENT]: [ExecutionPhase.SETTLED, ExecutionPhase.FAILED],
    [ExecutionPhase.SETTLED]: [ExecutionPhase.COMPLETED, ExecutionPhase.REVERSED],
    [ExecutionPhase.COMPLETED]: [ExecutionPhase.REVERSED],
    [ExecutionPhase.FAILED]: [ExecutionPhase.REVERSED, ExecutionPhase.CANCELLED],
    [ExecutionPhase.REVERSED]: [],
    [ExecutionPhase.CANCELLED]: [],
  };
  return validTransitions[from]?.includes(to) ?? false;
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
