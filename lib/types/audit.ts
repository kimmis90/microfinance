import { TransactionState } from '@/lib/types/transaction';

// Immutable audit event structures
export interface AuditEvent {
  id: string;
  eventType: AuditEventType;
  aggregateId: string;
  aggregateType: string;
  previousState?: Record<string, unknown>;
  newState?: Record<string, unknown>;
  actor?: string;
  source: string;
  traceId: string;
  timestamp: Date;
  ipAddress?: string;
  userAgent?: string;
  sessionId?: string;
  severity?: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
  status?: 'SUCCESS' | 'FAILURE' | 'PARTIAL_SUCCESS' | 'PENDING';
  metadata?: Record<string, unknown>;
  tags?: string[];
  relatedEventIds?: string[];
}

export enum AuditEventType {
  // Core Transaction Events
  TRANSACTION_CREATED = 'TRANSACTION_CREATED',
  TRANSACTION_STATE_CHANGED = 'TRANSACTION_STATE_CHANGED',
  LEDGER_ENTRY_PREPARED = 'LEDGER_ENTRY_PREPARED',
  LEDGER_ENTRY_COMMITTED = 'LEDGER_ENTRY_COMMITTED',
  WEBHOOK_VERIFIED = 'WEBHOOK_VERIFIED',
  BALANCE_CHECKED = 'BALANCE_CHECKED',
  WALLET_CREATED = 'WALLET_CREATED',
  IDEMPOTENCY_CHECK = 'IDEMPOTENCY_CHECK',

  // Stage 8: Access Control Events
  PERMISSION_CHECK = 'PERMISSION_CHECK',
  AUTHORIZATION_ALLOWED = 'AUTHORIZATION_ALLOWED',
  AUTHORIZATION_DENIED = 'AUTHORIZATION_DENIED',
  ROLE_ASSIGNED = 'ROLE_ASSIGNED',
  ROLE_REVOKED = 'ROLE_REVOKED',
  PRIVILEGE_ESCALATION_ATTEMPT = 'PRIVILEGE_ESCALATION_ATTEMPT',

  // Stage 8: Fraud Prevention Events
  FRAUD_RISK_ASSESSED = 'FRAUD_RISK_ASSESSED',
  FRAUD_FLAG_DETECTED = 'FRAUD_FLAG_DETECTED',
  FRAUD_CASE_OPENED = 'FRAUD_CASE_OPENED',
  FRAUD_CASE_CLOSED = 'FRAUD_CASE_CLOSED',
  SUSPICIOUS_ACTIVITY_DETECTED = 'SUSPICIOUS_ACTIVITY_DETECTED',
  VELOCITY_LIMIT_EXCEEDED = 'VELOCITY_LIMIT_EXCEEDED',
  DUPLICATE_TRANSACTION_DETECTED = 'DUPLICATE_TRANSACTION_DETECTED',
  DEVICE_RISK_FLAGGED = 'DEVICE_RISK_FLAGGED',

  // Stage 8: Compliance & KYC Events
  KYC_INITIATED = 'KYC_INITIATED',
  KYC_SUBMITTED = 'KYC_SUBMITTED',
  KYC_APPROVED = 'KYC_APPROVED',
  KYC_REJECTED = 'KYC_REJECTED',
  AML_SCREENING_COMPLETED = 'AML_SCREENING_COMPLETED',
  SANCTIONS_CHECK_COMPLETED = 'SANCTIONS_CHECK_COMPLETED',
  IDENTITY_VERIFIED = 'IDENTITY_VERIFIED',
  COMPLIANCE_PROFILE_UPDATED = 'COMPLIANCE_PROFILE_UPDATED',

  // Stage 8: Security Events
  SECURITY_EVENT_LOGGED = 'SECURITY_EVENT_LOGGED',
  ENCRYPTION_KEY_ROTATED = 'ENCRYPTION_KEY_ROTATED',
  SECRET_MASKED = 'SECRET_MASKED',
  SENSITIVE_DATA_REDACTED = 'SENSITIVE_DATA_REDACTED',
  REQUEST_SIGNED = 'REQUEST_SIGNED',
  SIGNATURE_VERIFIED = 'SIGNATURE_VERIFIED',

  // Stage 8: Rate Limiting Events
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  RATE_LIMIT_APPLIED = 'RATE_LIMIT_APPLIED',
  IP_THROTTLED = 'IP_THROTTLED',
  IP_BLOCKED = 'IP_BLOCKED',
  ABUSE_DETECTED = 'ABUSE_DETECTED',

  // Stage 8: Session Events
  SESSION_CREATED = 'SESSION_CREATED',
  SESSION_REFRESHED = 'SESSION_REFRESHED',
  SESSION_INVALIDATED = 'SESSION_INVALIDATED',
  TOKEN_ISSUED = 'TOKEN_ISSUED',
  TOKEN_REVOKED = 'TOKEN_REVOKED',
  TOKEN_ROTATED = 'TOKEN_ROTATED',
  DEVICE_VERIFIED = 'DEVICE_VERIFIED',
  IMPOSSIBLE_TRAVEL_DETECTED = 'IMPOSSIBLE_TRAVEL_DETECTED',

