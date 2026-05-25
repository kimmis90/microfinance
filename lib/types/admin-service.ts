/**
 * Stage 9: Internal Admin Service Layer
 * Transaction review service, fraud review scaffold, manual override contracts, admin audit logging
 * NO unauthorized execution - all operations require explicit approval
 */

// =============================================================================
// Transaction Review Service
// =============================================================================

export interface TransactionReviewService {
  createReview(request: TransactionReviewRequest): Promise<TransactionReview>;
  getReview(reviewId: string): Promise<TransactionReview>;
  updateReview(reviewId: string, update: TransactionReviewUpdate): Promise<TransactionReview>;
  completeReview(reviewId: string, decision: ReviewDecision): Promise<TransactionReview>;
  listPendingReviews(filters: ReviewFilters): Promise<TransactionReview[]>;
}

export interface TransactionReviewRequest {
  transactionId: string;
  executionId: string;
  customerId: string;
  reason: ReviewReason;
  priority: ReviewPriority;
  requestedBy: string;
  metadata?: Record<string, unknown>;
}

export enum ReviewReason {
  AMOUNT_VERIFICATION = 'AMOUNT_VERIFICATION',
  CUSTOMER_VERIFICATION = 'CUSTOMER_VERIFICATION',
  DESTINATION_VERIFICATION = 'DESTINATION_VERIFICATION',
  FRAUD_INVESTIGATION = 'FRAUD_INVESTIGATION',
  COMPLIANCE_CHECK = 'COMPLIANCE_CHECK',
  POLICY_VIOLATION = 'POLICY_VIOLATION',
  CUSTOMER_REQUEST = 'CUSTOMER_REQUEST',
  SYSTEM_FLAG = 'SYSTEM_FLAG',
  ESCALATION = 'ESCALATION',
}

export enum ReviewPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export interface TransactionReview {
  id: string;
  transactionId: string;
  executionId: string;
  customerId: string;
  status: ReviewStatus;
  reason: ReviewReason;
  priority: ReviewPriority;
  evidence: ReviewEvidence[];
  findings: ReviewFinding[];
  assignedTo?: string;
  assignedAt?: Date;
  startedAt?: Date;
  completedAt?: Date;
  decision?: ReviewDecision;
  notes?: string;
  requestedBy: string;
  requestedAt: Date;
  approverComments?: ApproverComment[];
  metadata?: Record<string, unknown>;
}

export enum ReviewStatus {
  PENDING = 'PENDING',
  ASSIGNED = 'ASSIGNED',
  IN_PROGRESS = 'IN_PROGRESS',
  AWAITING_APPROVAL = 'AWAITING_APPROVAL',
  COMPLETED = 'COMPLETED',
  ESCALATED = 'ESCALATED',
  CLOSED = 'CLOSED',
}

export interface ReviewEvidence {
  id: string;
  type: EvidenceType;
  data: Record<string, unknown>;
  source: string;
  timestamp: Date;
  verified: boolean;
}

export enum EvidenceType {
  TRANSACTION_DATA = 'TRANSACTION_DATA',
  CUSTOMER_INFO = 'CUSTOMER_INFO',
  DEVICE_INFO = 'DEVICE_INFO',
  LOCATION_DATA = 'LOCATION_DATA',
  AUDIT_LOG = 'AUDIT_LOG',
  COMMUNICATION = 'COMMUNICATION',
  EXTERNAL_DATA = 'EXTERNAL_DATA',
  DOCUMENT = 'DOCUMENT',
}

export interface ReviewFinding {
  id: string;
  category: FindingCategory;
  description: string;
  severity: FindingSeverity;
  supported: boolean;
}

export enum FindingCategory {
  LEGITIMATE = 'LEGITIMATE',
  SUSPICIOUS = 'SUSPICIOUS',
  FRAUDULENT = 'FRAUDULENT',
  UNCLEAR = 'UNCLEAR',
}

export enum FindingSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export interface ReviewDecision {
  decision: 'APPROVED' | 'REJECTED' | 'ESCALATE' | 'INCONCLUSIVE';
  reason: string;
  conditions?: string[];
  decidedBy: string;
  decidedAt: Date;
}

export interface ApproverComment {
  id: string;
  author: string;
  authorRole: string;
  comment: string;
  timestamp: Date;
}

export interface TransactionReviewUpdate {
  status?: ReviewStatus;
  assignedTo?: string;
  notes?: string;
  findings?: ReviewFinding[];
  evidence?: ReviewEvidence[];
}

export interface ReviewFilters {
  status?: ReviewStatus[];
  priority?: ReviewPriority[];
  reason?: ReviewReason[];
  assignedTo?: string;
  createdAfter?: Date;
  createdBefore?: Date;
  limit?: number;
  offset?: number;
}

// =============================================================================
// Fraud Review Service
// =============================================================================

export interface FraudReviewService {
  createFraudReview(request: FraudReviewRequest): Promise<FraudReview>;
  getFraudReview(reviewId: string): Promise<FraudReview>;
  investigateFraud(reviewId: string, investigation: FraudInvestigation): Promise<FraudReview>;
  confirmFraud(reviewId: string, confirmation: FraudConfirmation): Promise<FraudReview>;
  resolveReview(reviewId: string, resolution: ReviewResolution): Promise<FraudReview>;
}

