/**
 * Stage 9: Sandbox Execution Provider
 * Mock execution provider for safe testing
 * NEVER enables real transaction processing
 */

import type {
  IMockExecutionProvider,
  MockDepositRequest,
  MockWithdrawalRequest,
  MockTransferRequest,
  MockPaymentRequest,
  MockSettlementRequest,
  MockSettlementResult,
  SimulatedTransactionResult,
  FakeSettlementFlow,
  MockResponse,
} from '@/lib/types/sandbox-execution';
import {
  SimulationStatus,
  createSimulatedResult,
  createMockResponse,
  createFakeSettlementFlow,
  shouldSimulateFailure,
  getSimulatedProcessingTime,
  isSandboxEnabled,
  createSandboxConfiguration,
  MockSettlementStatus,
} from '@/lib/types/sandbox-execution';

export class SandboxExecutionProvider implements IMockExecutionProvider {
  private transactions: Map<string, SimulatedTransactionResult> = new Map();
  private settlements: Map<string, FakeSettlementFlow> = new Map();
  private readonly failureRate = 0.1; // 10% failure rate for testing
  private readonly baseProcessingTime = 500; // milliseconds

  async processDeposit(request: MockDepositRequest): Promise<SimulatedTransactionResult> {
    const executionId = `exec-${Date.now()}`;
    const transactionId = `txn-${Date.now()}`;

    // Simulate processing delay
    const processingTime = getSimulatedProcessingTime(this.baseProcessingTime, true);
    await this.sleep(processingTime);

    let status: SimulationStatus = SimulationStatus.COMPLETED;
    let response: MockResponse;

    if (request.shouldFail || shouldSimulateFailure(this.failureRate)) {
      status = SimulationStatus.FAILED;
      response = createMockResponse(false, 'DEPOSIT_FAILED', request.failureReason || 'Simulated deposit failure');
    } else {
      response = createMockResponse(true, 'DEPOSIT_SUCCESS', 'Deposit processed successfully');
      response.data = {
        transactionId,
        amount: request.amount,
        currency: request.currency,
        method: request.method,
        timestamp: new Date().toISOString(),
      };
    }

    const result = createSimulatedResult(transactionId, executionId, status, response);
    result.originalRequest = request as unknown as Record<string, unknown>;
    result.metrics.processingTimeMs = processingTime;

    this.transactions.set(executionId, result);
    return result;
  }

  async processWithdrawal(request: MockWithdrawalRequest): Promise<SimulatedTransactionResult> {
    const executionId = `exec-${Date.now()}`;
    const transactionId = `txn-${Date.now()}`;

    const processingTime = getSimulatedProcessingTime(this.baseProcessingTime, true);
    await this.sleep(processingTime);

    let status: SimulationStatus = SimulationStatus.PENDING_SETTLEMENT;
    let response: MockResponse;

    if (request.shouldFail || shouldSimulateFailure(this.failureRate)) {
      status = SimulationStatus.FAILED;
      response = createMockResponse(false, 'WITHDRAWAL_FAILED', request.failureReason || 'Simulated withdrawal failure');
    } else {
      response = createMockResponse(true, 'WITHDRAWAL_SUCCESS', 'Withdrawal request accepted');
      response.data = {
        transactionId,
        amount: request.amount,
        currency: request.currency,
        method: request.method,
        destination: request.destination,
        estimatedSettlementTime: '1-2 business days',
      };
    }

    const result = createSimulatedResult(transactionId, executionId, status, response);
    result.originalRequest = request as unknown as Record<string, unknown>;
    result.metrics.processingTimeMs = processingTime;

    this.transactions.set(executionId, result);
    return result;
  }

  async processTransfer(request: MockTransferRequest): Promise<SimulatedTransactionResult> {
    const executionId = `exec-${Date.now()}`;
    const transactionId = `txn-${Date.now()}`;

    const processingTime = getSimulatedProcessingTime(this.baseProcessingTime, true);
    await this.sleep(processingTime);

    let status: SimulationStatus = SimulationStatus.COMPLETED;
    let response: MockResponse;

    if (request.shouldFail || shouldSimulateFailure(this.failureRate)) {
      status = SimulationStatus.FAILED;
      response = createMockResponse(false, 'TRANSFER_FAILED', request.failureReason || 'Simulated transfer failure');
    } else {
      response = createMockResponse(true, 'TRANSFER_SUCCESS', 'Transfer completed successfully');
      response.data = {
        transactionId,
        fromWalletId: request.fromWalletId,
        toWalletId: request.toWalletId,
        amount: request.amount,
        currency: request.currency,
        timestamp: new Date().toISOString(),
      };
    }

    const result = createSimulatedResult(transactionId, executionId, status, response);
    result.originalRequest = request as unknown as Record<string, unknown>;
    result.metrics.processingTimeMs = processingTime;

    this.transactions.set(executionId, result);
    return result;
  }

