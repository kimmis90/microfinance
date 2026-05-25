/**
 * Stage 9: Sandbox Execution Mode
 * Mock execution provider, simulated results, internal fake settlement flow
 * Safe testing environment - NO real financial transactions
 */

// =============================================================================
// Sandbox Mode Configuration
// =============================================================================

export interface SandboxConfig {
  enabled: boolean;
  sandboxId: string;
  environment: SandboxEnvironment;
  mockDataProvider: MockDataProvider;
  responseDelay: number; // milliseconds
  simulateNetworkErrors: boolean;
  simulateTimeouts: boolean;
  defaultSuccessRate: number; // 0-100
  seedData?: SandboxSeedData;
}

export enum SandboxEnvironment {
  DEVELOPMENT = 'DEVELOPMENT',
  TESTING = 'TESTING',
  STAGING = 'STAGING',
  DEMO = 'DEMO',
}

export interface MockDataProvider {
  providerType: MockProviderType;
  config: Record<string, unknown>;
  dataSource?: string;
}

export enum MockProviderType {
  IN_MEMORY = 'IN_MEMORY',
  DATABASE = 'DATABASE',
  FILE = 'FILE',
  API = 'API',
  CUSTOM = 'CUSTOM',
}

export interface SandboxSeedData {
  customers: SandboxCustomer[];
  wallets: SandboxWallet[];
  transactions: SandboxTransaction[];
  providers: SandboxProvider[];
}

export interface SandboxCustomer {
  id: string;
  externalId: string;
  name: string;
  email: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  kycStatus: 'APPROVED' | 'PENDING' | 'REJECTED';
}

export interface SandboxWallet {
  id: string;
  customerId: string;
  currency: string;
  initialBalance: bigint;
  metadata?: Record<string, unknown>;
}

export interface SandboxTransaction {
  id: string;
  type: 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER';
  amount: bigint;
  status: 'COMPLETED' | 'FAILED' | 'PENDING';
  timestamp: Date;
}

export interface SandboxProvider {
  id: string;
  name: string;
  type: 'PAYMENT' | 'SETTLEMENT' | 'BANK';
  simulationBehavior: SimulationBehavior;
}

// =============================================================================
// Mock Execution Provider
// =============================================================================

export interface IMockExecutionProvider {
  processDeposit(request: MockDepositRequest): Promise<SimulatedTransactionResult>;
  processWithdrawal(request: MockWithdrawalRequest): Promise<SimulatedTransactionResult>;
  processTransfer(request: MockTransferRequest): Promise<SimulatedTransactionResult>;
  processPayment(request: MockPaymentRequest): Promise<SimulatedTransactionResult>;
  processSettlement(request: MockSettlementRequest): Promise<MockSettlementResult>;
  getAccountBalance(accountId: string): Promise<bigint>;
  queryTransaction(transactionId: string): Promise<SimulationStatus>;
}

export interface MockExecutionProvider implements IMockExecutionProvider {
  id: string;
  name: string;
  enabled: boolean;
  simulationBehavior: SimulationBehavior;
  mockDataStore: Map<string, unknown>;
  config: Record<string, unknown>;
}

export interface SimulationBehavior {
  successRate: number; // 0-100
  avgProcessingTime: number; // milliseconds
  maxProcessingTime: number; // milliseconds
  canSimulateFailures: boolean;
  failureScenarios: FailureScenario[];
  responsePatterns: ResponsePattern[];
}

export interface FailureScenario {
  id: string;
  name: string;
  errorCode: string;
  errorMessage: string;
  probability: number; // 0-1
  retryable: boolean;
}

export interface ResponsePattern {
  id: string;
  name: string;
  pattern: ResponsePatternType;
  config: Record<string, unknown>;
}

export enum ResponsePatternType {
  IMMEDIATE = 'IMMEDIATE',
  DELAYED = 'DELAYED',
  TIMEOUT = 'TIMEOUT',
  PARTIAL_SUCCESS = 'PARTIAL_SUCCESS',
  DUPLICATE = 'DUPLICATE',
}