export interface FraudReviewRequest {
  transactionId: string;
  customerId: string;
  suspiciousIndicators: string[];
  severity: SuspicionSeverity;
  reportedBy: string;
  metadata?: Record<string, unknown>;
}

export enum SuspicionSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export interface FraudReview {
  id: string;
  transactionId: string;
  customerId: string;
  status: FraudReviewStatus;
  severity: SuspicionSeverity;
  indicators: FraudIndicator[];
  investigation?: FraudInvestigation;
  confirmation?: FraudConfirmation;
  resolution?: ReviewResolution;
  relatedCases: string[];
  reportedBy: string;
  reportedAt: Date;
  investigatedBy?: string;
  investigatedAt?: Date;
  metadata?: Record<string, unknown>;
}

export enum FraudReviewStatus {
  REPORTED = 'REPORTED',
  INVESTIGATING = 'INVESTIGATING',
  CONFIRMED = 'CONFIRMED',
  DISPUTED = 'DISPUTED',
  FALSE_POSITIVE = 'FALSE_POSITIVE',
  RESOLVED = 'RESOLVED',
  APPEALED = 'APPEALED',
}

export interface FraudIndicator {
  id: string;
  type: FraudIndicatorType;
  description: string;
  confidence: number; // 0-100
  evidence: Record<string, unknown>;
}

export enum FraudIndicatorType {
  UNUSUAL_AMOUNT = 'UNUSUAL_AMOUNT',
  UNUSUAL_FREQUENCY = 'UNUSUAL_FREQUENCY',
  UNUSUAL_LOCATION = 'UNUSUAL_LOCATION',
  UNUSUAL_DEVICE = 'UNUSUAL_DEVICE',
  ACCOUNT_TAKEOVER_SIGN = 'ACCOUNT_TAKEOVER_SIGN',
  COMPROMISED_CREDENTIAL = 'COMPROMISED_CREDENTIAL',
  KNOWN_FRAUD_PATTERN = 'KNOWN_FRAUD_PATTERN',
  THIRD_PARTY_REPORT = 'THIRD_PARTY_REPORT',
}

export interface FraudInvestigation {
  id: string;
  reviewId: string;
  investigatorId: string;
  startedAt: Date;
  completedAt?: Date;
  findings: string[];
  evidence: Record<string, unknown>;
  interviews?: InterviewRecord[];
  conclusion: InvestigationConclusion;
}

export interface InterviewRecord {
  id: string;
  interviewee: string;
  interviewDate: Date;
  notes: string;
  outcome: 'CONFIRMED' | 'REFUTED' | 'INCONCLUSIVE';
}

export enum InvestigationConclusion {
  FRAUD_CONFIRMED = 'FRAUD_CONFIRMED',
  FRAUD_LIKELY = 'FRAUD_LIKELY',
  INCONCLUSIVE = 'INCONCLUSIVE',
  LEGITIMATE = 'LEGITIMATE',
  UNABLE_TO_DETERMINE = 'UNABLE_TO_DETERMINE',
}

export interface FraudConfirmation {
  confirmedBy: string;
  confirmedAt: Date;
  conclusionType: FraudConclusionType;
  evidence: Record<string, unknown>;
  recommendations: string[];
}

export enum FraudConclusionType {
  CONFIRMED_FRAUD = 'CONFIRMED_FRAUD',
  SUSPECTED_FRAUD = 'SUSPECTED_FRAUD',
  POTENTIAL_FRAUD = 'POTENTIAL_FRAUD',
  FALSE_POSITIVE = 'FALSE_POSITIVE',
  CUSTOMER_DISPUTE = 'CUSTOMER_DISPUTE',
}

export interface ReviewResolution {
  resolution: ResolutionType;
  resolvedBy: string;
  resolvedAt: Date;
  details: Record<string, unknown>;
  followUpActions?: FollowUpAction[];
}

export enum ResolutionType {
  TRANSACTION_REVERSED = 'TRANSACTION_REVERSED',
  CUSTOMER_REFUNDED = 'CUSTOMER_REFUNDED',
  ACCOUNT_SUSPENDED = 'ACCOUNT_SUSPENDED',
  ACCOUNT_CLOSED = 'ACCOUNT_CLOSED',
  REFERRED_TO_AUTHORITIES = 'REFERRED_TO_AUTHORITIES',
  CHARGEBACK_FILED = 'CHARGEBACK_FILED',
  DISPUTE_SETTLED = 'DISPUTE_SETTLED',
  NO_ACTION_TAKEN = 'NO_ACTION_TAKEN',
}

export interface FollowUpAction {
  id: string;
  description: string;
  dueDate: Date;
  assignedTo: string;
  status: 'PENDING' | 'COMPLETED';
}

// =============================================================================
// Manual Override Contracts
// =============================================================================