  async processPayment(request: MockPaymentRequest): Promise<SimulatedTransactionResult> {
    const executionId = `exec-${Date.now()}`;
    const transactionId = `txn-${Date.now()}`;

    const processingTime = getSimulatedProcessingTime(this.baseProcessingTime, true);
    await this.sleep(processingTime);

    let status: SimulationStatus = SimulationStatus.COMPLETED;
    let response: MockResponse;

    if (request.shouldFail || shouldSimulateFailure(this.failureRate)) {
      status = SimulationStatus.FAILED;
      response = createMockResponse(false, 'PAYMENT_FAILED', request.failureReason || 'Simulated payment failure');
    } else {
      response = createMockResponse(true, 'PAYMENT_SUCCESS', 'Payment processed successfully');
      response.data = {
        transactionId,
        amount: request.amount,
        currency: request.currency,
        method: request.paymentMethod,
        timestamp: new Date().toISOString(),
      };
    }

    const result = createSimulatedResult(transactionId, executionId, status, response);
    result.originalRequest = request as unknown as Record<string, unknown>;
    result.metrics.processingTimeMs = processingTime;

    this.transactions.set(executionId, result);
    return result;
  }

  async processSettlement(request: MockSettlementRequest): Promise<MockSettlementResult> {
    const settlement = createFakeSettlementFlow(request.batchId);

    // Simulate settlement processing
    await this.sleep(1000);

    const successCount = request.transactions.filter(() => !shouldSimulateFailure(this.failureRate)).length;
    const failureCount = request.transactions.length - successCount;

    const result: MockSettlementResult = {
      id: `settlement-${Date.now()}`,
      batchId: request.batchId,
      status: failureCount === 0 ? MockSettlementStatus.SUCCESS : MockSettlementStatus.PARTIAL_SUCCESS,
      statusCode: 'SETTLEMENT_PROCESSED',
      statusMessage: 'Settlement processed successfully',
      totalProcessed: request.transactions.length,
      successCount,
      failureCount,
      totalAmount: request.totalAmount,
      fees: BigInt(0),
      netAmount: request.totalAmount,
      settlementId: settlement.id,
      settlementDate: new Date(),
    };

    this.settlements.set(settlement.id, settlement);
    return result;
  }

  async getAccountBalance(accountId: string): Promise<bigint> {
    // Sandbox mock implementation - returns a random balance
    return BigInt(Math.floor(Math.random() * 1000000) * 100);
  }

  async queryTransaction(transactionId: string): Promise<SimulationStatus> {
    const result = Array.from(this.transactions.values()).find((t) => t.transactionId === transactionId);
    return result?.status || SimulationStatus.FAILED;
  }

  async executeSettlement(batchId: string): Promise<FakeSettlementFlow> {
    const settlement = createFakeSettlementFlow(batchId);
    settlement.status = 'IN_PROGRESS';

    // Simulate settlement processing
    await this.sleep(1000);

    settlement.status = 'COMPLETED';
    settlement.completedAt = new Date();

    this.settlements.set(settlement.id, settlement);
    return settlement;
  }

  async getTransactionStatus(transactionId: string): Promise<SimulationStatus> {
    const result = Array.from(this.transactions.values()).find((t) => t.transactionId === transactionId);
    return result?.status || SimulationStatus.FAILED;
  }

  async simulateFailure(transactionId: string, reason: string): Promise<void> {
    const result = Array.from(this.transactions.values()).find((t) => t.transactionId === transactionId);
    if (result) {
      result.status = SimulationStatus.FAILED;
      result.simulatedResponse.success = false;
      result.errors.push({
        code: 'SIMULATED_FAILURE',
        message: reason,
        severity: 'ERROR',
        recoverable: false,
      });
    }
  }

  async resetProvider(): Promise<void> {
    this.transactions.clear();
    this.settlements.clear();
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
