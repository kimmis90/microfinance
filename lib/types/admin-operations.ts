/**
 * Stage 8: Admin Operations Foundation
 * Admin audit logging, privileged action tracking, internal moderation events
 * NO production authorization changes - audit and event structures only
 */

// =============================================================================
// Admin Audit Logging
// =============================================================================

export enum AdminActionType {
  USER_CREATE = 'USER_CREATE',
  USER_UPDATE = 'USER_UPDATE',
  USER_DELETE = 'USER_DELETE',
  USER_SUSPEND = 'USER_SUSPEND',
  USER_UNSUSPEND = 'USER_UNSUSPEND',
  USER_RESET_PASSWORD = 'USER_RESET_PASSWORD',
  USER_CHANGE_ROLE = 'USER_CHANGE_ROLE',

  CUSTOMER_CREATE = 'CUSTOMER_CREATE',
  CUSTOMER_UPDATE = 'CUSTOMER_UPDATE',
  CUSTOMER_SUSPEND = 'CUSTOMER_SUSPEND',
  CUSTOMER_UNSUSPEND = 'CUSTOMER_UNSUSPEND',
  CUSTOMER_VERIFY_IDENTITY = 'CUSTOMER_VERIFY_IDENTITY',
  CUSTOMER_APPROVE_KYC = 'CUSTOMER_APPROVE_KYC',
  CUSTOMER_REJECT_KYC = 'CUSTOMER_REJECT_KYC',

  TRANSACTION_CANCEL = 'TRANSACTION_CANCEL',
  TRANSACTION_REVERSE = 'TRANSACTION_REVERSE',
  TRANSACTION_SUSPEND = 'TRANSACTION_SUSPEND',
  TRANSACTION_UNSUSPEND = 'TRANSACTION_UNSUSPEND',
  TRANSACTION_FORCE_COMPLETE = 'TRANSACTION_FORCE_COMPLETE',

  WALLET_UNLOCK = 'WALLET_UNLOCK',
  WALLET_LOCK = 'WALLET_LOCK',
  WALLET_RESET_BALANCE = 'WALLET_RESET_BALANCE',
  WALLET_MANUAL_DEPOSIT = 'WALLET_MANUAL_DEPOSIT',
  WALLET_MANUAL_WITHDRAWAL = 'WALLET_MANUAL_WITHDRAWAL',

  RATE_LIMIT_OVERRIDE = 'RATE_LIMIT_OVERRIDE',
  RATE_LIMIT_CONFIG_CHANGE = 'RATE_LIMIT_CONFIG_CHANGE',

  SECURITY_POLICY_CHANGE = 'SECURITY_POLICY_CHANGE',
  SECURITY_CONFIG_CHANGE = 'SECURITY_CONFIG_CHANGE',
  ENCRYPTION_KEY_ROTATION = 'ENCRYPTION_KEY_ROTATION',

  SYSTEM_SHUTDOWN = 'SYSTEM_SHUTDOWN',
  SYSTEM_MAINTENANCE = 'SYSTEM_MAINTENANCE',
  SYSTEM_CONFIG_CHANGE = 'SYSTEM_CONFIG_CHANGE',

  AUDIT_LOG_EXPORT = 'AUDIT_LOG_EXPORT',
  REPORT_GENERATE = 'REPORT_GENERATE',

  MODERATION_ACTION = 'MODERATION_ACTION',
  FRAUD_CASE_RESOLUTION = 'FRAUD_CASE_RESOLUTION',
  COMPLIANCE_REVIEW = 'COMPLIANCE_REVIEW',

  OVERRIDE_AUTHORIZATION = 'OVERRIDE_AUTHORIZATION',
  ESCALATE_ISSUE = 'ESCALATE_ISSUE',
}

export interface AdminAuditLog {
  id: string;
  adminId: string;
  action: AdminActionType;
  resourceType: string;
  resourceId: string;
  status: 'SUCCESS' | 'FAILURE' | 'PARTIAL_SUCCESS';
  changes: AdminChange[];
  reason?: string;
  approvalRequired: boolean;
  approvedBy?: string;
  approvedAt?: Date;
  rejectedBy?: string;
  rejectedAt?: Date;
  denialReason?: string;
  ipAddress: string;
  userAgent: string;
  sessionId: string;
  timestamp: Date;
  traceId: string;
  metadata?: Record<string, unknown>;
}

export interface AdminChange {
  field: string;
  before: unknown;
  after: unknown;
}

// =============================================================================
// Privileged Action Tracking
// =============================================================================

export interface PrivilegedActionConfig {
  actionType: AdminActionType;
  requiresApproval: boolean;
  minApprovalCount?: number;
  requiresTwoFactor: boolean;
  auditingEnabled: boolean;
  notificationRequired: boolean;
  completionDeadline?: number; // milliseconds
  reverseWindow?: number; // milliseconds
  metadata?: Record<string, unknown>;
}

