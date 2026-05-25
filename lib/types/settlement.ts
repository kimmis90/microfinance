/**
 * Stage 9: Settlement & Reconciliation Foundation
 * Settlement batch DTOs, reconciliation structure, provider abstraction
 * NO live settlement logic - interfaces and validation only
 */

import type { ReconciliationReport } from './settlement-reconciliation';

// =============================================================================
// Settlement Batch Management
// =============================================================================

export interface SettlementBatch {
  id: string;
  batchNumber: string;
  provider: string;
  batchDate: Date;
  batchType: SettlementBatchType;
  status: SettlementBatchStatus;
  currency: string;
  settlementPeriod: SettlementPeriod;
  transactions: SettlementTransaction[];
  summary: SettlementBatchSummary;
  reconciliation?: ReconciliationReport;
  submittedAt?: Date;
  submittedBy?: string;
  completedAt?: Date;
  failureReason?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

export enum SettlementBatchType {
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
  ADHOC = 'ADHOC',
  MANUAL = 'MANUAL',
}

export enum SettlementBatchStatus {
  DRAFT = 'DRAFT',
  PREPARED = 'PREPARED',
  SUBMITTED = 'SUBMITTED',
  PROCESSING = 'PROCESSING',
  SETTLED = 'SETTLED',
  REJECTED = 'REJECTED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
  PENDING_RECONCILIATION = 'PENDING_RECONCILIATION',
}

export interface SettlementPeriod {
  startDate: Date;
  endDate: Date;
  dueDate: Date;
}

export interface SettlementTransaction {
  id: string;
  transactionId: string;
  type: 'INBOUND' | 'OUTBOUND';
  amount: bigint;
  currency: string;
  status: SettlementTransactionStatus;
  originalAmount?: bigint;
  fee: bigint;
  netAmount: bigint;
  description: string;
  reference?: string;
  timestamp: Date;
}

export enum SettlementTransactionStatus {
  PENDING = 'PENDING',
  INCLUDED = 'INCLUDED',
  EXCLUDED = 'EXCLUDED',
  FAILED = 'FAILED',
  SETTLED = 'SETTLED',
  REVERSED = 'REVERSED',
}

export interface SettlementBatchSummary {
  totalTransactions: number;
  totalInbound: bigint;
  totalOutbound: bigint;
  totalFees: bigint;
  netSettlementAmount: bigint;
  currency: string;
  processedCount: number;
  failedCount: number;
  pendingCount: number;
}

export interface SettlementBatchRequest {
  batchType: SettlementBatchType;
  provider: string;
  currency: string;
  settlementPeriod: SettlementPeriod;
  transactionIds: string[];
  metadata?: Record<string, unknown>;
}

// =============================================================================
// Reconciliation Structure
// =============================================================================

export interface ReconciliationRequest {
  id: string;
  batchId?: string;
  reconciliationType: ReconciliationType;
  provider?: string;
  period: SettlementPeriod;
  status: ReconciliationStatus;
  internalLedger: LedgerSnapshot;
  providerStatement?: ProviderStatement;
  comparison?: ReconciliationComparison;
  mismatches: ReconciliationMismatch[];
  resolution?: ReconciliationResolution;
  initiatedBy: string;
  initiatedAt: Date;
  completedAt?: Date;
  completedBy?: string;
  metadata?: Record<string, unknown>;
}

export enum ReconciliationType {
  DAILY = 'DAILY',
  MONTHLY = 'MONTHLY',
  PROVIDER = 'PROVIDER',
  FULL = 'FULL',
  PARTIAL = 'PARTIAL',
}

export enum ReconciliationStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  MATCHED = 'MATCHED',
  MISMATCHES_FOUND = 'MISMATCHES_FOUND',
  RESOLVED = 'RESOLVED',
  FAILED = 'FAILED',
  ESCALATED = 'ESCALATED',
}

export interface LedgerSnapshot {
  snapshotDate: Date;
  snapshotTime: Date;
  totalDebits: bigint;
  totalCredits: bigint;
  netBalance: bigint;
  currency: string;
  transactionCount: number;
  entries: LedgerEntry[];
}

export interface LedgerEntry {
  id: string;
  debit: bigint;
  credit: bigint;
  balance: bigint;
  description: string;
  reference: string;
  timestamp: Date;
}

