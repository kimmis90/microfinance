/**
 * Stage 9: Internal Rules Engine Foundation
 * Configurable business rule interfaces, execution conditions, threshold evaluation
 * NO live rule execution enforcement - configuration and validation only
 */

// =============================================================================
// Business Rule Framework
// =============================================================================

export interface BusinessRule {
  id: string;
  name: string;
  description?: string;
  ruleType: RuleType;
  priority: number; // 1-100, higher = executed first
  enabled: boolean;
  condition: RuleCondition;
  action: RuleAction;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
}

export enum RuleType {
  VALIDATION = 'VALIDATION',
  THRESHOLD = 'THRESHOLD',
  WORKFLOW = 'WORKFLOW',
  NOTIFICATION = 'NOTIFICATION',
  RISK_ASSESSMENT = 'RISK_ASSESSMENT',
  COMPLIANCE = 'COMPLIANCE',
  OPERATIONAL = 'OPERATIONAL',
  FINANCIAL = 'FINANCIAL',
  CUSTOM = 'CUSTOM',
}

// =============================================================================
// Rule Condition Structure
// =============================================================================

export interface RuleCondition {
  type: ConditionType;
  operator: LogicalOperator;
  clauses: RuleClause[];
  evaluationContext?: Record<string, unknown>;
}

export enum ConditionType {
  SIMPLE = 'SIMPLE',
  COMPOUND = 'COMPOUND',
  NESTED = 'NESTED',
  EXPRESSION = 'EXPRESSION',
}

export enum LogicalOperator {
  AND = 'AND',
  OR = 'OR',
  XOR = 'XOR',
  NOT = 'NOT',
}

export interface RuleClause {
  id: string;
  field: string;
  operator: ComparisonOperator;
  value: unknown;
  valueType: ValueType;
  negate: boolean;
}

export enum ComparisonOperator {
  EQUALS = 'EQUALS',
  NOT_EQUALS = 'NOT_EQUALS',
  GREATER_THAN = 'GREATER_THAN',
  LESS_THAN = 'LESS_THAN',
  GREATER_OR_EQUAL = 'GREATER_OR_EQUAL',
  LESS_OR_EQUAL = 'LESS_OR_EQUAL',
  IN = 'IN',
  NOT_IN = 'NOT_IN',
  CONTAINS = 'CONTAINS',
  NOT_CONTAINS = 'NOT_CONTAINS',
  STARTS_WITH = 'STARTS_WITH',
  ENDS_WITH = 'ENDS_WITH',
  REGEX = 'REGEX',
  BETWEEN = 'BETWEEN',
  EXISTS = 'EXISTS',
  IS_NULL = 'IS_NULL',
}

export enum ValueType {
  STRING = 'STRING',
  NUMBER = 'NUMBER',
  BIGINT = 'BIGINT',
  BOOLEAN = 'BOOLEAN',
  DATE = 'DATE',
  ARRAY = 'ARRAY',
  OBJECT = 'OBJECT',
  ENUM = 'ENUM',
}

// =============================================================================
// Threshold & Risk Evaluation
// =============================================================================

export interface ThresholdRule extends BusinessRule {
  ruleType: RuleType.THRESHOLD;
  thresholdType: ThresholdType;
  thresholds: Threshold[];
}

export enum ThresholdType {
  AMOUNT = 'AMOUNT',
  FREQUENCY = 'FREQUENCY',
  VELOCITY = 'VELOCITY',
  RISK_SCORE = 'RISK_SCORE',
  TIME_BASED = 'TIME_BASED',
  RATIO = 'RATIO',
}

export interface Threshold {
  id: string;
  level: ThresholdLevel;
  value: number | bigint;
  action: ThresholdAction;
  notificationRequired: boolean;
  escalationRequired: boolean;
}

export enum ThresholdLevel {
  WARNING = 'WARNING',
  ALERT = 'ALERT',
  CRITICAL = 'CRITICAL',
}

export enum ThresholdAction {
  ALLOW = 'ALLOW',
  REQUIRE_VERIFICATION = 'REQUIRE_VERIFICATION',
  REQUIRE_APPROVAL = 'REQUIRE_APPROVAL',
  BLOCK = 'BLOCK',
  ESCALATE = 'ESCALATE',
  NOTIFY = 'NOTIFY',
}

export interface ThresholdEvaluationResult {
  thresholdId: string;
  exceeded: boolean;
  level: ThresholdLevel;
  value: number | bigint;
  threshold: number | bigint;
  breachAmount: number | bigint;
  action: ThresholdAction;
  timestamp: Date;
}