export interface PrivilegedAction {
  id: string;
  actionType: AdminActionType;
  initiatedBy: string;
  resourceType: string;
  resourceId: string;
  status: PrivilegedActionStatus;
  reason?: string;
  approvers: string[];
  approvals: Approval[];
  initiatedAt: Date;
  completedAt?: Date;
  completedBy?: string;
  reversedAt?: Date;
  reversedBy?: string;
  reverseReason?: string;
  metadata?: Record<string, unknown>;
}

export enum PrivilegedActionStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  EXECUTING = 'EXECUTING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REVERSED = 'REVERSED',
}

export interface Approval {
  approverId: string;
  status: 'APPROVED' | 'REJECTED' | 'PENDING';
  approvedAt?: Date;
  rejectionReason?: string;
  twoFactorVerified: boolean;
  ipAddress: string;
}

export interface PrivilegedActionRequest {
  actionType: AdminActionType;
  resourceType: string;
  resourceId: string;
  changes?: Record<string, unknown>;
  reason: string;
  requestedBy: string;
  urgencyLevel?: 'NORMAL' | 'URGENT' | 'CRITICAL';
  metadata?: Record<string, unknown>;
}

export interface PrivilegedActionNotification {
  id: string;
  actionId: string;
  recipientId: string;
  actionType: AdminActionType;
  subject: string;
  message: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  sentAt: Date;
  readAt?: Date;
  metadata?: Record<string, unknown>;
}

// =============================================================================
// Internal Moderation Events
// =============================================================================

export enum ModerationEventType {
  CONTENT_FLAGGED = 'CONTENT_FLAGGED',
  CONTENT_REMOVED = 'CONTENT_REMOVED',
  CONTENT_RESTORED = 'CONTENT_RESTORED',
  USER_WARNING_ISSUED = 'USER_WARNING_ISSUED',
  USER_SUSPENDED = 'USER_SUSPENDED',
  USER_UNSUSPENDED = 'USER_UNSUSPENDED',
  USER_BANNED = 'USER_BANNED',
  USER_UNBANNED = 'USER_UNBANNED',
  APPEAL_FILED = 'APPEAL_FILED',
  APPEAL_APPROVED = 'APPEAL_APPROVED',
  APPEAL_DENIED = 'APPEAL_DENIED',
  CASE_OPENED = 'CASE_OPENED',
  CASE_CLOSED = 'CASE_CLOSED',
  CASE_ESCALATED = 'CASE_ESCALATED',
  MODERATOR_ACTION = 'MODERATOR_ACTION',
}

