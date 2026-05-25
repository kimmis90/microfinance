/**
 * Stage 9: Internal Rules Engine Foundation
 * Configurable business rule interfaces, execution conditions
 * ⚠️ SANDBOX-ONLY - NO LIVE RULE EXECUTION
 */

// =============================================================================
// Rule Engine Core
// =============================================================================

export enum RuleStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  ARCHIVED = 'ARCHIVED',
}

export enum RuleType {
  FRAUD_DETECTION = 'FRAUD_DETECTION',
  RISK_ASSESSMENT = 'RISK_ASSESSMENT',
  APPROVAL_WORKFLOW = 'APPROVAL_WORKFLOW',
  VELOCITY_CHECK = 'VELOCITY_CHECK',
  THRESHOLD_CHECK = 'THRESHOLD_CHECK',
  COMPLIANCE_CHECK = 'COMPLIANCE_CHECK',
  LIMIT_ENFORCEMENT = 'LIMIT_ENFORCEMENT',
  CUSTOMER_SEGMENTATION = 'CUSTOMER_SEGMENTATION',
}

export enum ExecutionCondition {
  AND = 'AND',
  OR = 'OR',
  NOT = 'NOT',
  ANY = 'ANY',
  ALL = 'ALL',
}

export interface BusinessRule {
  id: string;
  name: string;
  description?: string;
  type: RuleType;
  status: RuleStatus;
  priority: number;
  conditions: RuleCondition[];
  actions: RuleAction[];
  version: number;
  createdAt: Date;
  updatedAt: Date;
  lastExecutedAt?: Date;
  executionCount: number;
  successCount: number;
  failureCount: number;
  metadata: Record<string, unknown>;
}

export interface RuleCondition {
  id: string;
  field: string;
  operator: ComparisonOperator;
  value: unknown;
  dataType: DataType;
  required: boolean;
  logicalOperator?: ExecutionCondition;
  subConditions?: RuleCondition[];
}

export enum ComparisonOperator {
  EQUALS = 'EQUALS',
  NOT_EQUALS = 'NOT_EQUALS',
  GREATER_THAN = 'GREATER_THAN',
  LESS_THAN = 'LESS_THAN',
  GREATER_EQUAL = 'GREATER_EQUAL',
  LESS_EQUAL = 'LESS_EQUAL',
  IN = 'IN',
  NOT_IN = 'NOT_IN',
  CONTAINS = 'CONTAINS',
  NOT_CONTAINS = 'NOT_CONTAINS',
  STARTS_WITH = 'STARTS_WITH',
  ENDS_WITH = 'ENDS_WITH',
  REGEX_MATCH = 'REGEX_MATCH',
  EXISTS = 'EXISTS',
  NOT_EXISTS = 'NOT_EXISTS',
}

export enum DataType {
  STRING = 'STRING',
  NUMBER = 'NUMBER',
  BOOLEAN = 'BOOLEAN',
  DATE = 'DATE',
  ARRAY = 'ARRAY',
  OBJECT = 'OBJECT',
  BIGINT = 'BIGINT',
}

// =============================================================================
// Rule Actions
// =============================================================================

export interface RuleAction {
  id: string;
  type: ActionType;
  severity: ActionSeverity;
  target: string;
  payload: Record<string, unknown>;
  async: boolean;
  timeout?: number;
  retryable: boolean;
  maxRetries?: number;
}

export enum ActionType {
  FLAG_TRANSACTION = 'FLAG_TRANSACTION',
  REQUEST_APPROVAL = 'REQUEST_APPROVAL',
  BLOCK_TRANSACTION = 'BLOCK_TRANSACTION',
  LOG_EVENT = 'LOG_EVENT',
  SEND_NOTIFICATION = 'SEND_NOTIFICATION',
  CREATE_CASE = 'CREATE_CASE',
  SCORE_TRANSACTION = 'SCORE_TRANSACTION',
  UPDATE_LIMIT = 'UPDATE_LIMIT',
  TRIGGER_2FA = 'TRIGGER_2FA',
  CANCEL_OPERATION = 'CANCEL_OPERATION',
  ESCALATE_TO_ADMIN = 'ESCALATE_TO_ADMIN',
}