export interface ProviderStatement {
  statementId: string;
  provider: string;
  period: SettlementPeriod;
  snapshotDate: Date;
  snapshotTime: Date;
  totalInbound: bigint;
  totalOutbound: bigint;
  netAmount: bigint;
  currency: string;
  transactionCount: number;
  transactions: ProviderTransaction[];
}

export interface ProviderTransaction {
  id: string;
  providerTransactionId: string;
  type: 'INBOUND' | 'OUTBOUND';
  amount: bigint;
  currency: string;
  timestamp: Date;
  status: string;
  description: string;
}

// =============================================================================
// Reconciliation Comparison & Mismatch Detection
// =============================================================================

export interface ReconciliationComparison {
  internalTotal: bigint;
  providerTotal: bigint;
  difference: bigint;
  differencePercentage: number;
  matched: boolean;
  matchedTransactions: number;
  unmatchedInternalTransactions: number;
  unmatchedProviderTransactions: number;
}

export interface ReconciliationMismatch {
  id: string;
  mismatchType: MismatchType;
  severity: MismatchSeverity;
  internalTransaction?: LedgerEntry;
  providerTransaction?: ProviderTransaction;
  expectedAmount?: bigint;
  actualAmount?: bigint;
  difference?: bigint;
  description: string;
  resolutionStatus: 'OPEN' | 'RESOLVED' | 'ESCALATED';
  resolution?: MismatchResolution;
  detectedAt: Date;
  resolvedAt?: Date;
}

export enum MismatchType {
  MISSING_TRANSACTION = 'MISSING_TRANSACTION',
  AMOUNT_MISMATCH = 'AMOUNT_MISMATCH',
  DATE_MISMATCH = 'DATE_MISMATCH',
  DUPLICATE_TRANSACTION = 'DUPLICATE_TRANSACTION',
  REVERSED_TRANSACTION = 'REVERSED_TRANSACTION',
  EXTRA_TRANSACTION = 'EXTRA_TRANSACTION',
  CURRENCY_MISMATCH = 'CURRENCY_MISMATCH',
  STATUS_MISMATCH = 'STATUS_MISMATCH',
}

export enum MismatchSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export interface MismatchResolution {
  resolutionType: ResolutionType;
  adjustmentRequired: boolean;
  adjustmentAmount?: bigint;
  reason: string;
  approvedBy?: string;
  approvedAt?: Date;
  implementedAt?: Date;
  notes?: string;
}

export enum ResolutionType {
  ACCEPTED = 'ACCEPTED',
  ADJUSTMENT = 'ADJUSTMENT',
  REVERSAL = 'REVERSAL',
  WRITE_OFF = 'WRITE_OFF',
  ESCALATED = 'ESCALATED',
  MANUAL_REVIEW = 'MANUAL_REVIEW',
}

export interface ReconciliationResolution {
  resolutionId: string;
  status: 'PENDING' | 'APPROVED' | 'IMPLEMENTED' | 'REJECTED';
  approvedBy?: string;
  approvedAt?: Date;
  implementedBy?: string;
  implementedAt?: Date;
  totalAdjustments: bigint;
  totalWriteOffs: bigint;
  notes?: string;
}

// =============================================================================
// Provider Reconciliation Abstraction
// =============================================================================

export interface IProviderReconciliationAdapter {
  name: string;
  getStatement(period: SettlementPeriod): Promise<ProviderStatement>;
  reconcile(internal: LedgerSnapshot, provider: ProviderStatement): Promise<ReconciliationComparison>;
  resolveDiscrepancies(mismatches: ReconciliationMismatch[]): Promise<MismatchResolution[]>;
}

export interface ProviderReconciliationConfig {
  providerId: string;
  adapterType: string;
  credentials?: Record<string, unknown>;
  timeout: number;
  retryPolicy: RetryPolicy;
  enabled: boolean;
}

export interface RetryPolicy {
  maxRetries: number;
  initialDelayMs: number;
  maxDelayMs: number;
  backoffMultiplier: number;
}

// =============================================================================
// Ledger Comparison
// =============================================================================

export interface LedgerComparisonRequest {
  id: string;
  ledgerId: string;
  compareWithProvider: boolean;
  provider?: string;
  period: SettlementPeriod;
  includeChildren: boolean;
}

export interface LedgerComparison {
  comparisonId: string;
  ledgerId: string;
  snapshotDate: Date;
  internalLedger: LedgerSnapshot;
  providerLedger?: ProviderStatement;
  differences: LedgerDifference[];
  totalDifference: bigint;
  percentageDifference: number;
  matched: boolean;
}

