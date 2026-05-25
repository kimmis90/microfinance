/**
 * Stage 9: Settlement & Reconciliation Foundation
 * Settlement batches, reconciliation structures, provider abstraction
 * ⚠️ SANDBOX-ONLY - NO REAL SETTLEMENT EXECUTION
 */

// =============================================================================
// Settlement Structures
// =============================================================================

export enum SettlementStatus {
  PENDING = 'PENDING',
  INITIATED = 'INITIATED',
  IN_PROGRESS = 'IN_PROGRESS',
  AWAITING_PROVIDER = 'AWAITING_PROVIDER',
  PROVIDER_CONFIRMED = 'PROVIDER_CONFIRMED',
  SETTLED = 'SETTLED',
  FAILED = 'FAILED',
  PARTIAL_SETTLEMENT = 'PARTIAL_SETTLEMENT',
  REVERSED = 'REVERSED',
}

export enum SettlementCycle {
  IMMEDIATE = 'IMMEDIATE',
  HOURLY = 'HOURLY',
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
  MANUAL = 'MANUAL',
}

export interface SettlementBatch {
  id: string;
  batchNumber: string;
  status: SettlementStatus;
  cycle: SettlementCycle;
  createdAt: Date;
  initiatedAt?: Date;
  completedAt?: Date;
  transactionCount: number;
  totalAmount: number;
  currency: string;
  providerId?: string;
  providerBatchId?: string;
  providerStatus?: string;
  metadata: Record<string, unknown>;
}

export interface SettlementTransaction {
  id: string;
  batchId: string;
  transactionId: string;
  walletId: string;
  userId: string;
  amount: number;
  currency: string;
  direction: 'INBOUND' | 'OUTBOUND';
  type: string;
  status: SettlementStatus;
  retryCount: number;
  maxRetries: number;
  errors: SettlementError[];
  metadata: Record<string, unknown>;
}

export interface SettlementError {
  code: string;
  message: string;
  timestamp: Date;
  details?: Record<string, unknown>;
}

// =============================================================================
// Settlement Batch Operations
// =============================================================================

export interface ISettlementBatchService {
  createBatch(cycle: SettlementCycle): Promise<SettlementBatch>;
  addTransaction(batchId: string, transaction: SettlementTransaction): Promise<void>;
  initiateBatch(batchId: string): Promise<SettlementBatch>;
  confirmBatch(batchId: string): Promise<SettlementBatch>;
  completeBatch(batchId: string): Promise<SettlementBatch>;
  failBatch(batchId: string, reason: string): Promise<SettlementBatch>;
  getBatch(batchId: string): Promise<SettlementBatch>;
  listBatches(filter?: SettlementBatchFilter): Promise<SettlementBatch[]>;
  retryBatch(batchId: string): Promise<SettlementBatch>;
}

export interface SettlementBatchFilter {
  status?: SettlementStatus;
  cycle?: SettlementCycle;
  createdAfter?: Date;
  createdBefore?: Date;
  minAmount?: number;
  maxAmount?: number;
  limit?: number;
  offset?: number;
}

// =============================================================================
// Reconciliation Structures
// =============================================================================

export enum ReconciliationStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  MATCHED = 'MATCHED',
  PARTIAL_MATCH = 'PARTIAL_MATCH',
  UNMATCHED = 'UNMATCHED',
  RESOLVED = 'RESOLVED',
  FAILED = 'FAILED',
}

export interface ReconciliationReport {
  id: string;
  reportDate: Date;
  cycle: SettlementCycle;
  status: ReconciliationStatus;
  totalTransactions: number;
  matchedTransactions: number;
  unmatchedTransactions: number;
  discrepancies: Discrepancy[];
  summary: ReconciliationSummary;
  createdAt: Date;
  completedAt?: Date;
  metadata: Record<string, unknown>;
}

export interface ReconciliationSummary {
  internalTotal: number;
  providerTotal: number;
  difference: number;
  percentageMatch: number;
  matchStatus: 'FULLY_MATCHED' | 'PARTIAL_MATCH' | 'UNMATCHED';
  resolutionStatus: 'UNRESOLVED' | 'RESOLVED' | 'IN_DISPUTE';
}

export interface Discrepancy {
  id: string;
  type: DiscrepancyType;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  internalRecord: TransactionRecord;
  externalRecord: TransactionRecord;
  difference: number;
  possibleReason?: string;
  resolutionAttempts: ResolutionAttempt[];
  resolved: boolean;
  resolvedAt?: Date;
  metadata: Record<string, unknown>;
}

export enum DiscrepancyType {
  MISSING_TRANSACTION = 'MISSING_TRANSACTION',
  DUPLICATE_TRANSACTION = 'DUPLICATE_TRANSACTION',
  AMOUNT_MISMATCH = 'AMOUNT_MISMATCH',
  DATE_MISMATCH = 'DATE_MISMATCH',
  STATUS_MISMATCH = 'STATUS_MISMATCH',
  CURRENCY_MISMATCH = 'CURRENCY_MISMATCH',
  UNKNOWN = 'UNKNOWN',
}

export interface TransactionRecord {
  id: string;
  transactionId: string;
  amount: number;
  currency: string;
  date: Date;
  status: string;
  reference?: string;
  metadata: Record<string, unknown>;
}

export interface ResolutionAttempt {
  id: string;
  attemptedAt: Date;
  method: ResolutionMethod;
  result: 'SUCCESS' | 'FAILURE' | 'MANUAL_REQUIRED';
  notes?: string;
  performedBy?: string;
}

