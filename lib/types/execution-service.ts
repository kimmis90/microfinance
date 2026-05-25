/**
 * Stage 9: Transaction Execution Service Foundation
 * Internal execution orchestrator, pipeline interfaces, state tracking, lifecycle coordination
 * NO live financial execution - orchestration and validation only
 */

// =============================================================================
// Execution Pipeline Interfaces
// =============================================================================

export interface ExecutionPipeline {
  id: string;
  name: string;
  stages: ExecutionStage[];
  configuration: ExecutionPipelineConfig;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ExecutionStage {
  id: string;
  name: string;
  order: number;
  handler: string;
  config: Record<string, unknown>;
  retryPolicy?: RetryPolicy;
  timeout: number; // milliseconds
  fallback?: string;
  skipCondition?: ExecutionCondition;
}

export interface RetryPolicy {
  maxRetries: number;
  initialDelayMs: number;
  maxDelayMs: number;
  backoffMultiplier: number;
  retryableErrors: string[];
}

export interface ExecutionPipelineConfig {
  parallel: boolean;
  strictOrdering: boolean;
  atomicity: ExecutionAtomicity;
  rollbackOnFailure: boolean;
  timeoutMs: number;
  maxRetries: number;
}

export enum ExecutionAtomicity {
  STRICT = 'STRICT', // All succeed or all fail
  OPTIMISTIC = 'OPTIMISTIC', // Continue on non-critical failures
  NONE = 'NONE', // Best effort
}

// =============================================================================
// Execution Request & Context
// =============================================================================

export interface ExecutionRequest {
  id: string;
  type: ExecutionRequestType;
  transactionId: string;
  customerId: string;
  amount: bigint;
  currency: string;
  operationType: OperationType;
  sourceAccount?: string;
  destinationAccount?: string;
  metadata?: Record<string, unknown>;
  idempotencyKey: string;
  requestedAt: Date;
}

export enum ExecutionRequestType {
  TRANSACTION = 'TRANSACTION',
  SETTLEMENT = 'SETTLEMENT',
  REFUND = 'REFUND',
  REVERSAL = 'REVERSAL',
  MANUAL_ADJUSTMENT = 'MANUAL_ADJUSTMENT',
}

export enum OperationType {
  DEPOSIT = 'DEPOSIT',
  WITHDRAWAL = 'WITHDRAWAL',
  TRANSFER = 'TRANSFER',
  PAYMENT = 'PAYMENT',
  REFUND = 'REFUND',
  REVERSAL = 'REVERSAL',
}

export interface ExecutionContext {
  requestId: string;
  traceId: string;
  correlationId: string;
  userId: string;
  sessionId: string;
  executionMode: ExecutionMode;
  currentStage: string;
  stageIndex: number;
  startedAt: Date;
  timeout: Date;
  metadata: Map<string, unknown>;
}

export enum ExecutionMode {
  SANDBOX = 'SANDBOX', // Safe testing mode
  INTERNAL = 'INTERNAL', // Internal mock execution
  PRODUCTION = 'PRODUCTION', // Live execution (controlled)
}

// =============================================================================
// Execution State & Tracking
// =============================================================================

export interface ExecutionState {
  id: string;
  executionId: string;
  transactionId: string;
  currentStatus: ExecutionStatus;
  previousStatuses: ExecutionStatus[];
  currentStage: string;
  completedStages: string[];
  failedStages: string[];
  startedAt: Date;
  completedAt?: Date;
  lastStatusChange: Date;
  stateData: Map<string, unknown>;
  errors: ExecutionError[];
}

export enum ExecutionStatus {
  PENDING = 'PENDING',
  VALIDATING = 'VALIDATING',
  AUTHORIZED = 'AUTHORIZED',
  EXECUTING = 'EXECUTING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  ROLLED_BACK = 'ROLLED_BACK',
  PENDING_REVIEW = 'PENDING_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export interface ExecutionError {
  id: string;
  stage: string;
  code: string;
  message: string;
  severity: ErrorSeverity;
  recoverable: boolean;
  timestamp: Date;
  stackTrace?: string;
}

export enum ErrorSeverity {
  WARNING = 'WARNING',
  ERROR = 'ERROR',
  CRITICAL = 'CRITICAL',
  FATAL = 'FATAL',
}

// =============================================================================
// Execution Orchestrator Interface
// =============================================================================

export interface IExecutionOrchestrator {
  executeTransaction(request: ExecutionRequest, context: ExecutionContext): Promise<ExecutionResult>;
  validateExecution(request: ExecutionRequest): Promise<ExecutionValidationResult>;
  getExecutionState(executionId: string): Promise<ExecutionState>;
  retryExecution(executionId: string, fromStage?: string): Promise<ExecutionResult>;
  rollbackExecution(executionId: string, reason: string): Promise<RollbackResult>;
}

export interface ExecutionResult {
  executionId: string;
  transactionId: string;
  status: ExecutionStatus;
  success: boolean;
  result?: Record<string, unknown>;
  errors: ExecutionError[];
  completedAt: Date;
  finalState: ExecutionState;
}

export interface ExecutionValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  requiresApproval: boolean;
  riskLevel: RiskLevel;
}

export interface ValidationError {
  code: string;
  message: string;
  field?: string;
  severity: ErrorSeverity;
}

export interface ValidationWarning {
  code: string;
  message: string;
  suggestion?: string;
}

export enum RiskLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export interface RollbackResult {
  success: boolean;
  executionId: string;
  rollbackId: string;
  previousState: ExecutionState;
  newState: ExecutionState;
  reason: string;
  timestamp: Date;
}

// =============================================================================
// Transaction Lifecycle Coordination
// =============================================================================