// =============================================================================
// Risk Evaluation Structure
// =============================================================================

export interface RiskRule extends BusinessRule {
  ruleType: RuleType.RISK_ASSESSMENT;
  riskFactors: RiskFactor[];
  basRiskScore: number; // Base risk score
  maxRiskScore: number; // Maximum possible risk score
}

export interface RiskFactor {
  id: string;
  name: string;
  weight: number; // 0-1, multiplier for impact
  riskLevel: RiskLevel;
  description: string;
  evaluationLogic: string; // Expression or rule identifier
}

export enum RiskLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export interface RiskEvaluationRequest {
  ruleId: string;
  transactionId: string;
  customerId: string;
  amount: bigint;
  context: Record<string, unknown>;
}

export interface RiskEvaluationResult {
  ruleId: string;
  riskScore: number; // 0-100
  riskLevel: RiskLevel;
  factors: RiskFactorEvaluation[];
  requiresApproval: boolean;
  requiresVerification: boolean;
  evaluatedAt: Date;
  validUntil: Date;
}

export interface RiskFactorEvaluation {
  factorId: string;
  factorName: string;
  score: number;
  weight: number;
  contribution: number; // Contribution to total score
  status: 'TRIGGERED' | 'NOT_TRIGGERED' | 'CONDITIONAL';
}

// =============================================================================
// Rule Action Structure
// =============================================================================

export interface RuleAction {
  id: string;
  actionType: ActionType;
  handlers: ActionHandler[];
  priority: number;
  asyncExecution: boolean;
  rollbackOnFailure: boolean;
}

export enum ActionType {
  APPROVE = 'APPROVE',
  REJECT = 'REJECT',
  REQUIRE_APPROVAL = 'REQUIRE_APPROVAL',
  REQUIRE_VERIFICATION = 'REQUIRE_VERIFICATION',
  NOTIFY = 'NOTIFY',
  ESCALATE = 'ESCALATE',
  LOG = 'LOG',
  WEBHOOK = 'WEBHOOK',
  UPDATE_FIELD = 'UPDATE_FIELD',
  FLAG_FOR_REVIEW = 'FLAG_FOR_REVIEW',
  CUSTOM = 'CUSTOM',
}

export interface ActionHandler {
  id: string;
  type: ActionType;
  target: string;
  parameters: Record<string, unknown>;
  retryPolicy?: RetryPolicy;
  timeout: number; // milliseconds
}

export interface RetryPolicy {
  maxRetries: number;
  initialDelayMs: number;
  maxDelayMs: number;
  backoffMultiplier: number;
}

// =============================================================================
// Rule Evaluation Engine
// =============================================================================

