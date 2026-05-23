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
  metadata?: Record<string, unknown>;
}

export enum AuditEventType {
  TRANSACTION_CREATED = 'TRANSACTION_CREATED',
  TRANSACTION_STATE_CHANGED = 'TRANSACTION_STATE_CHANGED',
  LEDGER_ENTRY_PREPARED = 'LEDGER_ENTRY_PREPARED',
  LEDGER_ENTRY_COMMITTED = 'LEDGER_ENTRY_COMMITTED',
  WEBHOOK_VERIFIED = 'WEBHOOK_VERIFIED',
  BALANCE_CHECKED = 'BALANCE_CHECKED',
  WALLET_CREATED = 'WALLET_CREATED',
  IDEMPOTENCY_CHECK = 'IDEMPOTENCY_CHECK',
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