// =============================================================================
// Mock Execution Requests & Responses
// =============================================================================

export interface MockDepositRequest {
  walletId: string;
  customerId: string;
  amount: bigint;
  currency: string;
  provider: string;
  method?: string;
  idempotencyKey: string;
  metadata?: Record<string, unknown>;
  shouldFail?: boolean;
  failureReason?: string;
}

export interface MockWithdrawalRequest {
  walletId: string;
  customerId: string;
  amount: bigint;
  currency: string;
  destination: string;
  provider: string;
  method?: string;
  idempotencyKey: string;
  metadata?: Record<string, unknown>;
  shouldFail?: boolean;
  failureReason?: string;
}

export interface MockTransferRequest {
  fromWalletId: string;
  toWalletId: string;
  amount: bigint;
  currency: string;
  provider: string;
  idempotencyKey: string;
  metadata?: Record<string, unknown>;
  shouldFail?: boolean;
  failureReason?: string;
}

export interface MockPaymentRequest {
  walletId: string;
  customerId: string;
  amount: bigint;
  currency: string;
  paymentMethod: string;
  provider: string;
  idempotencyKey: string;
  metadata?: Record<string, unknown>;
  shouldFail?: boolean;
  failureReason?: string;
}

export interface MockSettlementRequest {
  batchId: string;
  provider: string;
  transactions: MockSettlementTransaction[];
  totalAmount: bigint;
  currency: string;
  metadata?: Record<string, unknown>;
}

export interface MockSettlementTransaction {
  id: string;
  type: 'INBOUND' | 'OUTBOUND';
  amount: bigint;
  reference: string;
}

// =============================================================================
// Simulated Transaction Results
// =============================================================================

export interface MockTransactionResult {
  id: string;
  transactionId: string;
  status: MockTransactionStatus;
  statusCode: string;
  statusMessage: string;
  amount: bigint;
  fee: bigint;
  netAmount: bigint;
  currency: string;
  processedAt: Date;
  provider: string;
  providerTransactionId: string;
  metadata?: Record<string, unknown>;
  simulationDetails?: SimulationDetails;
}

export enum MockTransactionStatus {
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  PENDING = 'PENDING',
  TIMEOUT = 'TIMEOUT',
  PARTIALLY_SUCCESS = 'PARTIALLY_SUCCESS',
}

export interface SimulatedTransactionResult {
  id: string;
  transactionId: string;
  executionId: string;
  status: SimulationStatus;
  statusCode: string;
  message: string;
  amount: bigint;
  currency: string;
  processedAt: Date;
  originalRequest?: Record<string, unknown>;
  simulatedResponse: MockResponse;
  metrics: {
    processingTimeMs: number;
    retryCount: number;
  };
  errors: SimulationError[];
  metadata?: Record<string, unknown>;
}

export enum SimulationStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  PENDING_SETTLEMENT = 'PENDING_SETTLEMENT',
  SETTLED = 'SETTLED',
}

export interface MockResponse {
  success: boolean;
  code: string;
  message: string;
  data?: Record<string, unknown>;
  timestamp: Date;
  requestId?: string;
  metadata?: Record<string, unknown>;
}

export interface SimulationError {
  code: string;
  message: string;
  severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
  recoverable: boolean;
  timestamp?: Date;
  context?: Record<string, unknown>;
}

export interface SimulationDetails {
  simulationId: string;
  scenario: string;
  actualProcessingTime: number;
  delayApplied: number;
  failureScenario?: FailureScenario;
  responsePattern?: ResponsePatternType;
}

export interface MockSettlementResult {
  id: string;
  batchId: string;
  status: MockSettlementStatus;
  statusCode: string;
  statusMessage: string;
  totalProcessed: number;
  successCount: number;
  failureCount: number;
  totalAmount: bigint;
  fees: bigint;
  netAmount: bigint;
  settlementId: string;
  settlementDate: Date;
  metadata?: Record<string, unknown>;
  simulationDetails?: SimulationDetails;
}

