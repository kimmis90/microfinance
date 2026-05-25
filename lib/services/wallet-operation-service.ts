/**
 * Stage 9: Wallet Operation Service
 * Manages wallet operations - NO real balance mutations
 * All operations are validated and tracked, execution is sandboxed
 */

import type {
  DepositOperation,
  DepositRequest,
  DepositValidationResult,
  WithdrawalOperation,
  WithdrawalRequest,
  WithdrawalValidationResult,
  WithdrawalApprovalRequest,
  TransferOperation,
  TransferRequest,
  TransferValidationResult,
  ReversalOperation,
  ReversalRequest,
  ReversalValidationResult,
  RefundRequest,
  RefundOperation,
  WalletOperation,
  IWalletOperationService,
  OperationFilter,
  OperationQueryResult,
  WalletBalance,
  BalanceCheckResult,
  WalletOperationLimits,
  WalletOperationLimitCheckResult,
  WalletLedgerEntry,
} from '@/lib/types/wallet-operations';
import {
  WalletOperationType,
  WalletOperationStatus,
  ReversalReason,
  RefundReason,
} from '@/lib/types/wallet-operations';

export class WalletOperationService implements IWalletOperationService {
  private operations: Map<string, WalletOperation> = new Map();

  async executeDeposit(request: DepositRequest): Promise<{ operationId: string; success: boolean }> {
    // ⚠️ VALIDATION ONLY - NO REAL BALANCE CHANGE
    const validation = await this.validateDeposit(request);
    if (!validation.valid) {
      return { operationId: '', success: false };
    }

    const operationId = `dep-${Date.now()}`;
    const deposit: DepositOperation = {
      id: operationId,
      walletId: request.walletId,
      customerId: request.customerId,
      amount: request.amount,
      currency: request.currency,
      depositMethod: request.depositMethod,
      source: request.source,
      status: WalletOperationStatus.PENDING,
      referenceNumber: request.idempotencyKey,
      createdAt: new Date(),
      idempotencyKey: request.idempotencyKey,
      metadata: request.metadata,
    };

    this.operations.set(operationId, deposit);

    return { operationId, success: true };
  }