  // Stage 8: Admin Operations Events
  ADMIN_ACTION_INITIATED = 'ADMIN_ACTION_INITIATED',
  ADMIN_ACTION_APPROVED = 'ADMIN_ACTION_APPROVED',
  ADMIN_ACTION_REJECTED = 'ADMIN_ACTION_REJECTED',
  ADMIN_ACTION_EXECUTED = 'ADMIN_ACTION_EXECUTED',
  ADMIN_ACTION_REVERSED = 'ADMIN_ACTION_REVERSED',
  PRIVILEGED_ACTION_TRACKED = 'PRIVILEGED_ACTION_TRACKED',
  MODERATION_ACTION_TAKEN = 'MODERATION_ACTION_TAKEN',

  // Stage 8: Monitoring Events
  ALERT_GENERATED = 'ALERT_GENERATED',
  INCIDENT_CREATED = 'INCIDENT_CREATED',
  INCIDENT_ESCALATED = 'INCIDENT_ESCALATED',
  INCIDENT_RESOLVED = 'INCIDENT_RESOLVED',
  TELEMETRY_RECORDED = 'TELEMETRY_RECORDED',
}

export interface TransactionTimeline {
  transactionId: string;
  createdAt: Date;
  firstAttemptAt?: Date;
  completedAt?: Date;
  failedAt?: Date;
  cancelledAt?: Date;
  reversedAt?: Date;
  events: AuditEvent[];
}

export interface ComplianceAuditRecord {
  transactionId: string;
  customerId: string;
  provider: string;
  amount: bigint;
  currency: string;
  initialState: TransactionState;
  finalState: TransactionState;
  source: string;
  traceId: string;
  auditedAt: Date;
  auditedBy?: string;
}

export function generateTraceId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export function generateAuditEventId(): string {
  return `evt_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

// =============================================================================
// Security Audit Extensions
// =============================================================================

export interface SecurityAuditEvent extends AuditEvent {
  eventType:
    | AuditEventType.PERMISSION_CHECK
    | AuditEventType.AUTHORIZATION_ALLOWED
    | AuditEventType.AUTHORIZATION_DENIED
    | AuditEventType.PRIVILEGE_ESCALATION_ATTEMPT
    | AuditEventType.SECURITY_EVENT_LOGGED
    | AuditEventType.ENCRYPTION_KEY_ROTATED;
  resourceType: string;
  action: string;
  result: 'ALLOWED' | 'DENIED' | 'BLOCKED';
  denialReason?: string;
}

export interface FraudAuditEvent extends AuditEvent {
  eventType:
    | AuditEventType.FRAUD_RISK_ASSESSED
    | AuditEventType.FRAUD_FLAG_DETECTED
    | AuditEventType.SUSPICIOUS_ACTIVITY_DETECTED
    | AuditEventType.VELOCITY_LIMIT_EXCEEDED;
  customerId: string;
  transactionId?: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  indicators: string[];
  detectionMethod: string;
}

export interface ComplianceAuditEvent extends AuditEvent {
  eventType:
    | AuditEventType.KYC_INITIATED
    | AuditEventType.KYC_APPROVED
    | AuditEventType.KYC_REJECTED
    | AuditEventType.AML_SCREENING_COMPLETED
    | AuditEventType.SANCTIONS_CHECK_COMPLETED;
  customerId: string;
  verificationMethod?: string;
  verificationProvider?: string;
  result?: 'APPROVED' | 'REJECTED' | 'PENDING_REVIEW';
}

export interface SessionAuditEvent extends AuditEvent {
  eventType:
    | AuditEventType.SESSION_CREATED
    | AuditEventType.SESSION_REFRESHED
    | AuditEventType.SESSION_INVALIDATED
    | AuditEventType.TOKEN_ISSUED
    | AuditEventType.TOKEN_REVOKED;
  sessionId: string;
  userId: string;
  deviceId?: string;
  location?: string;
}

export interface AdminAuditEvent extends AuditEvent {
  eventType:
    | AuditEventType.ADMIN_ACTION_INITIATED
    | AuditEventType.ADMIN_ACTION_EXECUTED
    | AuditEventType.ADMIN_ACTION_REVERSED;
  adminId: string;
  actionType: string;
  targetResourceType: string;
  targetResourceId: string;
  approvalRequired: boolean;
  approvedBy?: string;
}

// =============================================================================
// Compliance & Audit Reporting
// =============================================================================

export interface ComplianceAuditSummary {
  period: {
    from: Date;
    to: Date;
  };
  totalAuditEvents: number;
  eventsByType: Record<AuditEventType, number>;
  eventsBySeverity: Record<'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL', number>;
  criticalEventsCount: number;
  complianceScore: number; // 0-100
  findings: ComplianceFinding[];
  recommendations: string[];
  generatedAt: Date;
}

export interface ComplianceFinding {
  id: string;
  description: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  affectedArea: string;
  evidence: string[];
  recommendation: string;
}

export interface AuditLogRetention {
  eventType: AuditEventType;
  retentionDays: number;
  archiveAfterDays?: number;
  deleteAfterDays?: number;
}
