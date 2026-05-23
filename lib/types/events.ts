import { TransactionState } from '@/lib/types/transaction';
import { LedgerEntryType } from '@/lib/types/ledger-extended';

// Internal domain events for transaction and ledger lifecycle
export interface DomainEvent {
  id: string;
  eventType: string;
  aggregateId: string;
  aggregateVersion: number;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

export interface TransactionCreatedEvent extends DomainEvent {
  eventType: 'TransactionCreated';
  transactionId: string;
  reference: string;
  amount: bigint;
  currency: string;
  customerId?: string;
  provider?: string;
}

export interface TransactionPendingEvent extends DomainEvent {
  eventType: 'TransactionPending';
  transactionId: string;
  reference: string;
  previousState: TransactionState;
}

export interface TransactionCompletedEvent extends DomainEvent {
  eventType: 'TransactionCompleted';
  transactionId: string;
  reference: string;
  previousState: TransactionState;
  completedAt: Date;
}

export interface TransactionFailedEvent extends DomainEvent {
  eventType: 'TransactionFailed';
  transactionId: string;
  reference: string;
  previousState: TransactionState;
  failureReason?: string;
  failedAt: Date;
}

export interface LedgerEntryPreparedEvent extends DomainEvent {
  eventType: 'LedgerEntryPrepared';
  reference: string;
  transactionId?: string;
  debitWalletId?: string;
  creditWalletId?: string;
  amount: bigint;
  currency: string;
  entryType: LedgerEntryType;
}

export interface WebhookVerifiedEvent extends DomainEvent {
  eventType: 'WebhookVerified';
  webhookId: string;
  provider: string;
  event: string;
  reference?: string;
  verifiedAt: Date;
}

export type AnyDomainEvent =
  | TransactionCreatedEvent
  | TransactionPendingEvent
  | TransactionCompletedEvent
  | TransactionFailedEvent
  | LedgerEntryPreparedEvent
  | WebhookVerifiedEvent;

export interface EventHandler<T extends DomainEvent = DomainEvent> {
  handle(event: T): Promise<void>;
}

export interface EventStore {
  append(event: DomainEvent): Promise<void>;
  getEvents(aggregateId: string): Promise<DomainEvent[]>;
  getEventsSince(timestamp: Date): Promise<DomainEvent[]>;
}