export interface TransactionLifecycleEvent {
  id: string;
  transactionId: string;
  executionId: string;
  eventType: TransactionLifecycleEventType;
  previousStatus: ExecutionStatus;
  newStatus: ExecutionStatus;
  stage: string;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

export enum TransactionLifecycleEventType {
  INITIATED = 'INITIATED',
  VALIDATION_STARTED = 'VALIDATION_STARTED',
  VALIDATION_COMPLETED = 'VALIDATION_COMPLETED',
  APPROVED = 'APPROVED',
  EXECUTION_STARTED = 'EXECUTION_STARTED',
  STAGE_COMPLETED = 'STAGE_COMPLETED',
  STAGE_FAILED = 'STAGE_FAILED',
  EXECUTION_COMPLETED = 'EXECUTION_COMPLETED',
  EXECUTION_FAILED = 'EXECUTION_FAILED',
  ROLLBACK_INITIATED = 'ROLLBACK_INITIATED',
  ROLLBACK_COMPLETED = 'ROLLBACK_COMPLETED',
}

export interface TransactionLifecycleCoordinator {
  recordEvent(event: TransactionLifecycleEvent): Promise<void>;
  getLifecycleHistory(transactionId: string): Promise<TransactionLifecycleEvent[]>;
  getLifecycleState(transactionId: string): Promise<LifecycleState>;
  canTransition(from: ExecutionStatus, to: ExecutionStatus): boolean;
}

export interface LifecycleState {
  transactionId: string;
  currentStatus: ExecutionStatus;
  possibleTransitions: ExecutionStatus[];
  events: TransactionLifecycleEvent[];
  createdAt: Date;
  updatedAt: Date;
}

// =============================================================================
// Execution Validation Hooks
// =============================================================================

export interface ExecutionValidationHook {
  id: string;
  name: string;
  hookType: ExecutionHookType;
  stage: string;
  condition: ExecutionCondition;
  handler: ExecutionValidator;
  enabled: boolean;
  priority: number;
}

export enum ExecutionHookType {
  PRE_EXECUTION = 'PRE_EXECUTION',
  PRE_STAGE = 'PRE_STAGE',
  POST_STAGE = 'POST_STAGE',
  POST_EXECUTION = 'POST_EXECUTION',
  ON_ERROR = 'ON_ERROR',
  ON_ROLLBACK = 'ON_ROLLBACK',
}

export interface ExecutionCondition {
  type: ConditionType;
  expression?: string;
  variables?: Record<string, unknown>;
}

export enum ConditionType {
  ALWAYS = 'ALWAYS',
  ON_ERROR = 'ON_ERROR',
  ON_AMOUNT_THRESHOLD = 'ON_AMOUNT_THRESHOLD',
  ON_CUSTOMER_RISK = 'ON_CUSTOMER_RISK',
  ON_TIME_CONSTRAINT = 'ON_TIME_CONSTRAINT',
  CUSTOM = 'CUSTOM',
}

export interface ExecutionValidator {
  validate(request: ExecutionRequest, context: ExecutionContext): Promise<ValidationResult>;
  priority: number;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  metadata?: Record<string, unknown>;
}

// =============================================================================
// Execution Event Types
// =============================================================================

export enum ExecutionEventType {
  EXECUTION_STARTED = 'EXECUTION_STARTED',
  EXECUTION_STAGE_STARTED = 'EXECUTION_STAGE_STARTED',
  EXECUTION_STAGE_COMPLETED = 'EXECUTION_STAGE_COMPLETED',
  EXECUTION_STAGE_FAILED = 'EXECUTION_STAGE_FAILED',
  EXECUTION_VALIDATION_FAILED = 'EXECUTION_VALIDATION_FAILED',
  EXECUTION_COMPLETED = 'EXECUTION_COMPLETED',
  EXECUTION_FAILED = 'EXECUTION_FAILED',
  EXECUTION_ROLLED_BACK = 'EXECUTION_ROLLED_BACK',
  EXECUTION_TIMEOUT = 'EXECUTION_TIMEOUT',
  EXECUTION_RETRIED = 'EXECUTION_RETRIED',
}

export interface ExecutionEvent {
  id: string;
  eventType: ExecutionEventType;
  executionId: string;
  transactionId: string;
  stage?: string;
  status: ExecutionStatus;
  result?: Record<string, unknown>;
  error?: ExecutionError;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

// =============================================================================
// Helper Functions
// =============================================================================

export function isExecutionSuccess(result: ExecutionResult): boolean {
  return result.success && result.status === ExecutionStatus.COMPLETED;
}

export function isExecutionFailed(result: ExecutionResult): boolean {
  return !result.success && (result.status === ExecutionStatus.FAILED || result.status === ExecutionStatus.ROLLED_BACK);
}

export function canRetryExecution(state: ExecutionState): boolean {
  return (
    state.currentStatus === ExecutionStatus.FAILED &&
    state.errors.some((e) => e.recoverable) &&
    state.errors.filter((e) => e.recoverable).length > 0
  );
}

export function getNextRetryDelay(retryCount: number, policy: RetryPolicy): number {
  const baseDelay = Math.min(
    policy.initialDelayMs * Math.pow(policy.backoffMultiplier, retryCount),
    policy.maxDelayMs
  );
  return baseDelay + Math.random() * 1000; // Add jitter
}

export function shouldApproveExecution(
  validationResult: ExecutionValidationResult,
  riskThreshold: RiskLevel = RiskLevel.HIGH
): boolean {
  const riskOrder = [RiskLevel.LOW, RiskLevel.MEDIUM, RiskLevel.HIGH, RiskLevel.CRITICAL];
  const thresholdIndex = riskOrder.indexOf(riskThreshold);
  const resultIndex = riskOrder.indexOf(validationResult.riskLevel);

  return !validationResult.requiresApproval || resultIndex < thresholdIndex;
}
