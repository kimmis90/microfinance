import {
  TransactionCreatedEvent,
  TransactionPendingEvent,
  TransactionCompletedEvent,
  TransactionFailedEvent,
  LedgerEntryPreparedEvent,
  WebhookVerifiedEvent,
  AnyDomainEvent,
  EventHandler,
} from '@/lib/types/events';
import { TransactionState } from '@/lib/types/transaction';
import { LedgerEntryRecord } from '@/lib/types/ledger-extended';
import { AuditEventType } from '@/lib/types/audit';
import { eventStore } from '@/lib/services/event-store';
import { transactionRepository, ledgerRepository, auditRepository } from '@/lib/services/persistence-context';
import { logProviderEvent } from '@/lib/logger';

// Domain event handlers scaffold
export class TransactionCreatedHandler implements EventHandler<TransactionCreatedEvent> {
  async handle(event: TransactionCreatedEvent): Promise<void> {
    logProviderEvent('EVENT_HANDLER', 'transaction.created', {
      transactionId: event.transactionId,
      reference: event.reference,
      amount: event.amount,
      currency: event.currency,
    });

    await eventStore.append(event);
  }
}

export class TransactionPendingHandler implements EventHandler<TransactionPendingEvent> {
  async handle(event: TransactionPendingEvent): Promise<void> {
    logProviderEvent('EVENT_HANDLER', 'transaction.pending', {
      transactionId: event.transactionId,
      reference: event.reference,
      previousState: event.previousState,
    });

    await transactionRepository.recordStateChange({
      transactionId: event.transactionId,
      previousState: event.previousState,
      newState: TransactionState.PENDING,
      reason: 'Transaction pending event received',
      changedAt: new Date(),
    });

    await eventStore.append(event);
  }
}

export class TransactionCompletedHandler implements EventHandler<TransactionCompletedEvent> {
  async handle(event: TransactionCompletedEvent): Promise<void> {
    logProviderEvent('EVENT_HANDLER', 'transaction.completed', {
      transactionId: event.transactionId,
      reference: event.reference,
      completedAt: event.completedAt,
    });

    await transactionRepository.recordStateChange({
      transactionId: event.transactionId,
      previousState: event.previousState,
      newState: TransactionState.SUCCESS,
      reason: 'Transaction completed event received',
      changedAt: new Date(),
    });

    await eventStore.append(event);
  }
}

export class TransactionFailedHandler implements EventHandler<TransactionFailedEvent> {
  async handle(event: TransactionFailedEvent): Promise<void> {
    logProviderEvent('EVENT_HANDLER', 'transaction.failed', {
      transactionId: event.transactionId,
      reference: event.reference,
      failureReason: event.failureReason,
    });

    await transactionRepository.recordStateChange({
      transactionId: event.transactionId,
      previousState: event.previousState,
      newState: TransactionState.FAILED,
      reason: event.failureReason ?? 'Transaction failed event received',
      changedAt: event.failedAt,
    });

    await eventStore.append(event);
  }
}

export class LedgerEntryPreparedHandler implements EventHandler<LedgerEntryPreparedEvent> {
  async handle(event: LedgerEntryPreparedEvent): Promise<void> {
    logProviderEvent('EVENT_HANDLER', 'ledger.entry.prepared', {
      reference: event.reference,
      transactionId: event.transactionId,
      amount: event.amount,
      currency: event.currency,
      entryType: event.entryType,
    });

    const existingEntry = await ledgerRepository.findByReference(event.reference);
    if (!existingEntry) {
      const entry: LedgerEntryRecord = {
        id: `ledger_entry_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        reference: event.reference,
        transactionId: event.transactionId,
        debitWalletId: event.debitWalletId,
        creditWalletId: event.creditWalletId,
        debitAmount: event.entryType === 'DEBIT' ? event.amount : undefined,
        creditAmount: event.entryType === 'CREDIT' ? event.amount : undefined,
        currency: event.currency,
        entryType: event.entryType,
        status: 'PREPARED',
        createdAt: new Date(),
        metadata: { reason: 'Persisted from LedgerEntryPrepared event' },
      };
      await ledgerRepository.recordEntry(entry);
    }

    await eventStore.append(event);
  }
}

export class WebhookVerifiedHandler implements EventHandler<WebhookVerifiedEvent> {
  async handle(event: WebhookVerifiedEvent): Promise<void> {
    logProviderEvent('EVENT_HANDLER', 'webhook.verified', {
      webhookId: event.webhookId,
      provider: event.provider,
      event: event.event,
      reference: event.reference,
      verifiedAt: event.verifiedAt,
    });

    await auditRepository.recordEvent({
      id: `audit_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      eventType: AuditEventType.WEBHOOK_VERIFIED,
      aggregateId: event.webhookId,
      aggregateType: 'Webhook',
      source: 'webhook.handler',
      traceId: `trace_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      timestamp: event.verifiedAt,
      metadata: { provider: event.provider, reference: event.reference },
    });

    await eventStore.append(event);
  }
}

// Event dispatcher
export class DomainEventDispatcher {
  private handlers: Map<string, EventHandler[]> = new Map();

  register<T extends AnyDomainEvent>(eventType: string, handler: EventHandler<T>): void {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, []);
    }
    this.handlers.get(eventType)!.push(handler);
  }

  async dispatch(event: AnyDomainEvent): Promise<void> {
    const handlers = this.handlers.get(event.eventType) ?? [];
    for (const handler of handlers) {
      await handler.handle(event as any);
    }
  }
}

export const eventDispatcher = new DomainEventDispatcher();

// Register default handlers
eventDispatcher.register('TransactionCreated', new TransactionCreatedHandler());
eventDispatcher.register('TransactionPending', new TransactionPendingHandler());
eventDispatcher.register('TransactionCompleted', new TransactionCompletedHandler());
eventDispatcher.register('TransactionFailed', new TransactionFailedHandler());
eventDispatcher.register('LedgerEntryPrepared', new LedgerEntryPreparedHandler());
eventDispatcher.register('WebhookVerified', new WebhookVerifiedHandler());
