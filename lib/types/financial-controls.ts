/**
 * Stage 9: Financial Control Layer
 * Execution approval, manual review workflows, high-risk transaction flagging, compliance checkpoints
 * NO execution without proper controls - approval-first architecture
 */

// =============================================================================
// Execution Approval Structure
// =============================================================================

export interface ExecutionApprovalRequest {
  id: string;
  executionId: string;
  transactionId: string;
  customerId: string;
  operationType: string;
  amount: bigint;
  currency: string;
  riskLevel: RiskLevel;
  requiredApprovers: Approver[];
  reason: ApprovalReason;
  priority: ApprovalPriority;
  deadline?: Date;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  createdBy: string;
}

export enum ApprovalReason {
  HIGH_AMOUNT = 'HIGH_AMOUNT',
  HIGH_RISK_CUSTOMER = 'HIGH_RISK_CUSTOMER',
  FRAUD_FLAG = 'FRAUD_FLAG',
  COMPLIANCE_ISSUE = 'COMPLIANCE_ISSUE',
  POLICY_VIOLATION = 'POLICY_VIOLATION',
  VELOCITY_EXCEEDED = 'VELOCITY_EXCEEDED',
  DUPLICATE_DETECTED = 'DUPLICATE_DETECTED',
  MANUAL_OVERRIDE_REQUIRED = 'MANUAL_OVERRIDE_REQUIRED',
  REGULATORY_REQUIREMENT = 'REGULATORY_REQUIREMENT',
  SYSTEM_HOLD = 'SYSTEM_HOLD',
}

export enum ApprovalPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export enum RiskLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export interface Approver {
  id: string;
  name: string;
  email: string;
  role: string;
  approvalLevel: ApprovalLevel;
  department: string;
  status: ApproverStatus;
}

export enum ApprovalLevel {
  LEVEL_1 = 'LEVEL_1', // Standard transactions
  LEVEL_2 = 'LEVEL_2', // High-value transactions
  LEVEL_3 = 'LEVEL_3', // High-risk transactions
  EXECUTIVE = 'EXECUTIVE', // Critical transactions
}

export enum ApproverStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  ESCALATED = 'ESCALATED',
  TIMEOUT = 'TIMEOUT',
}

export interface ApprovalDecision {
  id: string;
  approvalRequestId: string;
  approverId: string;
  approverName: string;
  decision: 'APPROVED' | 'REJECTED' | 'CONDITIONAL';
  reason?: string;
  conditions?: ApprovalCondition[];
  twoFactorVerified: boolean;
  timestamp: Date;
  ipAddress: string;
  metadata?: Record<string, unknown>;
}

export interface ApprovalCondition {
  id: string;
  type: string;
  description: string;
  requirement: string;
  mustBeFulfilledBefore?: Date;
}

export interface ExecutionApprovalResult {
  approvalRequestId: string;
  executionId: string;
  approved: boolean;
  approvalChainComplete: boolean;
  decisions: ApprovalDecision[];
  requiresManualReview: boolean;
  recommendedAction: ApprovalAction;
  timestamp: Date;
}

export enum ApprovalAction {
  EXECUTE = 'EXECUTE',
  HOLD = 'HOLD',
  REJECT = 'REJECT',
  ESCALATE = 'ESCALATE',
  REQUIRE_VERIFICATION = 'REQUIRE_VERIFICATION',
}

// =============================================================================
// Manual Review Workflow
// =============================================================================

export interface ManualReviewCase {
  id: string;
  caseType: ManualReviewType;
  status: ManualReviewStatus;
  priority: ReviewPriority;
  transactionId: string;
  executionId?: string;
  customerId: string;
  amount?: bigint;
  reason: string;
  details: ReviewDetails;
  assignedTo?: string;
  assignedAt?: Date;
  reviewedAt?: Date;
  decision?: ReviewDecision;
  reviewNotes?: string;
  escalatedTo?: string;
  escalationReason?: string;
  timeline: ReviewTimeline[];
  createdAt: Date;
  dueDate: Date;
}

export enum ManualReviewType {
  FRAUD_REVIEW = 'FRAUD_REVIEW',
  COMPLIANCE_REVIEW = 'COMPLIANCE_REVIEW',
  POLICY_VIOLATION = 'POLICY_VIOLATION',
  HIGH_VALUE_VERIFICATION = 'HIGH_VALUE_VERIFICATION',
  IDENTITY_VERIFICATION = 'IDENTITY_VERIFICATION',
  SANCTION_CHECK = 'SANCTION_CHECK',
  KYC_REVIEW = 'KYC_REVIEW',
  OPERATION_REVIEW = 'OPERATION_REVIEW',
}