export interface RuleEvaluationRequest {
  ruleId: string;
  context: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

export interface RuleEvaluationResult {
  ruleId: string;
  ruleName: string;
  matched: boolean;
  conditionResult: boolean;
  evaluationTime: number; // milliseconds
  actions: ActionExecutionResult[];
  evaluatedAt: Date;
  validUntil?: Date;
}

export interface ActionExecutionResult {
  actionId: string;
  type: ActionType;
  success: boolean;
  result?: Record<string, unknown>;
  error?: string;
  executionTime: number; // milliseconds
}

export interface RuleSetEvaluation {
  rules: BusinessRule[];
  evaluationResults: RuleEvaluationResult[];
  overallResult: OverallEvaluationResult;
  evaluatedAt: Date;
  totalEvaluationTime: number;
}

export interface OverallEvaluationResult {
  approved: boolean;
  blocked: boolean;
  requiresApproval: boolean;
  requiresVerification: boolean;
  riskLevel: RiskLevel;
  matchedRules: string[];
  actions: ActionExecutionResult[];
}

// =============================================================================
// Rule Configuration & Management
// =============================================================================

export interface RuleConfiguration {
  id: string;
  name: string;
  description?: string;
  rules: BusinessRule[];
  enabled: boolean;
  appliesTo: RuleScope[];
  evaluationOrder: 'PRIORITY' | 'SEQUENCE' | 'PARALLEL';
  createdAt: Date;
  updatedAt: Date;
}

export interface RuleScope {
  type: ScopeType;
  value: string;
  excluded?: string[];
}

export enum ScopeType {
  OPERATION_TYPE = 'OPERATION_TYPE',
  CUSTOMER_SEGMENT = 'CUSTOMER_SEGMENT',
  TRANSACTION_TYPE = 'TRANSACTION_TYPE',
  PROVIDER = 'PROVIDER',
  CURRENCY = 'CURRENCY',
  REGION = 'REGION',
  CHANNEL = 'CHANNEL',
  TIME_PERIOD = 'TIME_PERIOD',
  GLOBAL = 'GLOBAL',
}

export interface RuleTemplateCreate {
  name: string;
  description?: string;
  ruleType: RuleType;
  template: Record<string, unknown>;
  variables: TemplateVariable[];
}

export interface TemplateVariable {
  name: string;
  type: ValueType;
  defaultValue?: unknown;
  description?: string;
}

// =============================================================================
// Rule Analytics & Reporting
// =============================================================================

export interface RuleExecutionLog {
  id: string;
  ruleId: string;
  ruleName: string;
  evaluationRequest: RuleEvaluationRequest;
  evaluationResult: RuleEvaluationResult;
  contextSnapshot: Record<string, unknown>;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

export interface RuleAnalytics {
  ruleId: string;
  ruleName: string;
  totalExecutions: number;
  matchCount: number;
  matchPercentage: number;
  blockCount: number;
  approvalRequestCount: number;
  avgEvaluationTime: number;
  errorCount: number;
  lastExecuted: Date;
  performanceMetrics: RulePerformanceMetrics;
}

export interface RulePerformanceMetrics {
  minExecutionTime: number;
  maxExecutionTime: number;
  avgExecutionTime: number;
  p95ExecutionTime: number;
  p99ExecutionTime: number;
}

// =============================================================================
// Rule Events
// =============================================================================

export enum RuleEventType {
  RULE_CREATED = 'RULE_CREATED',
  RULE_UPDATED = 'RULE_UPDATED',
  RULE_DELETED = 'RULE_DELETED',
  RULE_ENABLED = 'RULE_ENABLED',
  RULE_DISABLED = 'RULE_DISABLED',
  RULE_EVALUATED = 'RULE_EVALUATED',
  RULE_MATCHED = 'RULE_MATCHED',
  RULE_EVALUATION_FAILED = 'RULE_EVALUATION_FAILED',
  ACTION_EXECUTED = 'ACTION_EXECUTED',
  ACTION_FAILED = 'ACTION_FAILED',
}

export interface RuleEvent {
  id: string;
  eventType: RuleEventType;
  ruleId: string;
  ruleName: string;
  timestamp: Date;
  details?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

// =============================================================================
// Helper Functions
// =============================================================================

export function evaluateCondition(clause: RuleClause, value: unknown): boolean {
  switch (clause.operator) {
    case ComparisonOperator.EQUALS:
      return value === clause.value;
    case ComparisonOperator.NOT_EQUALS:
      return value !== clause.value;
    case ComparisonOperator.GREATER_THAN:
      return (value as any) > (clause.value as any);
    case ComparisonOperator.LESS_THAN:
      return (value as any) < (clause.value as any);
    case ComparisonOperator.GREATER_OR_EQUAL:
      return (value as any) >= (clause.value as any);
    case ComparisonOperator.LESS_OR_EQUAL:
      return (value as any) <= (clause.value as any);
    case ComparisonOperator.IN:
      return Array.isArray(clause.value) && clause.value.includes(value);
    case ComparisonOperator.CONTAINS:
      return typeof value === 'string' && value.includes(String(clause.value));
    default:
      return false;
  }
}

export function combineConditions(results: boolean[], operator: LogicalOperator): boolean {
  switch (operator) {
    case LogicalOperator.AND:
      return results.every((r) => r);
    case LogicalOperator.OR:
      return results.some((r) => r);
    case LogicalOperator.XOR:
      return results.filter((r) => r).length === 1;
    case LogicalOperator.NOT:
      return !results[0];
    default:
      return false;
  }
}

export function getThresholdAction(riskScore: number, thresholds: Threshold[]): ThresholdAction {
  const sorted = [...thresholds].sort((a, b) => Number(b.value) - Number(a.value));

  for (const threshold of sorted) {
    if (riskScore >= Number(threshold.value)) {
      return threshold.action;
    }
  }

  return ThresholdAction.ALLOW;
}

export function calculateRiskScore(factors: RiskFactorEvaluation[]): number {
  return Math.min(100, factors.reduce((sum, f) => sum + f.contribution, 0));
}

export function isRuleApplicable(rule: BusinessRule, context: Record<string, unknown>): boolean {
  return rule.enabled && (rule.condition.evaluationContext === undefined || evaluateCondition(rule.condition.clauses[0], context));
}