export interface ManualOverrideRequest {
  id: string;
  overrideType: OverrideType;
  targetId: string; // executionId, transactionId, etc.
  reason: string;
  requestedBy: string;
  approvalRequired: boolean;
  priority: OverridePriority;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

export enum OverrideType {
  EXECUTION_BYPASS = 'EXECUTION_BYPASS',
  APPROVAL_BYPASS = 'APPROVAL_BYPASS',
  FRAUD_FLAG_OVERRIDE = 'FRAUD_FLAG_OVERRIDE',
  COMPLIANCE_OVERRIDE = 'COMPLIANCE_OVERRIDE',
  LIMIT_OVERRIDE = 'LIMIT_OVERRIDE',
  RATE_LIMIT_BYPASS = 'RATE_LIMIT_BYPASS',
  POLICY_EXCEPTION = 'POLICY_EXCEPTION',
  EMERGENCY_ACCESS = 'EMERGENCY_ACCESS',
}

export enum OverridePriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export interface ManualOverride {
  id: string;
  overrideRequestId: string;
  status: OverrideStatus;
  approvedBy?: string;
  approvedAt?: Date;
  executedBy?: string;
  executedAt?: Date;
  rejectionReason?: string;
  auditTrail: OverrideAuditEntry[];
}

export enum OverrideStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  EXECUTED = 'EXECUTED',
  REVERTED = 'REVERTED',
  EXPIRED = 'EXPIRED',
}

export interface OverrideAuditEntry {
  id: string;
  action: string;
  actor: string;
  timestamp: Date;
  details?: Record<string, unknown>;
  ipAddress?: string;
}

// =============================================================================
// Admin Service Events & Logging
// =============================================================================

export enum AdminServiceEventType {
  REVIEW_CREATED = 'REVIEW_CREATED',
  REVIEW_ASSIGNED = 'REVIEW_ASSIGNED',
  REVIEW_UPDATED = 'REVIEW_UPDATED',
  REVIEW_COMPLETED = 'REVIEW_COMPLETED',
  FRAUD_REVIEW_CREATED = 'FRAUD_REVIEW_CREATED',
  FRAUD_INVESTIGATION_STARTED = 'FRAUD_INVESTIGATION_STARTED',
  FRAUD_CONFIRMED = 'FRAUD_CONFIRMED',
  FRAUD_DISPUTED = 'FRAUD_DISPUTED',
  OVERRIDE_REQUESTED = 'OVERRIDE_REQUESTED',
  OVERRIDE_APPROVED = 'OVERRIDE_APPROVED',
  OVERRIDE_REJECTED = 'OVERRIDE_REJECTED',
  OVERRIDE_EXECUTED = 'OVERRIDE_EXECUTED',
  ADMIN_ACTION_LOGGED = 'ADMIN_ACTION_LOGGED',
}

export interface AdminServiceEvent {
  id: string;
  eventType: AdminServiceEventType;
  resourceId: string;
  actor: string;
  timestamp: Date;
  details: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

// =============================================================================
// Admin Audit Logging
// =============================================================================

export interface AdminAuditLog {
  id: string;
  adminId: string;
  action: AdminAction;
  resourceType: string;
  resourceId: string;
  timestamp: Date;
  changes: AuditChange[];
  ipAddress: string;
  userAgent: string;
  sessionId: string;
  approvalRequired: boolean;
  approvedBy?: string;
  approvedAt?: Date;
  metadata?: Record<string, unknown>;
}

export enum AdminAction {
  CREATE_REVIEW = 'CREATE_REVIEW',
  UPDATE_REVIEW = 'UPDATE_REVIEW',
  COMPLETE_REVIEW = 'COMPLETE_REVIEW',
  APPROVE_OVERRIDE = 'APPROVE_OVERRIDE',
  REJECT_OVERRIDE = 'REJECT_OVERRIDE',
  EXECUTE_OVERRIDE = 'EXECUTE_OVERRIDE',
  INVESTIGATE_FRAUD = 'INVESTIGATE_FRAUD',
  CONFIRM_FRAUD = 'CONFIRM_FRAUD',
  RESOLVE_CASE = 'RESOLVE_CASE',
  MODIFY_CONTROLS = 'MODIFY_CONTROLS',
}

export interface AuditChange {
  field: string;
  beforeValue: unknown;
  afterValue: unknown;
}

// =============================================================================
// Helper Functions
// =============================================================================

export function requiresManualReview(reason: ReviewReason): boolean {
  const automaticReasons = [
    ReviewReason.AMOUNT_VERIFICATION,
    ReviewReason.DESTINATION_VERIFICATION,
  ];
  return !automaticReasons.includes(reason);
}

export function isFraudConfirmed(review: FraudReview): boolean {
  return (
    review.status === FraudReviewStatus.CONFIRMED &&
    review.confirmation?.conclusionType === FraudConclusionType.CONFIRMED_FRAUD
  );
}

export function canApproveOverride(override: ManualOverride, approverRole: string): boolean {
  return override.status === OverrideStatus.PENDING && approverRole === 'ADMIN';
}

export function requiresEscalation(review: TransactionReview): boolean {
  return review.priority === ReviewPriority.CRITICAL && review.status === ReviewStatus.ASSIGNED;
}
