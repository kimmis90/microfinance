import { TransactionRecord, TransactionState, isValidStateTransition, getValidNextStates, TransactionType } from '@/lib/types/transaction';
import { ITransactionRepository } from '@/lib/repositories/transaction-repository';
import { transactionRepository } from '@/lib/services/persistence-context';
import { logProviderEvent, logProviderError } from '@/lib/logger';

export class TransactionStateMachine {
  private repository: ITransactionRepository;

  constructor(repository?: ITransactionRepository) {
    this.repository = repository ?? transactionRepository;
  }

  async transitionState(transactionId: string, newState: TransactionState, reason?: string): Promise<TransactionRecord> {
    const transaction = await this.repository.findById(transactionId);
    if (!transaction) {
      logProviderError('TRANSACTION', 'state.notfound', { transactionId });
      throw new Error(`Transaction not found: ${transactionId}`);
    }

    if (!isValidStateTransition(transaction.state, newState)) {
      const validStates = getValidNextStates(transaction.state);
      logProviderError('TRANSACTION', 'state.invalid', {
        transactionId,
        currentState: transaction.state,
        attemptedState: newState,
        validStates,
      });
      throw new Error(`Invalid state transition: ${transaction.state} -> ${newState}`);
    }

    logProviderEvent('TRANSACTION', 'state.transition', {
      transactionId,
      from: transaction.state,
      to: newState,
      reason,
    });

    return this.repository.updateState(transactionId, newState, reason);
  }

  async createTransaction(
    reference: string,
    type: TransactionType,
    amount: bigint,
    currency: string,
    customerId?: string,
    provider?: string,
    metadata?: Record<string, unknown>,
  ): Promise<TransactionRecord> {
    logProviderEvent('TRANSACTION', 'created', {
      reference,
      type,
      amount,
      currency,
      customerId,
      provider,
    });

    return this.repository.create({
      reference,
      state: TransactionState.CREATED,
      type,
      amount,
      currency,
      customerId,
      provider,
      retryCount: 0,
      metadata,
    });
  }

  async markPending(transactionId: string): Promise<TransactionRecord> {
    return this.transitionState(transactionId, TransactionState.PENDING, 'Provider handoff');
  }

  async markSuccess(transactionId: string): Promise<TransactionRecord> {
    return this.transitionState(transactionId, TransactionState.SUCCESS, 'Provider confirmed');
  }

  async markFailed(transactionId: string, reason?: string): Promise<TransactionRecord> {
    return this.transitionState(transactionId, TransactionState.FAILED, reason ?? 'Provider failed');
  }

  async markCancelled(transactionId: string, reason?: string): Promise<TransactionRecord> {
    return this.transitionState(transactionId, TransactionState.CANCELLED, reason ?? 'User cancelled');
  }

  async markReversed(transactionId: string, reason?: string): Promise<TransactionRecord> {
    return this.transitionState(transactionId, TransactionState.REVERSED, reason ?? 'Reversal processed');
  }

  async incrementRetry(transactionId: string): Promise<void> {
    return this.repository.incrementRetryCount(transactionId);
  }

  getValidTransitions(currentState: TransactionState): TransactionState[] {
    return getValidNextStates(currentState);
  }
}

export default TransactionStateMachine;