export enum ManualReviewStatus {
  PENDING = 'PENDING',
  ASSIGNED = 'ASSIGNED',
  IN_PROGRESS = 'IN_PROGRESS',
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  COMPLETED = 'COMPLETED',
  ESCALATED = 'ESCALATED',
  CLOSED = 'CLOSED',
}

export enum ReviewPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export interface ReviewDetails {
  fraudIndicators?: string[];
  complianceIssues?: string[];
  policyViolations?: string[];
  supportingDocuments?: Document[];
  customerHistory?: CustomerHistory;
  similarCases?: string[];
  metadata?: Record<string, unknown>;
}

export interface Document {
  id: string;
  type: string;
  url: string;
  uploadedAt: Date;
  metadata?: Record<string, unknown>;
}

export interface CustomerHistory {
  customerId: string;
  previousCases: number;
  previousFrauds: number;
  totalTransactions: number;
  averageTransactionAmount: bigint;
  riskLevel: string;
}

export interface ReviewTimeline {
  timestamp: Date;
  action: string;
  actor: string;
  notes?: string;
}

export interface ReviewDecision {
  decision: 'APPROVED' | 'REJECTED' | 'CONDITIONAL_APPROVAL';
  reason: string;
  conditions?: ApprovalCondition[];
  decidedBy: string;
  decidedAt: Date;
  signatures?: ReviewSignature[];
}

export interface ReviewSignature {
  id: string;
  signedBy: string;
  signedAt: Date;
  role: string;
}

// =============================================================================
// High-Risk Transaction Flagging
// =============================================================================

export interface HighRiskTransactionFlag {
  id: string;
  transactionId: string;
  executionId?: string;
  customerId: string;
  riskScore: number; // 0-100
  riskLevel: RiskLevel;
  riskFactors: RiskFactor[];
  requiresApproval: boolean;
  requiresManualReview: boolean;
  reviewRequired: boolean;
  flaggedAt: Date;
  flaggedBy: string;
  expiresAt: Date;
  status: FlagStatus;
  actions: FlagAction[];
  metadata?: Record<string, unknown>;
}

export interface RiskFactor {
  id: string;
  name: string;
  description: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  score: number;
  evidence?: Record<string, unknown>;
}

export enum FlagStatus {
  ACTIVE = 'ACTIVE',
  UNDER_REVIEW = 'UNDER_REVIEW',
  RESOLVED = 'RESOLVED',
  FALSE_POSITIVE = 'FALSE_POSITIVE',
  EXPIRED = 'EXPIRED',
}

export interface FlagAction {
  id: string;
  type: FlagActionType;
  timestamp: Date;
  actor: string;
  result?: string;
}

export enum FlagActionType {
  CREATED = 'CREATED',
  REVIEWED = 'REVIEWED',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  ESCALATED = 'ESCALATED',
  RESOLVED = 'RESOLVED',
  CANCELLED = 'CANCELLED',
}

// =============================================================================
// Internal Compliance Checkpoint
// =============================================================================

export interface ComplianceCheckpoint {
  id: string;
  checkpointType: ComplianceCheckpointType;
  checkpointName: string;
  enabled: boolean;
  priority: number;
  condition: CheckpointCondition;
  actions: CheckpointAction[];
  metadata?: Record<string, unknown>;
}

export enum ComplianceCheckpointType {
  KYC_VERIFICATION = 'KYC_VERIFICATION',
  AML_SCREENING = 'AML_SCREENING',
  SANCTIONS_CHECK = 'SANCTIONS_CHECK',
  FRAUD_CHECK = 'FRAUD_CHECK',
  POLICY_CHECK = 'POLICY_CHECK',
  AMOUNT_LIMIT_CHECK = 'AMOUNT_LIMIT_CHECK',
  VELOCITY_CHECK = 'VELOCITY_CHECK',
  GEOGRAPHICAL_CHECK = 'GEOGRAPHICAL_CHECK',
  IDENTITY_VERIFICATION = 'IDENTITY_VERIFICATION',
  SOURCE_OF_FUNDS = 'SOURCE_OF_FUNDS',
}

export interface CheckpointCondition {
  type: string;
  rule: string;
  parameters: Record<string, unknown>;
}

export interface CheckpointAction {
  actionType: CheckpointActionType;
  target?: string;
  parameters?: Record<string, unknown>;
}

export enum CheckpointActionType {
  ALLOW = 'ALLOW',
  BLOCK = 'BLOCK',
  REQUIRE_APPROVAL = 'REQUIRE_APPROVAL',
  REQUIRE_VERIFICATION = 'REQUIRE_VERIFICATION',
  FLAG_FOR_REVIEW = 'FLAG_FOR_REVIEW',
  ESCALATE = 'ESCALATE',
  NOTIFY = 'NOTIFY',
}

export interface ComplianceCheckpointEvaluation {
  checkpointId: string;
  checkpointName: string;
  passed: boolean;
  result: CheckpointEvaluationResult;
  evaluatedAt: Date;
  requiredAction: CheckpointActionType;
}