export enum MockSettlementStatus {
  SUCCESS = 'SUCCESS',
  PARTIAL_SUCCESS = 'PARTIAL_SUCCESS',
  FAILED = 'FAILED',
}

// =============================================================================
// Fake Settlement Flow
// =============================================================================

export interface FakeSettlementFlow {
  id: string;
  batchId: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  completedAt?: Date;
  transactions: FakeSettlementTransaction[];
  totalAmount: bigint;
  fees: bigint;
  netAmount: bigint;
  metadata?: Record<string, unknown>;
}

// =============================================================================
// Sandbox Transaction Ledger
// =============================================================================

export interface SandboxTransactionLedger {
  id: string;
  sandboxId: string;
  transactionId: string;
  walletId: string;
  operationType: 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER' | 'FEE';
  debit: bigint;
  credit: bigint;
  balance: bigint;
  currency: string;
  status: 'COMPLETED' | 'FAILED' | 'PENDING';
  timestamp: Date;
  source: 'REAL' | 'SIMULATED';
  metadata?: Record<string, unknown>;
}

export interface SandboxBalanceSnapshot {
  walletId: string;
  balance: bigint;
  currency: string;
  timestamp: Date;
  history: SandboxTransactionLedger[];
}

// =============================================================================
// Fake Settlement Flow
// =============================================================================

export interface FakeSettlementBatch {
  id: string;
  sandboxId: string;
  batchDate: Date;
  provider: string;
  currency: string;
  transactions: FakeSettlementTransaction[];
  totalInbound: bigint;
  totalOutbound: bigint;
  totalFees: bigint;
  netAmount: bigint;
  status: 'PENDING' | 'SETTLED' | 'FAILED';
  settledAt?: Date;
  reconciliationStatus: 'PENDING' | 'MATCHED' | 'MISMATCHED';
}

export interface FakeSettlementTransaction {
  id: string;
  transactionId: string;
  walletId: string;
  type: 'INBOUND' | 'OUTBOUND';
  amount: bigint;
  fee: bigint;
  netAmount: bigint;
  status: 'INCLUDED' | 'EXCLUDED' | 'FAILED';
}

// =============================================================================
// Sandbox Testing Utilities
// =============================================================================

export interface SandboxTestScenario {
  id: string;
  name: string;
  description?: string;
  setup: TestScenarioSetup;
  steps: TestScenarioStep[];
  expectations: TestExpectation[];
  createdAt: Date;
}

export interface TestScenarioSetup {
  initialData: SandboxSeedData;
  configuration: SandboxConfig;
  mockProviderBehavior?: SimulationBehavior;
}

export interface TestScenarioStep {
  id: string;
  description: string;
  action: TestAction;
  parameters: Record<string, unknown>;
  expectedDuration?: number;
}

export interface TestAction {
  type:
    | 'DEPOSIT'
    | 'WITHDRAWAL'
    | 'TRANSFER'
    | 'SETTLEMENT'
    | 'RECONCILIATION'
    | 'SYSTEM_ACTION'
    | 'VERIFY_STATE';
  payload: Record<string, unknown>;
}

export interface TestExpectation {
  description: string;
  assertion: (result: MockTransactionResult | FakeSettlementBatch) => boolean;
  failureMessage?: string;
}

export interface SandboxTestResult {
  scenarioId: string;
  scenarioName: string;
  passed: boolean;
  executionTime: number;
  stepResults: StepResult[];
  failedExpectations: string[];
  timestamp: Date;
}

export interface StepResult {
  stepId: string;
  description: string;
  success: boolean;
  result?: MockTransactionResult | FakeSettlementBatch;
  error?: string;
  duration: number;
}

