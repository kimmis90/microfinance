/**
 * Stage 9: Wallet Operation Service
 * Deposit, withdrawal, transfer operations with safe operation structures
 * NO real balance mutation execution - operation validation and tracking only
 */

// =============================================================================
// Wallet Operation Types
// =============================================================================

export enum WalletOperationType {
  DEPOSIT = 'DEPOSIT',
  WITHDRAWAL = 'WITHDRAWAL',
  TRANSFER = 'TRANSFER',
  REFUND = 'REFUND',
  REVERSAL = 'REVERSAL',
  BALANCE_ADJUSTMENT = 'BALANCE_ADJUSTMENT',
  FEE_DEDUCTION = 'FEE_DEDUCTION',
}

export enum WalletOperationStatus {
  PENDING = 'PENDING',
  VALIDATING = 'VALIDATING',
  APPROVED = 'APPROVED',
  EXECUTING = 'EXECUTING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REVERSED = 'REVERSED',
  PENDING_MANUAL_REVIEW = 'PENDING_MANUAL_REVIEW',
}

// =============================================================================
// Deposit Operation Structure
// =============================================================================

export interface DepositOperation {
  id: string;
  walletId: string;
  customerId: string;
  amount: bigint;
  currency: string;
  depositMethod: DepositMethod;
  source: DepositSource;
  referenceNumber?: string;
  providerId?: string;
  providerTransactionId?: string;
  status: WalletOperationStatus;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  completedAt?: Date;
  reversedAt?: Date;
  idempotencyKey: string;
}

export enum DepositMethod {
  BANK_TRANSFER = 'BANK_TRANSFER',
  CARD = 'CARD',
  MOBILE_MONEY = 'MOBILE_MONEY',
  CASH = 'CASH',
  INTERNAL_TRANSFER = 'INTERNAL_TRANSFER',
  PROMOTION = 'PROMOTION',
}

export interface DepositSource {
  type: 'INTERNAL' | 'EXTERNAL' | 'SYSTEM';
  sourceId?: string;
  sourceWalletId?: string;
  bankAccount?: BankAccountInfo;
  mobileMoneyAccount?: MobileMoneyInfo;
}

export interface BankAccountInfo {
  accountNumber: string;
  bankCode: string;
  accountHolder: string;
  accountType: string;
}

export interface MobileMoneyInfo {
  provider: string;
  phoneNumber: string;
  accountName: string;
}

export interface DepositRequest {
  walletId: string;
  customerId: string;
  amount: bigint;
  currency: string;
  depositMethod: DepositMethod;
  source: DepositSource;
  idempotencyKey: string;
  metadata?: Record<string, unknown>;
}

export interface DepositValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  estimatedFee: bigint;
  estimatedNetAmount: bigint;
  processingTime?: number; // milliseconds
}

// =============================================================================
// Withdrawal Operation Structure
// =============================================================================

export interface WithdrawalOperation {
  id: string;
  walletId: string;
  customerId: string;
  amount: bigint;
  currency: string;
  withdrawalMethod: WithdrawalMethod;
  destination: WithdrawalDestination;
  fee: bigint;
  netAmount: bigint;
  status: WalletOperationStatus;
  approvalRequired: boolean;
  approvedBy?: string;
  approvedAt?: Date;
  rejectionReason?: string;
  providerId?: string;
  providerTransactionId?: string;
  estimatedCompletionTime?: Date;
  completedAt?: Date;
  failureReason?: string;
  reversedAt?: Date;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  idempotencyKey: string;
}

export enum WithdrawalMethod {
  BANK_TRANSFER = 'BANK_TRANSFER',
  MOBILE_MONEY = 'MOBILE_MONEY',
  CASH_PICKUP = 'CASH_PICKUP',
  WALLET_TO_WALLET = 'WALLET_TO_WALLET',
  CHECK = 'CHECK',
}

export interface WithdrawalDestination {
  type: string;
  accountNumber?: string;
  bankCode?: string;
  accountHolder?: string;
  phoneNumber?: string;
  walletAddress?: string;
}

export interface WithdrawalRequest {
  walletId: string;
  customerId: string;
  amount: bigint;
  currency: string;
  withdrawalMethod: WithdrawalMethod;
  destination: WithdrawalDestination;
  idempotencyKey: string;
  metadata?: Record<string, unknown>;
}

