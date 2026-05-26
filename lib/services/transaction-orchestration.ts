import { ITransactionRepository } from '@/lib/repositories/transaction-repository';
import { ILedgerRepository } from '@/lib/repositories/ledger-repository';
import { IWalletRepository, WalletRepository } from '@/lib/repositories/wallet-repository';
import { IAuditRepository } from '@/lib/repositories/audit-repository';
import { auditRepository, ledgerRepository, transactionRepository } from '@/lib/services/persistence-context';
import { logProviderEvent } from '@/lib/logger';
import { AuditEventType, generateTraceId, generateAuditEventId } from '@/lib/types/audit';
import { eventStore } from '@/lib/services/event-store';

export interface TransactionOrchestrationIntent {
  transactionId: string;
  reference: string;
  amount: bigint;
  currency: string;
  customerId?: string;
  provider?: string;
  metadata?: Record<string, unknown>;
}

export interface OrchestrationRollbackPlan {
  transactionId: string;
  steps: RollbackStep[];
  createdAt: Date;
}

export interface RollbackStep {
  stepId: string;
  action: string;
  reference: string;
  reason?: string;
  rollbackable: boolean;
}

export class TransactionOrchestration {
  private transactionRepository: ITransactionRepository;
  private ledgerRepository: ILedgerRepository;
  private walletRepository: IWalletRepository;
  private auditRepository: IAuditRepository;

  constructor(
    transactionRepo?: ITransactionRepository,
    ledgerRepo?: ILedgerRepository,
    walletRepo?: IWalletRepository,
    auditRepo?: IAuditRepository,
  ) {
    this.transactionRepository = transactionRepo ?? transactionRepository;
    this.ledgerRepository = ledgerRepo ?? ledgerRepository;
    this.walletRepository = walletRepo ?? new WalletRepository();
    this.auditRepository = auditRepo ?? auditRepository;
  }

  async prepareOrchestration(intent: TransactionOrchestrationIntent): Promise<{ traceId: string; rollbackPlan: OrchestrationRollbackPlan }> {
    const traceId = generateTraceId('orchestration');

    logProviderEvent('ORCHESTRATION', 'prepare', {
      transactionId: intent.transactionId,
      reference: intent.reference,
      amount: intent.amount,
      currency: intent.currency,
      traceId,
    });

    const rollbackPlan: OrchestrationRollbackPlan = {
      transactionId: intent.transactionId,
      steps: [],
      createdAt: new Date(),
    };

    // Preparation steps are scaffolds only. No actual mutations yet.
    rollbackPlan.steps.push({
      stepId: 'validate-transaction',
      action: 'validate_transaction_data',
      reference: intent.reference,
      rollbackable: false,
    });

    rollbackPlan.steps.push({
      stepId: 'check-wallet-balance',
      action: 'check_wallet_balance',
      reference: intent.reference,
      rollbackable: false,
    });

    rollbackPlan.steps.push({
      stepId: 'prepare-ledger-entry',
      action: 'prepare_ledger_entry',
      reference: intent.reference,
      rollbackable: true,
    });

    rollbackPlan.steps.push({
      stepId: 'prepare-mutation',
      action: 'prepare_balance_mutation',
      reference: intent.reference,
      rollbackable: true,
    });

    if (!rollbackPlan.steps.length) {
      logProviderEvent('ORCHESTRATION', 'prepare.empty_rollback_plan', { transactionId: intent.transactionId });
    }

    await this.auditRepository.recordEvent({
      id: generateAuditEventId(),
      eventType: AuditEventType.TRANSACTION_CREATED,
      aggregateId: intent.transactionId,
      aggregateType: 'TransactionOrchestration',
      source: 'orchestration',
      traceId,
      timestamp: new Date(),
      metadata: { intent, rollbackPlan },
    });

    return { traceId, rollbackPlan };
  }

  async rollback(plan: OrchestrationRollbackPlan): Promise<void> {
    logProviderEvent('ORCHESTRATION', 'rollback.initiated', {
      transactionId: plan.transactionId,
      stepsCount: plan.steps.length,
    });

    // Process rollback steps in reverse order
    for (let i = plan.steps.length - 1; i >= 0; i--) {
      const step = plan.steps[i];
      if (!step.rollbackable) {
        logProviderEvent('ORCHESTRATION', 'rollback.skipped', {
          stepId: step.stepId,
          reason: 'not_rollbackable',
        });
        continue;
      }

      logProviderEvent('ORCHESTRATION', 'rollback.step', {
        stepId: step.stepId,
        action: step.action,
        reference: step.reference,
      });

      // Rollback step handling is scaffold only
      if (step.action === 'prepare_balance_mutation') {
        // Rollback would be called here
      } else if (step.action === 'prepare_ledger_entry') {
        // Ledger reversal would be called here
      }
    }

    logProviderEvent('ORCHESTRATION', 'rollback.completed', { transactionId: plan.transactionId });
  }

  async validateConsistency(transactionId: string): Promise<{ consistent: boolean; issues: string[] }> {
    const issues: string[] = [];
    const eventStream = await eventStore.getEvents(transactionId);
    if (eventStream.length === 0) {
      issues.push('Missing persisted domain event stream');
    }

    const transaction = await this.transactionRepository.findById(transactionId);
    if (!transaction) {
      issues.push('Transaction record not found in persistence layer');
    }

    logProviderEvent('ORCHESTRATION', 'consistency.checked', {
      transactionId,
      issuesCount: issues.length,
      eventCount: eventStream.length,
      transactionExists: Boolean(transaction),
    });

    return { consistent: issues.length === 0, issues };
  }
}

export default TransactionOrchestration;