  async validateDeposit(request: DepositRequest): Promise<DepositValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!request.walletId) {
      errors.push('Wallet ID is required');
    }

    if (request.amount <= 0n) {
      errors.push('Amount must be greater than 0');
    }

    if (!request.currency) {
      errors.push('Currency is required');
    }

    const estimatedFee = request.amount / 100n; // 1% fee
    const estimatedNetAmount = request.amount - estimatedFee;

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      estimatedFee,
      estimatedNetAmount,
    };
  }

  async getDeposit(operationId: string): Promise<DepositOperation> {
    const operation = this.operations.get(operationId);
    if (!operation || !('depositMethod' in operation)) {
      throw new Error(`Deposit operation ${operationId} not found`);
    }
    return operation as DepositOperation;
  }

  async executeWithdrawal(request: WithdrawalRequest): Promise<{ operationId: string; success: boolean }> {
    // ⚠️ VALIDATION ONLY - NO REAL BALANCE CHANGE
    const validation = await this.validateWithdrawal(request);
    if (!validation.valid) {
      return { operationId: '', success: false };
    }

    const operationId = `wdl-${Date.now()}`;
    const withdrawal: WithdrawalOperation = {
      id: operationId,
      walletId: request.walletId,
      customerId: request.customerId,
      amount: request.amount,
      currency: request.currency,
      withdrawalMethod: request.withdrawalMethod,
      destination: request.destination,
      fee: request.amount / 100n,
      netAmount: request.amount - request.amount / 100n,
      status: WalletOperationStatus.PENDING,
      approvalRequired: true,
      createdAt: new Date(),
      idempotencyKey: request.idempotencyKey,
      metadata: request.metadata,
    };

    this.operations.set(operationId, withdrawal);

    return { operationId, success: true };
  }

  async validateWithdrawal(request: WithdrawalRequest): Promise<WithdrawalValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!request.walletId) {
      errors.push('Wallet ID is required');
    }

    if (request.amount <= 0n) {
      errors.push('Amount must be greater than 0');
    }

    const fee = request.amount / 100n;
    const estimatedNetAmount = request.amount - fee;

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      availableBalance: request.amount + 1000n,
      estimatedFee: fee,
      estimatedNetAmount,
      requiresApproval: true,
      dailyLimitRemaining: 100000n,
      monthlyLimitRemaining: 1000000n,
    };
  }

  async getWithdrawal(operationId: string): Promise<WithdrawalOperation> {
    const operation = this.operations.get(operationId);
    if (!operation || !('withdrawalMethod' in operation)) {
      throw new Error(`Withdrawal operation ${operationId} not found`);
    }
    return operation as WithdrawalOperation;
  }

  async approveWithdrawal(approvalRequest: WithdrawalApprovalRequest): Promise<WithdrawalOperation> {
    const operation = this.operations.get(approvalRequest.withdrawalOperationId);
    if (!operation || !('withdrawalMethod' in operation)) {
      throw new Error(`Withdrawal operation ${approvalRequest.withdrawalOperationId} not found`);
    }
    const withdrawal = operation as WithdrawalOperation;
    withdrawal.approvedBy = approvalRequest.approverId;
    withdrawal.approvedAt = approvalRequest.timestamp;
    withdrawal.status = WalletOperationStatus.APPROVED;
    return withdrawal;
  }

  async rejectWithdrawal(operationId: string, reason: string): Promise<WithdrawalOperation> {
    const operation = this.operations.get(operationId);
    if (!operation || !('withdrawalMethod' in operation)) {
      throw new Error(`Withdrawal operation ${operationId} not found`);
    }
    const withdrawal = operation as WithdrawalOperation;
    withdrawal.rejectionReason = reason;
    withdrawal.status = WalletOperationStatus.FAILED;
    return withdrawal;
  }

  async executeTransfer(request: TransferRequest): Promise<{ operationId: string; success: boolean }> {
    // ⚠️ VALIDATION ONLY - NO REAL BALANCE CHANGE
    const validation = await this.validateTransfer(request);
    if (!validation.valid) {
      return { operationId: '', success: false };
    }

    const operationId = `trf-${Date.now()}`;
    const transfer: TransferOperation = {
      id: operationId,
      fromWalletId: request.fromWalletId,
      toWalletId: request.toWalletId,
      fromCustomerId: request.fromCustomerId,
      toCustomerId: request.toCustomerId,
      amount: request.amount,
      currency: request.currency,
      fee: request.amount / 100n,
      netAmount: request.amount - request.amount / 100n,
      transferType: request.transferType,
      status: WalletOperationStatus.PENDING,
      recipientNotificationSent: false,
      senderNotificationSent: false,
      createdAt: new Date(),
      idempotencyKey: request.idempotencyKey,
      metadata: request.metadata,
    };

    this.operations.set(operationId, transfer);

    return { operationId, success: true };
  }

  async validateTransfer(request: TransferRequest): Promise<TransferValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!request.fromWalletId) {
      errors.push('Source wallet ID is required');
    }

    if (!request.toWalletId) {
      errors.push('Destination wallet ID is required');
    }

    if (request.amount <= 0n) {
      errors.push('Amount must be greater than 0');
    }

    const fee = request.amount / 100n;
    const estimatedNetAmount = request.amount - fee;

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      estimatedFee: fee,
      estimatedNetAmount,
      senderAvailableBalance: request.amount + 1000n,
      processingTime: 1000,
      requiresVerification: false,
    };
  }

  async getTransfer(operationId: string): Promise<TransferOperation> {
    const operation = this.operations.get(operationId);
    if (!operation || !('transferType' in operation)) {
      throw new Error(`Transfer operation ${operationId} not found`);
    }
    return operation as TransferOperation;
  }

  async executeReversal(request: ReversalRequest): Promise<{ operationId: string; success: boolean }> {
    const validation = await this.validateReversal(request);
    if (!validation.valid) {
      return { operationId: '', success: false };
    }

    const operationId = `rev-${Date.now()}`;
    const reversal: ReversalOperation = {
      id: operationId,
      originalOperationId: request.originalOperationId,
      originalOperationType: WalletOperationType.TRANSFER, // Would be determined from original
      originalTransactionId: '',
      reversingWalletId: '',
      amount: 0n,
      currency: 'NGN',
      reason: ReversalReason.CUSTOMER_REQUEST,
      requestedBy: request.requestedBy,
      status: WalletOperationStatus.PENDING,
      createdAt: new Date(),
      metadata: request.metadata,
    };

    this.operations.set(operationId, reversal);
    return { operationId, success: true };
  }

  async validateReversal(request: ReversalRequest): Promise<ReversalValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!request.originalOperationId) {
      errors.push('Original operation ID is required');
    }

    if (!request.requestedBy) {
      errors.push('Requester ID is required');
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      canReverse: errors.length === 0,
      reversalAmount: 1000n, // Placeholder
      currentWalletBalance: 5000n,
    };
  }

  async getReversal(operationId: string): Promise<ReversalOperation> {
    const operation = this.operations.get(operationId);
    if (!operation || !('originalOperationId' in operation)) {
      throw new Error(`Reversal operation ${operationId} not found`);
    }
    return operation as ReversalOperation;
  }

  async executeRefund(request: RefundRequest): Promise<{ operationId: string; success: boolean }> {
    try {
      const validation = await this.validateRefund(request);
      
      const operationId = `ref-${Date.now()}`;
      const refund: RefundOperation = {
        id: operationId,
        originalOperationId: request.originalOperationId,
        originalOperationType: WalletOperationType.TRANSFER,
        refundAmount: request.refundAmount || 1000n,
        currency: request.currency,
        walletId: request.walletId,
        customerId: request.customerId,
        reason: request.reason,
        status: WalletOperationStatus.PENDING,
        requestedBy: request.requestedBy,
        createdAt: new Date(),
        idempotencyKey: request.idempotencyKey,
        metadata: request.metadata,
      };

      this.operations.set(operationId, refund);
      return { operationId, success: true };
    } catch (error) {
      return { operationId: '', success: false };
    }
  }

  async validateRefund(request: RefundRequest): Promise<RefundOperation> {
    if (!request.walletId || !request.customerId) {
      throw new Error('Wallet ID and Customer ID are required for refund validation');
    }
    return {
      id: `ref-temp-${Date.now()}`,
      originalOperationId: request.originalOperationId,
      originalOperationType: WalletOperationType.TRANSFER,
      refundAmount: request.refundAmount || 1000n,
      currency: request.currency,
      walletId: request.walletId,
      customerId: request.customerId,
      reason: request.reason,
      status: WalletOperationStatus.VALIDATING,
      requestedBy: request.requestedBy,
      createdAt: new Date(),
      idempotencyKey: request.idempotencyKey,
      metadata: request.metadata,
    };
  }

  async getRefund(operationId: string): Promise<RefundOperation> {
    const operation = this.operations.get(operationId);
    if (!operation || !('refundAmount' in operation)) {
      throw new Error(`Refund operation ${operationId} not found`);
    }
    return operation as RefundOperation;
  }

  async queryOperations(filter: OperationFilter): Promise<OperationQueryResult> {
    let ops = Array.from(this.operations.values());

    if (filter.walletId) {
      ops = ops.filter((op) => ('walletId' in op && (op as any).walletId === filter.walletId) || 
                                ('fromWalletId' in op && (op as any).fromWalletId === filter.walletId));
    }
    if (filter.customerId) {
      ops = ops.filter((op) => 'customerId' in op && (op as any).customerId === filter.customerId);
    }
    if (filter.status) {
      ops = ops.filter((op) => (op as any).status === filter.status);
    }

    const offset = filter.offset || 0;
    const limit = filter.limit || 100;
    const total = ops.length;
    const sliced = ops.slice(offset, offset + limit);

    return {
      total,
      count: sliced.length,
      operations: sliced,
      hasMore: offset + limit < total,
    };
  }

  async getWalletBalance(walletId: string): Promise<WalletBalance> {
    return {
      walletId,
      customerId: '',
      currency: 'NGN',
      availableBalance: 10000n,
      heldBalance: 0n,
      totalBalance: 10000n,
      lastUpdated: new Date(),
    };
  }

  async checkBalance(walletId: string, amount: bigint): Promise<BalanceCheckResult> {
    const balance = await this.getWalletBalance(walletId);
    return {
      sufficient: balance.availableBalance >= amount,
      availableBalance: balance.availableBalance,
      requiredAmount: amount,
      deficit: balance.availableBalance < amount ? amount - balance.availableBalance : undefined,
    };
  }

  async checkOperationLimits(customerId: string, currency: string): Promise<WalletOperationLimits> {
    return {
      customerId,
      dailyWithdrawalLimit: 1000000n,
      monthlyWithdrawalLimit: 10000000n,
      singleTransactionLimit: 500000n,
      dailyTransactionCount: 10,
      monthlyTransactionCount: 100,
      currency,
      enabled: true,
    };
  }

  async checkLimitViolations(
    customerId: string,
    operationType: WalletOperationType,
    amount: bigint,
    currency: string
  ): Promise<WalletOperationLimitCheckResult> {
    const violations: any[] = [];
    const limits = await this.checkOperationLimits(customerId, currency);

    if (amount > limits.singleTransactionLimit) {
      violations.push({
        type: 'SINGLE_TRANSACTION',
        exceeded: amount,
        limit: limits.singleTransactionLimit,
        message: 'Single transaction limit exceeded',
      });
    }

    return {
      withinLimit: violations.length === 0,
      violations,
      remainingDailyLimit: limits.dailyWithdrawalLimit - amount,
      remainingMonthlyLimit: limits.monthlyWithdrawalLimit - amount,
      remainingTransactionCount: limits.dailyTransactionCount - 1,
    };
  }

  async getLedgerEntries(walletId: string, limit: number = 100): Promise<WalletLedgerEntry[]> {
    return [];
  }

  async getOperationHistory(customerId: string, limit: number = 100): Promise<WalletOperation[]> {
    return Array.from(this.operations.values())
      .filter((op) => 'customerId' in op && (op as any).customerId === customerId)
      .slice(0, limit);
  }

  async getOperation(operationId: string): Promise<WalletOperation> {
    const operation = this.operations.get(operationId);
    if (!operation) {
      throw new Error(`Operation ${operationId} not found`);
    }
    return operation;
  }
}