export enum ActionSeverity {
  INFO = 'INFO',
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

// =============================================================================
// Rule Evaluation
// =============================================================================

export interface RuleEvaluationContext {
  ruleId: string;
  transactionId: string;
  userId: string;
  timestamp: Date;
  data: Record<string, unknown>;
  environment: EnvironmentContext;
}

export interface EnvironmentContext {
  mode: 'SANDBOX' | 'STAGED' | 'LIVE';
  timestamp: Date;
  timezone: string;
  metadata?: Record<string, unknown>;
}

export interface RuleEvaluationResult {
  ruleId: string;
  ruleName: string;
  matched: boolean;
  confidence: number;
  matchedConditions: string[];
  unmatchedConditions: string[];
  actions: RuleActionResult[];
  evaluationTime: number;
  errors: string[];
  warnings: string[];
  metadata: Record<string, unknown>;
}

export interface RuleActionResult {
  actionId: string;
  type: ActionType;
  severity: ActionSeverity;
  executed: boolean;
  executedAt?: Date;
  result?: Record<string, unknown>;
  error?: string;
}

// =============================================================================
// Threshold & Risk Evaluation
// =============================================================================

export interface ThresholdRule {
  id: string;
  name: string;
  thresholdType: ThresholdType;
  value: number;
  unit: string;
  evaluationPeriod: EvaluationPeriod;
  riskLevel: RiskLevel;
  status: RuleStatus;
  createdAt: Date;
  updatedAt: Date;
}

export enum ThresholdType {
  TRANSACTION_AMOUNT = 'TRANSACTION_AMOUNT',
  DAILY_VOLUME = 'DAILY_VOLUME',
  WEEKLY_VOLUME = 'WEEKLY_VOLUME',
  MONTHLY_VOLUME = 'MONTHLY_VOLUME',
  TRANSACTION_FREQUENCY = 'TRANSACTION_FREQUENCY',
  CONCURRENT_TRANSACTIONS = 'CONCURRENT_TRANSACTIONS',
  FAILED_ATTEMPTS = 'FAILED_ATTEMPTS',
  VELOCITY_RATE = 'VELOCITY_RATE',
}

export enum EvaluationPeriod {
  REAL_TIME = 'REAL_TIME',
  HOURLY = 'HOURLY',
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
}

export enum RiskLevel {
  MINIMAL = 'MINIMAL',
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export interface RiskAssessment {
  id: string;
  transactionId: string;
  userId: string;
  riskScore: number;
  riskLevel: RiskLevel;
  factors: RiskFactor[];
  recommendations: string[];
  requiresManualReview: boolean;
  timestamp: Date;
  validUntil: Date;
}

export interface RiskFactor {
  name: string;
  weight: number;
  score: number;
  description: string;
  recommendation?: string;
}

// =============================================================================
// Rule Evaluation Engine Contract
// =============================================================================

export interface IRuleEngine {
  evaluateRule(context: RuleEvaluationContext, rule: BusinessRule): Promise<RuleEvaluationResult>;
  evaluateRules(context: RuleEvaluationContext, rules: BusinessRule[]): Promise<RuleEvaluationResult[]>;
  createRule(rule: BusinessRule): Promise<BusinessRule>;
  updateRule(ruleId: string, updates: Partial<BusinessRule>): Promise<BusinessRule>;
  enableRule(ruleId: string): Promise<void>;
  disableRule(ruleId: string): Promise<void>;
  getRule(ruleId: string): Promise<BusinessRule>;
  listRules(filter?: RuleFilter): Promise<BusinessRule[]>;
  deleteRule(ruleId: string): Promise<void>;
  assessRisk(context: RiskAssessmentContext): Promise<RiskAssessment>;
}

export interface RuleFilter {
  type?: RuleType;
  status?: RuleStatus;
  priority?: number;
  limit?: number;
  offset?: number;
}

export interface RiskAssessmentContext {
  transactionId: string;
  userId: string;
  transactionAmount: number;
  transactionType: string;
  deviceInfo?: DeviceContext;
  locationInfo?: LocationContext;
  userHistory?: UserHistoryContext;
  metadata?: Record<string, unknown>;
}

export interface DeviceContext {
  deviceId: string;
  fingerprint: string;
  osType: string;
  ipAddress: string;
}

export interface LocationContext {
  country: string;
  state?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  timezone: string;
}

export interface UserHistoryContext {
  accountAge: number;
  previousTransactions: number;
  failedTransactions: number;
  totalVolume: number;
  averageTransactionSize: number;
}

// =============================================================================
// Rule Execution Policies
// =============================================================================

export interface RuleExecutionPolicy {
  id: string;
  name: string;
  enabled: boolean;
  executionMode: 'SYNC' | 'ASYNC';
  timeout: number;
  retryStrategy: RetryStrategy;
  errorHandling: ErrorHandlingStrategy;
  loggingLevel: LogLevel;
  metadata: Record<string, unknown>;
}

export interface RetryStrategy {
  maxRetries: number;
  initialDelayMs: number;
  maxDelayMs: number;
  backoffMultiplier: number;
  retryableErrors: string[];
}

export interface ErrorHandlingStrategy {
  onFailure: 'CONTINUE' | 'STOP' | 'ESCALATE';
  notifyOnError: boolean;
  logErrors: boolean;
  createIncident: boolean;
}

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  CRITICAL = 'CRITICAL',
}

// =============================================================================
// Helpers
// =============================================================================

export function createBusinessRule(
  name: string,
  type: RuleType,
  conditions: RuleCondition[],
  actions: RuleAction[]
): BusinessRule {
  return {
    id: generateId(),
    name,
    type,
    status: RuleStatus.ACTIVE,
    priority: 0,
    conditions,
    actions,
    version: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    executionCount: 0,
    successCount: 0,
    failureCount: 0,
    metadata: {},
  };
}

export function calculateRiskScore(factors: RiskFactor[]): number {
  if (factors.length === 0) return 0;
  const totalWeight = factors.reduce((sum, f) => sum + f.weight, 0);
  if (totalWeight === 0) return 0;
  return factors.reduce((score, factor) => score + (factor.score * factor.weight) / totalWeight, 0);
}

export function getRiskLevel(riskScore: number): RiskLevel {
  if (riskScore < 20) return RiskLevel.MINIMAL;
  if (riskScore < 40) return RiskLevel.LOW;
  if (riskScore < 60) return RiskLevel.MEDIUM;
  if (riskScore < 80) return RiskLevel.HIGH;
  return RiskLevel.CRITICAL;
}

export function evaluateCondition(condition: RuleCondition, value: unknown): boolean {
  switch (condition.operator) {
    case ComparisonOperator.EQUALS:
      return value === condition.value;
    case ComparisonOperator.NOT_EQUALS:
      return value !== condition.value;
    case ComparisonOperator.GREATER_THAN:
      return (value as number) > (condition.value as number);
    case ComparisonOperator.LESS_THAN:
      return (value as number) < (condition.value as number);
    case ComparisonOperator.GREATER_EQUAL:
      return (value as number) >= (condition.value as number);
    case ComparisonOperator.LESS_EQUAL:
      return (value as number) <= (condition.value as number);
    case ComparisonOperator.IN:
      return (condition.value as unknown[]).includes(value);
    case ComparisonOperator.NOT_IN:
      return !(condition.value as unknown[]).includes(value);
    case ComparisonOperator.CONTAINS:
      return (value as string).includes(condition.value as string);
    case ComparisonOperator.NOT_CONTAINS:
      return !(value as string).includes(condition.value as string);
    case ComparisonOperator.STARTS_WITH:
      return (value as string).startsWith(condition.value as string);
    case ComparisonOperator.ENDS_WITH:
      return (value as string).endsWith(condition.value as string);
    case ComparisonOperator.REGEX_MATCH:
      return new RegExp(condition.value as string).test(value as string);
    case ComparisonOperator.EXISTS:
      return value !== null && value !== undefined;
    case ComparisonOperator.NOT_EXISTS:
      return value === null || value === undefined;
    default:
      return false;
  }
}

function generateId(): string {
  return `rule-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
