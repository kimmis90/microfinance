// Transaction lifecycle state machine
export enum TransactionState {
  CREATED = 'CREATED',
  PENDING = 'PENDING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  REVERSED = 'REVERSED',
  CANCELLED = 'CANCELLED',
}

// Transaction subtype for accounting classification
export enum TransactionType {
  PAYMENT = 'PAYMENT',
  REFUND = 'REFUND',
  TRANSFER = 'TRANSFER',
  REVERSAL = 'REVERSAL',
  ADJUSTMENT = 'ADJUSTMENT',
}

export interface TransactionStateTransition {
  from: TransactionState;
  to: TransactionState;
  allowed: boolean;
  reason?: string;
}

// Allowed state transition map
const ALLOWED_TRANSITIONS: Record<TransactionState, TransactionState[]> = {
  [TransactionState.CREATED]: [TransactionState.PENDING, TransactionState.CANCELLED],
  [TransactionState.PENDING]: [TransactionState.SUCCESS, TransactionState.FAILED, TransactionState.CANCELLED],
  [TransactionState.SUCCESS]: [TransactionState.REVERSED],
  [TransactionState.FAILED]: [TransactionState.CANCELLED],
  [TransactionState.REVERSED]: [],
  [TransactionState.CANCELLED]: [],
};

export function isValidStateTransition(from: TransactionState, to: TransactionState): boolean {
  const allowed = ALLOWED_TRANSITIONS[from] ?? [];
  return allowed.includes(to);
}

export function getValidNextStates(currentState: TransactionState): TransactionState[] {
  return ALLOWED_TRANSITIONS[currentState] ?? [];
}

export interface TransactionRecord {
  id: string;
  reference: string;
  state: TransactionState;
  type: TransactionType;
  amount: bigint;
  currency: string;
  provider?: string;
  customerId?: string;
  retryCount: number;
  createdAt: Date;
  updatedAt: Date;
  metadata?: Record<string, unknown>;
}

export interface TransactionStateChangeEvent {
  transactionId: string;
  previousState: TransactionState;
  newState: TransactionState;
  reason?: string;
  changedAt: Date;
  changedBy?: string;
}
