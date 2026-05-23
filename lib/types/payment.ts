export enum ProviderName {
  PAYSTACK = 'PAYSTACK',
  FLUTTERWAVE = 'FLUTTERWAVE'
}

export enum PaymentStatus {
  INITIATED = 'initiated',
  PENDING = 'pending',
  SUCCESS = 'success',
  FAILED = 'failed',
  REFUNDED = 'refunded'
}

export interface PaymentIntent {
  id: string;
  amount: bigint;
  currency: string;
  provider: ProviderName;
  metadata?: Record<string, unknown>;
}

export interface PaymentInitializationRequest {
  reference: string;
  amount: bigint;
  currency: string;
  metadata?: Record<string, unknown>;
}

export interface PaymentInitializationResult {
  provider: ProviderName;
  status: PaymentStatus;
  reference: string;
  redirectUrl?: string;
  raw?: any;
}

export interface ProviderVerifyResult {
  provider: ProviderName;
  status: PaymentStatus;
  reference?: string;
  raw?: any;
}

export interface ProviderWebhookResult {
  provider: ProviderName;
  event: string;
  reference?: string | null;
  verified: boolean;
  handled: boolean;
  raw?: any;
}

export enum TransactionState {
  CREATED = 'created',
  PENDING = 'pending',
  SUCCESS = 'success',
  FAILED = 'failed',
  RETRY = 'retry',
  CANCELLED = 'cancelled',
}

export enum OrchestrationStatus {
  PENDING = 'pending',
  SUCCESS = 'success',
  FAILED = 'failed',
  INVALID = 'invalid',
}

export interface WebhookPayload {
  provider: ProviderName;
  event: string;
  signature?: string;
  payload: any;
}