export interface WithdrawalValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  availableBalance: bigint;
  estimatedFee: bigint;
  estimatedNetAmount: bigint;
  requiresApproval: boolean;
  approvalReason?: string;
  dailyLimitRemaining: bigint;
  monthlyLimitRemaining: bigint;
}

export interface WithdrawalApprovalRequest {
  withdrawalOperationId: string;
  approverId: string;
  approved: boolean;
  rejectionReason?: string;
  approvalNotes?: string;
  twoFactorVerified: boolean;
  timestamp: Date;
}

// =============================================================================
// Transfer Operation Structure
// =============================================================================

export interface TransferOperation {
  id: string;
  fromWalletId: string;
  toWalletId: string;
  fromCustomerId: string;
  toCustomerId: string;
  amount: bigint;
  currency: string;
  fee: bigint;
  netAmount: bigint;
  transferType: TransferType;
  status: WalletOperationStatus;
  reason?: string;
  recipientNotificationSent: boolean;
  senderNotificationSent: boolean;
  completedAt?: Date;
  failureReason?: string;
  reversedAt?: Date;
  reversalReason?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  idempotencyKey: string;
}

export enum TransferType {
  PEER_TO_PEER = 'PEER_TO_PEER',
  MERCHANT_PAYMENT = 'MERCHANT_PAYMENT',
  BILL_PAYMENT = 'BILL_PAYMENT',
  LOAN_REPAYMENT = 'LOAN_REPAYMENT',
  INTERNAL = 'INTERNAL',
  REFUND = 'REFUND',
}

export interface TransferRequest {
  fromWalletId: string;
  toWalletId: string;
  fromCustomerId: string;
  toCustomerId: string;
  amount: bigint;
  currency: string;
  transferType: TransferType;
  reason?: string;
  idempotencyKey: string;
  metadata?: Record<string, unknown>;
}

export interface TransferValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  estimatedFee: bigint;
  estimatedNetAmount: bigint;
  senderAvailableBalance: bigint;
  processingTime?: number; // milliseconds
  requiresVerification: boolean;
}

// =============================================================================
// Reversal/Refund Operation
// =============================================================================

export interface ReversalOperation {
  id: string;
  originalOperationId: string;
  originalOperationType: WalletOperationType;
  originalTransactionId: string;
  reversingWalletId: string;
  amount: bigint;
  currency: string;
  reason: ReversalReason;
  requestedBy: string;
  approvedBy?: string;
  approvedAt?: Date;
  status: WalletOperationStatus;
  completedAt?: Date;
  failureReason?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

export enum ReversalReason {
  CUSTOMER_REQUEST = 'CUSTOMER_REQUEST',
  FRAUD_DETECTED = 'FRAUD_DETECTED',
  OPERATIONAL_ERROR = 'OPERATIONAL_ERROR',
  SYSTEM_ERROR = 'SYSTEM_ERROR',
  CHARGEBACK = 'CHARGEBACK',
  REGULATORY_REQUIREMENT = 'REGULATORY_REQUIREMENT',
  MERCHANT_REQUEST = 'MERCHANT_REQUEST',
  DUPLICATE_TRANSACTION = 'DUPLICATE_TRANSACTION',
}

export interface ReversalRequest {
  originalOperationId: string;
  reason: ReversalReason;
  requestedBy: string;
  approvalRequired: boolean;
  metadata?: Record<string, unknown>;
}

export interface ReversalValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  canReverse: boolean;
  reversalAmount: bigint;
  currentWalletBalance: bigint;
  reversalFee?: bigint;
}

// =============================================================================
// Wallet Operation Ledger Entry
// =============================================================================

export interface WalletLedgerEntry {
  id: string;
  walletId: string;
  operationId: string;
  operationType: WalletOperationType;
  debit: bigint;
  credit: bigint;
  balance: bigint;
  currency: string;
  timestamp: Date;
  description: string;
  reference?: string;
  relatedOperationId?: string;
  metadata?: Record<string, unknown>;
}

export interface WalletBalance {
  walletId: string;
  customerId: string;
  currency: string;
  availableBalance: bigint;
  heldBalance: bigint; // Reserved for pending operations
  totalBalance: bigint;
  lastUpdated: Date;
}

export interface BalanceCheckResult {
  sufficient: boolean;
  availableBalance: bigint;
  requiredAmount: bigint;
  deficit?: bigint;
}

// =============================================================================
// Wallet Operation Limits & Controls
// =============================================================================