export interface CheckpointEvaluationResult {
  checkName: string;
  status: 'PASSED' | 'FAILED' | 'WARNING' | 'PENDING';
  details?: Record<string, unknown>;
  evidence?: Record<string, unknown>;
  recommendation?: string;
}

// =============================================================================
// Financial Control Event
// =============================================================================

export enum FinancialControlEventType {
  APPROVAL_REQUESTED = 'APPROVAL_REQUESTED',
  APPROVAL_GRANTED = 'APPROVAL_GRANTED',
  APPROVAL_DENIED = 'APPROVAL_DENIED',
  APPROVAL_ESCALATED = 'APPROVAL_ESCALATED',
  APPROVAL_TIMEOUT = 'APPROVAL_TIMEOUT',
  MANUAL_REVIEW_CREATED = 'MANUAL_REVIEW_CREATED',
  MANUAL_REVIEW_ASSIGNED = 'MANUAL_REVIEW_ASSIGNED',
  MANUAL_REVIEW_COMPLETED = 'MANUAL_REVIEW_COMPLETED',
  RISK_FLAG_CREATED = 'RISK_FLAG_CREATED',
  RISK_FLAG_RESOLVED = 'RISK_FLAG_RESOLVED',
  COMPLIANCE_CHECK_PASSED = 'COMPLIANCE_CHECK_PASSED',
  COMPLIANCE_CHECK_FAILED = 'COMPLIANCE_CHECK_FAILED',
  EXECUTION_BLOCKED = 'EXECUTION_BLOCKED',
}

export interface FinancialControlEvent {
  id: string;
  eventType: FinancialControlEventType;
  executionId: string;
  transactionId: string;
  customerId: string;
  riskLevel: RiskLevel;
  details: Record<string, unknown>;
  timestamp: Date;
  actor?: string;
  metadata?: Record<string, unknown>;
}

// =============================================================================
// Control Report & Dashboard
// =============================================================================

export interface FinancialControlReport {
  id: string;
  reportDate: Date;
  period: {
    from: Date;
    to: Date;
  };
  summary: ControlReportSummary;
  approvalsMetrics: ApprovalsMetrics;
  manualReviewsMetrics: ManualReviewsMetrics;
  riskyTransactions: number;
  complianceChecksFailed: number;
  escalations: EscalationMetrics;
  generatedAt: Date;
  generatedBy?: string;
}

export interface ControlReportSummary {
  totalTransactions: number;
  approvalRequired: number;
  approvalApproved: number;
  approvalDenied: number;
  approvalPending: number;
  manualReviewsOpen: number;
  manualReviewsCompleted: number;
  riskFlags: number;
}

export interface ApprovalsMetrics {
  totalRequests: number;
  approved: number;
  rejected: number;
  pending: number;
  avgApprovalTime: number; // hours
  escalations: number;
}

export interface ManualReviewsMetrics {
  totalCases: number;
  open: number;
  completed: number;
  avgReviewTime: number; // hours
  approvedDecisions: number;
  rejectedDecisions: number;
}

export interface EscalationMetrics {
  totalEscalations: number;
  byLevel: Record<string, number>;
  avgEscalationTime: number; // hours
}

// =============================================================================
// Helper Functions
// =============================================================================

export function requiresApproval(transactionAmount: bigint, approvalThreshold: bigint): boolean {
  return transactionAmount > approvalThreshold;
}

export function getRiskLevel(riskScore: number): RiskLevel {
  if (riskScore >= 80) return RiskLevel.CRITICAL;
  if (riskScore >= 60) return RiskLevel.HIGH;
  if (riskScore >= 40) return RiskLevel.MEDIUM;
  return RiskLevel.LOW;
}

export function getRequiredApprovalLevel(riskLevel: RiskLevel, transactionAmount: bigint): ApprovalLevel {
  if (riskLevel === RiskLevel.CRITICAL) return ApprovalLevel.EXECUTIVE;
  if (riskLevel === RiskLevel.HIGH) return ApprovalLevel.LEVEL_3;
  if (transactionAmount > 10000000n) return ApprovalLevel.LEVEL_2;
  return ApprovalLevel.LEVEL_1;
}

export function isApprovalComplete(decisions: ApprovalDecision[]): boolean {
  return decisions.length > 0 && decisions.some((d) => d.decision === 'APPROVED');
}

export function canExecuteTransaction(flag: HighRiskTransactionFlag): boolean {
  return flag.status === FlagStatus.RESOLVED || flag.status === FlagStatus.FALSE_POSITIVE;
}

export function isReviewDue(reviewCase: ManualReviewCase): boolean {
  return reviewCase.dueDate < new Date() && reviewCase.status !== ManualReviewStatus.COMPLETED;
}