export enum ResolutionMethod {
  AUTOMATIC_MATCH = 'AUTOMATIC_MATCH',
  FUZZY_MATCH = 'FUZZY_MATCH',
  PROVIDER_RECONCILIATION = 'PROVIDER_RECONCILIATION',
  MANUAL_REVIEW = 'MANUAL_REVIEW',
  ADJUSTMENT = 'ADJUSTMENT',
}

// =============================================================================
// Provider Reconciliation Abstraction
// =============================================================================

export interface IProviderReconciliation {
  fetchProviderTransactions(batchId: string): Promise<ProviderTransaction[]>;
  compareWithInternal(internalTxns: SettlementTransaction[], providerTxns: ProviderTransaction[]): Promise<ReconciliationReport>;
  resolveDiscrepancy(discrepancy: Discrepancy): Promise<ResolutionAttempt>;
  getReconciliationStatus(batchId: string): Promise<ReconciliationStatus>;
}

export interface ProviderTransaction {
  providerId: string;
  providerTransactionId: string;
  amount: number;
  currency: string;
  date: Date;
  status: string;
  reference?: string;
  description?: string;
  metadata: Record<string, unknown>;
}

// =============================================================================
// Ledger Comparison
// =============================================================================

export interface LedgerComparison {
  id: string;
  reportDate: Date;
  internalLedger: LedgerSummary;
  providerLedger: LedgerSummary;
  differences: LedgerDifference[];
  matches: number;
  mismatches: number;
  matchPercentage: number;
  status: 'BALANCED' | 'IMBALANCED' | 'PENDING_REVIEW';
}

export interface LedgerSummary {
  source: 'INTERNAL' | 'PROVIDER';
  totalTransactions: number;
  totalInbound: number;
  totalOutbound: number;
  totalCredits: number;
  totalDebits: number;
  netBalance: number;
  currency: string;
  lastUpdated: Date;
}

export interface LedgerDifference {
  field: string;
  internalValue: number;
  providerValue: number;
  difference: number;
  percentageDifference: number;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
}

// =============================================================================
// Mismatch Detection
// =============================================================================

export interface MismatchDetector {
  detectMissingTransactions(internal: SettlementTransaction[], provider: ProviderTransaction[]): SettlementTransaction[];
  detectDuplicates(transactions: SettlementTransaction[]): DuplicateGroup[];
  detectAmountMismatches(
    internal: SettlementTransaction[],
    provider: ProviderTransaction[],
    tolerance?: number
  ): AmountMismatch[];
  detectTimestampMismatches(
    internal: SettlementTransaction[],
    provider: ProviderTransaction[],
    toleranceMs?: number
  ): TimestampMismatch[];
}

export interface DuplicateGroup {
  id: string;
  transactionId: string;
  count: number;
  transactions: SettlementTransaction[];
  totalAmount: number;
}

export interface AmountMismatch {
  id: string;
  internalTransactionId: string;
  providerTransactionId?: string;
  internalAmount: number;
  providerAmount: number;
  difference: number;
  percentageDifference: number;
}

export interface TimestampMismatch {
  id: string;
  internalTransactionId: string;
  providerTransactionId?: string;
  internalTimestamp: Date;
  providerTimestamp: Date;
  timeDifference: number;
}

// =============================================================================
// Reconciliation Service Contract
// =============================================================================

export interface IReconciliationService {
  createReport(batchId: string, cycle: SettlementCycle): Promise<ReconciliationReport>;
  compareTransactions(
    internalTxns: SettlementTransaction[],
    providerTxns: ProviderTransaction[]
  ): Promise<ReconciliationReport>;
  detectDiscrepancies(internalTxns: SettlementTransaction[], providerTxns: ProviderTransaction[]): Promise<Discrepancy[]>;
  resolveMismatch(discrepancy: Discrepancy, method: ResolutionMethod): Promise<boolean>;
  generateReport(batchId: string): Promise<ReconciliationReport>;
  exportReconciliation(reportId: string): Promise<string>;
  getReport(reportId: string): Promise<ReconciliationReport>;
  listReports(filter?: ReconciliationFilter): Promise<ReconciliationReport[]>;
}

export interface ReconciliationFilter {
  status?: ReconciliationStatus;
  cycle?: SettlementCycle;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  offset?: number;
}

// =============================================================================
// Helpers
// =============================================================================

export function createSettlementBatch(cycle: SettlementCycle): SettlementBatch {
  return {
    id: generateId(),
    batchNumber: `BATCH-${Date.now()}`,
    status: SettlementStatus.PENDING,
    cycle,
    createdAt: new Date(),
    transactionCount: 0,
    totalAmount: 0,
    currency: 'USD',
    metadata: {},
  };
}

export function calculateLedgerDifference(internal: LedgerSummary, provider: LedgerSummary): LedgerDifference[] {
  const differences: LedgerDifference[] = [];

  const checkField = (field: keyof LedgerSummary) => {
    const internalVal = internal[field] as number;
    const providerVal = provider[field] as number;
    if (typeof internalVal === 'number' && typeof providerVal === 'number') {
      const diff = Math.abs(internalVal - providerVal);
      if (diff > 0) {
        const percentDiff = Math.abs((diff / Math.max(internalVal, providerVal, 1)) * 100);
        differences.push({
          field,
          internalValue: internalVal,
          providerValue: providerVal,
          difference: diff,
          percentageDifference: percentDiff,
          severity: percentDiff > 5 ? 'HIGH' : percentDiff > 1 ? 'MEDIUM' : 'LOW',
        });
      }
    }
  };

  ['totalTransactions', 'totalInbound', 'totalOutbound', 'totalCredits', 'totalDebits', 'netBalance'].forEach((field) => {
    checkField(field as keyof LedgerSummary);
  });

  return differences;
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