export interface WalletOperationLimits {
  customerId: string;
  dailyWithdrawalLimit: bigint;
  monthlyWithdrawalLimit: bigint;
  singleTransactionLimit: bigint;
  dailyTransactionCount: number;
  monthlyTransactionCount: number;
  currency: string;
  enabled: boolean;
}

export interface WalletOperationLimitCheckResult {
  withinLimit: boolean;
  violations: LimitViolation[];
  remainingDailyLimit: bigint;
  remainingMonthlyLimit: bigint;
  remainingTransactionCount: number;
}

export interface LimitViolation {
  type: 'DAILY_AMOUNT' | 'MONTHLY_AMOUNT' | 'SINGLE_TRANSACTION' | 'TRANSACTION_COUNT';
  exceeded: bigint;
  limit: bigint;
  message: string;
}

// =============================================================================
// Wallet Operation Events
// =============================================================================

export enum WalletOperationEventType {
  OPERATION_INITIATED = 'OPERATION_INITIATED',
  OPERATION_VALIDATING = 'OPERATION_VALIDATING',
  OPERATION_APPROVED = 'OPERATION_APPROVED',
  OPERATION_REJECTED = 'OPERATION_REJECTED',
  OPERATION_EXECUTING = 'OPERATION_EXECUTING',
  OPERATION_COMPLETED = 'OPERATION_COMPLETED',
  OPERATION_FAILED = 'OPERATION_FAILED',
  OPERATION_REVERSED = 'OPERATION_REVERSED',
  BALANCE_UPDATED = 'BALANCE_UPDATED',
  LIMIT_EXCEEDED = 'LIMIT_EXCEEDED',
}

export interface WalletOperationEvent {
  id: string;
  eventType: WalletOperationEventType;
  operationId: string;
  walletId: string;
  customerId: string;
  operationType: WalletOperationType;
  amount?: bigint;
  status: WalletOperationStatus;
  result?: Record<string, unknown>;
  error?: string;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

// =============================================================================
// Helper Functions
// =============================================================================

export function calculateNetAmount(amount: bigint, fee: bigint): bigint {
  return amount - fee;
}

export function calculateFeePercentage(amount: bigint, fee: bigint): number {
  return Number((fee * 100n) / amount);
}

export function isOperationSuccess(operation: DepositOperation | WithdrawalOperation | TransferOperation): boolean {
  return operation.status === WalletOperationStatus.COMPLETED;
}

export function canReversalOperation(
  operationType: WalletOperationType,
  operationStatus: WalletOperationStatus
): boolean {
  const reversibleTypes = [
    WalletOperationType.DEPOSIT,
    WalletOperationType.WITHDRAWAL,
    WalletOperationType.TRANSFER,
    WalletOperationType.BALANCE_ADJUSTMENT,
  ];
  const reversibleStatuses = [WalletOperationStatus.COMPLETED];

  return reversibleTypes.includes(operationType) && reversibleStatuses.includes(operationStatus);
}

export function getOperationDescription(
  operationType: WalletOperationType,
  details?: Record<string, unknown>
): string {
  const descriptions: Record<WalletOperationType, string> = {
    [WalletOperationType.DEPOSIT]: `Deposit - ${details?.method || 'Unknown'}`,
    [WalletOperationType.WITHDRAWAL]: `Withdrawal - ${details?.method || 'Unknown'}`,
    [WalletOperationType.TRANSFER]: `Transfer to ${details?.recipient || 'Unknown'}`,
    [WalletOperationType.REFUND]: `Refund - ${details?.reason || 'Unknown'}`,
    [WalletOperationType.REVERSAL]: `Reversal - ${details?.reason || 'Unknown'}`,
    [WalletOperationType.BALANCE_ADJUSTMENT]: `Balance Adjustment - ${details?.reason || 'Unknown'}`,
    [WalletOperationType.FEE_DEDUCTION]: `Fee Deduction - ${details?.reason || 'Unknown'}`,
  };

  return descriptions[operationType];
}

// =============================================================================
// Refund/Reversal Request Structures
// =============================================================================

export interface RefundRequest {
  originalOperationId: string;
  originalTransactionId: string;
  walletId: string;
  customerId: string;
  refundAmount?: bigint;
  currency: string;
  reason: RefundReason;
  requestedBy: string;
  idempotencyKey: string;
  approvalRequired: boolean;
  metadata?: Record<string, unknown>;
}

export enum RefundReason {
  CUSTOMER_REQUEST = 'CUSTOMER_REQUEST',
  TRANSACTION_ERROR = 'TRANSACTION_ERROR',
  FRAUD_DETECTED = 'FRAUD_DETECTED',
  MERCHANT_CHARGEBACK = 'MERCHANT_CHARGEBACK',
  REGULATORY_REQUIREMENT = 'REGULATORY_REQUIREMENT',
  OPERATIONAL_ERROR = 'OPERATIONAL_ERROR',
  SYSTEM_ERROR = 'SYSTEM_ERROR',
  DUPLICATE_TRANSACTION = 'DUPLICATE_TRANSACTION',
  PARTIAL_REVERSAL = 'PARTIAL_REVERSAL',
}

export interface RefundOperation {
  id: string;
  originalOperationId: string;
  originalOperationType: WalletOperationType;
  refundAmount: bigint;
  currency: string;
  walletId: string;
  customerId: string;
  reason: RefundReason;
  status: WalletOperationStatus;
  requestedBy: string;
  approvedBy?: string;
  approvedAt?: Date;
  processedAt?: Date;
  failureReason?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  idempotencyKey: string;
}

// =============================================================================
// Wallet Operation Union Type
// =============================================================================

export type WalletOperation =
  | DepositOperation
  | WithdrawalOperation
  | TransferOperation
  | ReversalOperation
  | RefundOperation;

// =============================================================================
// Operation Filtering & Querying
// =============================================================================

export interface OperationFilter {
  walletId?: string;
  customerId?: string;
  operationType?: WalletOperationType;
  status?: WalletOperationStatus;
  startDate?: Date;
  endDate?: Date;
  minAmount?: bigint;
  maxAmount?: bigint;
  currency?: string;
  limit?: number;
  offset?: number;
  sortBy?: 'createdAt' | 'amount' | 'status';
  sortOrder?: 'ASC' | 'DESC';
}

export interface OperationQueryResult {
  total: number;
  count: number;
  operations: WalletOperation[];
  hasMore: boolean;
}

// =============================================================================
// Wallet Operation Service Interface
// =============================================================================

export interface IWalletOperationService {
  // Deposit operations
  executeDeposit(request: DepositRequest): Promise<{ operationId: string; success: boolean }>;
  validateDeposit(request: DepositRequest): Promise<DepositValidationResult>;
  getDeposit(operationId: string): Promise<DepositOperation>;