export interface ModerationEvent {
  id: string;
  eventType: ModerationEventType;
  subjectUserId?: string;
  moderatorId: string;
  resourceType?: string;
  resourceId?: string;
  reason: string;
  severity: ModerationSeverity;
  action: ModerationAction;
  evidence?: Record<string, unknown>;
  relatedCaseIds?: string[];
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

export enum ModerationSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export enum ModerationAction {
  WARNING = 'WARNING',
  TEMPORARY_SUSPENSION = 'TEMPORARY_SUSPENSION',
  PERMANENT_SUSPENSION = 'PERMANENT_SUSPENSION',
  CONTENT_REMOVAL = 'CONTENT_REMOVAL',
  CONTENT_RESTRICTION = 'CONTENT_RESTRICTION',
  ACCOUNT_RESTRICTION = 'ACCOUNT_RESTRICTION',
  MANUAL_REVIEW = 'MANUAL_REVIEW',
  NO_ACTION = 'NO_ACTION',
}

export interface ModerationCase {
  id: string;
  status: ModerationCaseStatus;
  subjectUserId: string;
  reportedAt: Date;
  reportedBy?: string;
  reason: string;
  evidence: ModerationEvidence[];
  assignedTo?: string;
  events: ModerationEvent[];
  decision?: ModerationDecision;
  closedAt?: Date;
  closedBy?: string;
  metadata?: Record<string, unknown>;
}

export enum ModerationCaseStatus {
  OPEN = 'OPEN',
  INVESTIGATING = 'INVESTIGATING',
  DECISION_PENDING = 'DECISION_PENDING',
  RESOLVED = 'RESOLVED',
  APPEAL_PENDING = 'APPEAL_PENDING',
  APPEAL_IN_PROGRESS = 'APPEAL_IN_PROGRESS',
  CLOSED = 'CLOSED',
}

export interface ModerationEvidence {
  id: string;
  type: ModerationEvidenceType;
  description: string;
  content?: string;
  url?: string;
  timestamp: Date;
  collectedBy?: string;
}

export enum ModerationEvidenceType {
  SCREENSHOT = 'SCREENSHOT',
  LOG = 'LOG',
  CHAT_MESSAGE = 'CHAT_MESSAGE',
  TRANSACTION = 'TRANSACTION',
  USER_REPORT = 'USER_REPORT',
  AUTOMATED_DETECTION = 'AUTOMATED_DETECTION',
  OTHER = 'OTHER',
}

export interface ModerationDecision {
  id: string;
  caseId: string;
  decision: ModerationAction;
  reasoning: string;
  decidedBy: string;
  decidedAt: Date;
  appeal?: string;
  sanctions?: Sanction[];
}

export interface Sanction {
  id: string;
  type: SanctionType;
  duration?: number; // milliseconds
  expiresAt?: Date;
  reason: string;
  appliedBy: string;
  appliedAt: Date;
}

export enum SanctionType {
  TEMPORARY_SUSPENSION = 'TEMPORARY_SUSPENSION',
  PERMANENT_SUSPENSION = 'PERMANENT_SUSPENSION',
  TRANSACTION_BLOCK = 'TRANSACTION_BLOCK',
  WITHDRAWAL_RESTRICTION = 'WITHDRAWAL_RESTRICTION',
  FEATURE_RESTRICTION = 'FEATURE_RESTRICTION',
  WARNING = 'WARNING',
}

// =============================================================================
// Financial Override Authorization (Scaffold)
// =============================================================================

export interface FinancialOverrideRequest {
  id: string;
  overrideType: FinancialOverrideType;
  targetId: string; // customerId, transactionId, etc.
  reason: string;
  requestedBy: string;
  requestedAt: Date;
  status: OverrideRequestStatus;
  authorizations: OverrideAuthorization[];
  metadata?: Record<string, unknown>;
}

export enum FinancialOverrideType {
  TRANSACTION_CANCELLATION = 'TRANSACTION_CANCELLATION',
  TRANSACTION_REVERSAL = 'TRANSACTION_REVERSAL',
  MANUAL_WALLET_ADJUSTMENT = 'MANUAL_WALLET_ADJUSTMENT',
  RATE_LIMIT_BYPASS = 'RATE_LIMIT_BYPASS',
  COMPLIANCE_OVERRIDE = 'COMPLIANCE_OVERRIDE',
  FRAUD_BLOCK_OVERRIDE = 'FRAUD_BLOCK_OVERRIDE',
}

export enum OverrideRequestStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  EXECUTED = 'EXECUTED',
  FAILED = 'FAILED',
  ROLLED_BACK = 'ROLLED_BACK',
}

export interface OverrideAuthorization {
  id: string;
  authorizerId: string;
  status: 'APPROVED' | 'REJECTED' | 'PENDING';
  authorizedAt?: Date;
  rejectionReason?: string;
  twoFactorVerified: boolean;
}

export interface FinancialOverrideLog {
  id: string;
  overrideRequestId: string;
  executedBy: string;
  executedAt: Date;
  result: 'SUCCESS' | 'FAILURE' | 'PARTIAL_SUCCESS';
  changes?: Record<string, unknown>;
  rollbackDetails?: RollbackDetails;
}

export interface RollbackDetails {
  initiatedBy: string;
  initiatedAt: Date;
  reason: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  completedAt?: Date;
}

// =============================================================================
// Helper Functions
// =============================================================================

export function requiresApproval(actionType: AdminActionType): boolean {
  const riskActions = [
    AdminActionType.USER_DELETE,
    AdminActionType.CUSTOMER_SUSPEND,
    AdminActionType.TRANSACTION_REVERSE,
    AdminActionType.WALLET_RESET_BALANCE,
    AdminActionType.SYSTEM_SHUTDOWN,
    AdminActionType.ENCRYPTION_KEY_ROTATION,
  ];

  return riskActions.includes(actionType);
}

export function getActionSeverity(actionType: AdminActionType): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
  const criticalActions = [AdminActionType.SYSTEM_SHUTDOWN, AdminActionType.WALLET_RESET_BALANCE];
  const highActions = [AdminActionType.USER_DELETE, AdminActionType.TRANSACTION_REVERSE];

  if (criticalActions.includes(actionType)) return 'CRITICAL';
  if (highActions.includes(actionType)) return 'HIGH';
  return 'MEDIUM';
}

export function canReverseAction(actionType: AdminActionType): boolean {
  const reversibleActions = [
    AdminActionType.USER_SUSPEND,
    AdminActionType.CUSTOMER_SUSPEND,
    AdminActionType.TRANSACTION_SUSPEND,
    AdminActionType.WALLET_LOCK,
  ];

  return reversibleActions.includes(actionType);
}

export function requiresTwoFactor(actionType: AdminActionType): boolean {
  return getActionSeverity(actionType) === 'CRITICAL' || getActionSeverity(actionType) === 'HIGH';
}