export interface LedgerDifference {
  id: string;
  transactionId?: string;
  internalAmount?: bigint;
  providerAmount?: bigint;
  difference: bigint;
  type: 'MISSING_ENTRY' | 'EXTRA_ENTRY' | 'AMOUNT_DIFFERENCE';
  description: string;
  detectedAt: Date;
}

// =============================================================================
// Settlement & Reconciliation Events
// =============================================================================

export enum SettlementEventType {
  BATCH_CREATED = 'BATCH_CREATED',
  BATCH_SUBMITTED = 'BATCH_SUBMITTED',
  BATCH_PROCESSING = 'BATCH_PROCESSING',
  BATCH_SETTLED = 'BATCH_SETTLED',
  BATCH_FAILED = 'BATCH_FAILED',
  BATCH_CANCELLED = 'BATCH_CANCELLED',
  RECONCILIATION_STARTED = 'RECONCILIATION_STARTED',
  RECONCILIATION_COMPLETED = 'RECONCILIATION_COMPLETED',
  MISMATCH_DETECTED = 'MISMATCH_DETECTED',
  MISMATCH_RESOLVED = 'MISMATCH_RESOLVED',
  SETTLEMENT_ADJUSTMENT = 'SETTLEMENT_ADJUSTMENT',
}

export interface SettlementEvent {
  id: string;
  eventType: SettlementEventType;
  batchId?: string;
  reconciliationId?: string;
  provider?: string;
  status: SettlementBatchStatus | ReconciliationStatus;
  details?: Record<string, unknown>;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

// =============================================================================
// Settlement Report & Analytics
// =============================================================================

export interface SettlementReport {
  id: string;
  reportDate: Date;
  period: SettlementPeriod;
  totalBatches: number;
  settlementStatuses: Record<SettlementBatchStatus, number>;
  totalSettledAmount: bigint;
  totalFees: bigint;
  totalAdjustments: bigint;
  reconciliationStatus: Record<ReconciliationStatus, number>;
  mismatchCount: number;
  avgMismatchResolutionTime: number; // hours
  providers: SettlementProviderSummary[];
  alerts: SettlementAlert[];
  generatedAt: Date;
  generatedBy?: string;
}

export interface SettlementProviderSummary {
  provider: string;
  batchCount: number;
  settledAmount: bigint;
  successRate: number;
  averageSettlementTime: number; // hours
  lastSettlementDate: Date;
}

export interface SettlementAlert {
  id: string;
  alertType: SettlementAlertType;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  batchId?: string;
  reconciliationId?: string;
  detectedAt: Date;
  resolved: boolean;
  resolvedAt?: Date;
}

export enum SettlementAlertType {
  DELAYED_SETTLEMENT = 'DELAYED_SETTLEMENT',
  HIGH_MISMATCH_COUNT = 'HIGH_MISMATCH_COUNT',
  LARGE_DISCREPANCY = 'LARGE_DISCREPANCY',
  PROVIDER_ERROR = 'PROVIDER_ERROR',
  RECONCILIATION_FAILURE = 'RECONCILIATION_FAILURE',
  UNUSUAL_ACTIVITY = 'UNUSUAL_ACTIVITY',
}

// =============================================================================
// Helper Functions
// =============================================================================

export function calculateNetSettlement(inbound: bigint, outbound: bigint, fees: bigint): bigint {
  return inbound - outbound - fees;
}

export function isBatchReadyForSettlement(batch: SettlementBatch): boolean {
  return (
    batch.status === SettlementBatchStatus.PREPARED &&
    batch.transactions.length > 0 &&
    batch.summary.pendingCount === 0
  );
}

export function isReconciliationMatched(comparison: ReconciliationComparison): boolean {
  return comparison.matched && comparison.difference === 0n;
}

export function calculateMismatchRatio(comparison: ReconciliationComparison): number {
  if (comparison.internalTotal === 0n) return 0;
  return Number((comparison.difference * 100n) / comparison.internalTotal);
}

export function getMismatchSeverity(mismatchType: MismatchType, amount: bigint, threshold: bigint): MismatchSeverity {
  if (amount > threshold * 10n) return MismatchSeverity.CRITICAL;
  if (amount > threshold * 5n) return MismatchSeverity.HIGH;
  if (amount > threshold) return MismatchSeverity.MEDIUM;
  return MismatchSeverity.LOW;
}