  // Withdrawal operations
  executeWithdrawal(request: WithdrawalRequest): Promise<{ operationId: string; success: boolean }>;
  validateWithdrawal(request: WithdrawalRequest): Promise<WithdrawalValidationResult>;
  getWithdrawal(operationId: string): Promise<WithdrawalOperation>;
  approveWithdrawal(approvalRequest: WithdrawalApprovalRequest): Promise<WithdrawalOperation>;
  rejectWithdrawal(operationId: string, reason: string): Promise<WithdrawalOperation>;

  // Transfer operations
  executeTransfer(request: TransferRequest): Promise<{ operationId: string; success: boolean }>;
  validateTransfer(request: TransferRequest): Promise<TransferValidationResult>;
  getTransfer(operationId: string): Promise<TransferOperation>;

  // Reversal operations
  executeReversal(request: ReversalRequest): Promise<{ operationId: string; success: boolean }>;
  validateReversal(request: ReversalRequest): Promise<ReversalValidationResult>;
  getReversal(operationId: string): Promise<ReversalOperation>;

  // Refund operations
  executeRefund(request: RefundRequest): Promise<{ operationId: string; success: boolean }>;
  validateRefund(request: RefundRequest): Promise<RefundOperation>;
  getRefund(operationId: string): Promise<RefundOperation>;

  // General operations
  getOperation(operationId: string): Promise<WalletOperation>;
  queryOperations(filter: OperationFilter): Promise<OperationQueryResult>;
  getWalletBalance(walletId: string): Promise<WalletBalance>;
  checkBalance(walletId: string, amount: bigint): Promise<BalanceCheckResult>;
  checkOperationLimits(customerId: string, currency: string): Promise<WalletOperationLimits>;
  checkLimitViolations(
    customerId: string,
    operationType: WalletOperationType,
    amount: bigint,
    currency: string
  ): Promise<WalletOperationLimitCheckResult>;

  // Ledger operations
  getLedgerEntries(walletId: string, limit?: number): Promise<WalletLedgerEntry[]>;
  getOperationHistory(customerId: string, limit?: number): Promise<WalletOperation[]>;
}