// =============================================================================
// Sandbox State Management
// =============================================================================

export interface SandboxStateSnapshot {
  sandboxId: string;
  timestamp: Date;
  walletBalances: Record<string, bigint>;
  transactionLog: SandboxTransactionLedger[];
  settlementBatches: FakeSettlementBatch[];
  errors: SandboxError[];
  metadata?: Record<string, unknown>;
}

export interface SandboxError {
  id: string;
  code: string;
  message: string;
  timestamp: Date;
  context?: Record<string, unknown>;
}

// =============================================================================
// Sandbox Monitoring & Debugging
// =============================================================================

export interface SandboxExecutionTrace {
  traceId: string;
  sandboxId: string;
  transactionId: string;
  steps: ExecutionStep[];
  startTime: Date;
  endTime: Date;
  duration: number;
  success: boolean;
  metadata?: Record<string, unknown>;
}

export interface ExecutionStep {
  id: string;
  stage: string;
  status: 'STARTED' | 'COMPLETED' | 'FAILED';
  startTime: Date;
  endTime?: Date;
  duration?: number;
  input?: Record<string, unknown>;
  output?: Record<string, unknown>;
  error?: string;
}

// =============================================================================
// Helper Functions
// =============================================================================

export function generateMockTransactionId(prefix: string = 'MOCK'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export function shouldSimulateFailure(successRate: number): boolean {
  return Math.random() * 100 > successRate;
}

export function calculateMockProcessingTime(
  behavior: SimulationBehavior,
  addDelay: boolean = false
): number {
  const baseTime = behavior.avgProcessingTime + Math.random() * 100;
  const max = Math.min(baseTime, behavior.maxProcessingTime);

  if (addDelay) {
    return max + Math.random() * 1000;
  }

  return max;
}

export function isSandboxMode(config: SandboxConfig): boolean {
  return config.enabled && config.environment !== SandboxEnvironment.STAGING;
}

export function canReuseMockResult(sourceType: 'REAL' | 'SIMULATED', targetMode: SandboxEnvironment): boolean {
  if (sourceType === 'REAL') return targetMode === SandboxEnvironment.STAGING;
  return true;
}

export function createSimulatedResult(
  transactionId: string,
  executionId: string,
  status: SimulationStatus,
  response: MockResponse
): SimulatedTransactionResult {
  return {
    id: `sim-${Date.now()}`,
    transactionId,
    executionId,
    status,
    statusCode: response.code,
    message: response.message,
    amount: BigInt(0),
    currency: 'USD',
    processedAt: new Date(),
    simulatedResponse: response,
    metrics: {
      processingTimeMs: 0,
      retryCount: 0,
    },
    errors: [],
  };
}

export function createMockResponse(success: boolean, code: string, message: string): MockResponse {
  return {
    success,
    code,
    message,
    timestamp: new Date(),
    data: {},
  };
}

export function createFakeSettlementFlow(batchId: string): FakeSettlementFlow {
  return {
    id: `settlement-${Date.now()}`,
    batchId,
    status: 'PENDING',
    transactions: [],
    totalAmount: BigInt(0),
    fees: BigInt(0),
    netAmount: BigInt(0),
  };
}

export function getSimulatedProcessingTime(baseTime: number, addDelay: boolean = false): number {
  if (addDelay) {
    return baseTime + Math.random() * 1000;
  }
  return baseTime;
}

export function isSandboxEnabled(config: SandboxConfig): boolean {
  return config.enabled;
}

export function createSandboxConfiguration(): SandboxConfig {
  return {
    enabled: true,
    sandboxId: `sandbox-${Date.now()}`,
    environment: SandboxEnvironment.DEVELOPMENT,
    mockDataProvider: {
      providerType: MockProviderType.IN_MEMORY,
      config: {},
    },
    responseDelay: 500,
    simulateNetworkErrors: false,
    simulateTimeouts: false,
    defaultSuccessRate: 90,
  };
}
