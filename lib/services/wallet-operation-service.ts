/**
 * Stage 9: Wallet Operation Service
 * Manages wallet operations - NO real balance mutations
 * All operations are validated and tracked, execution is sandboxed
 */

import type {
  WalletOperationType,
  WalletOperationStatus,
  DepositOperation,
  DepositRequest,
  DepositValidationResult,
  WithdrawalOperation,
  WithdrawalRequest,
  WithdrawalValidationResult,
  TransferOperation,
  TransferRequest,
  TransferValidationResult,
  ReversalOperation,
  RefundRequest,
  WalletOperation,
  IWalletOperationService,
  OperationFilter,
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

  async executeReversal(request: RefundRequest): Promise<{ operationId: string; success: boolean }> {
    const operationId = `rev-${Date.now()}`;

    // Mark operation as reversed
    const originalOp = Array.from(this.operations.values()).find(
      (op) => op.metadata?.originalTransactionId === request.originalTransactionId
    );

    if (originalOp) {
      const reversal: ReversalOperation = {
        id: operationId,
        walletId: request.walletId,
        customerId: request.customerId,
        amount: request.amount,
        currency: request.currency,
        operationType: originalOp.operationType as WalletOperationType,
        transactionType: 'REFUND' as any,
        status: WalletOperationStatus.PENDING,
        createdAt: new Date(),
        idempotencyKey: request.idempotencyKey,
        originalTransactionId: request.originalTransactionId,
        originalOperationType: originalOp.operationType as WalletOperationType,
        reversalReason: request.reason as any,
        reversalInitiator: 'ADMIN',
        metadata: request.metadata,
      };

      this.operations.set(operationId, reversal as any);
      return { operationId, success: true };
    }

    return { operationId: '', success: false };
  }

  async getOperation(operationId: string): Promise<WalletOperation> {
    const operation = this.operations.get(operationId);
    if (!operation) {
      throw new Error(`Operation ${operationId} not found`);
    }
    return operation;
  }

  async listOperations(walletId: string, filter?: OperationFilter): Promise<WalletOperation[]> {
    let ops = Array.from(this.operations.values()).filter((op) => op.walletId === walletId);

    if (filter?.operationType) {
      ops = ops.filter((op) => op.operationType === filter.operationType);
    }
    if (filter?.status) {
      ops = ops.filter((op) => op.status === filter.status);
    }
    if (filter?.createdAfter) {
      ops = ops.filter((op) => op.createdAt >= filter.createdAfter!);
    }
    if (filter?.createdBefore) {
      ops = ops.filter((op) => op.createdAt <= filter.createdBefore!);
    }

    const offset = filter?.offset || 0;
    const limit = filter?.limit || 100;
    return ops.slice(offset, offset + limit);
  }
}
