import { providerFactory } from '@/lib/providers/provider-factory';
import { validateIdempotencyKey } from '@/lib/providers/webhook-security';
import { logProviderEvent, logProviderError } from '@/lib/logger';
import { ProviderName, PaymentStatus, TransactionState } from '@/lib/types/payment';
import type { PaymentInitializationRequest, PaymentInitializationResult } from '@/lib/types/payment';

export type PaymentGateway = 'paystack' | 'flutterwave';

export interface PaymentRequest {
  amount: number;
  currency: string;
  customerEmail: string;
  metadata?: Record<string, string>;
}

export interface PaymentResponse {
  transactionId: string;
  provider: PaymentGateway;
  status: 'pending' | 'success' | 'failed';
  reference: string;
  redirectUrl?: string;
  errorCode?: string;
  errorMessage?: string;
  raw?: any;
}

const gatewayToProviderName: Record<PaymentGateway, ProviderName> = {
  paystack: ProviderName.PAYSTACK,
  flutterwave: ProviderName.FLUTTERWAVE,
};

const providerNameToGateway: Record<ProviderName, PaymentGateway> = {
  [ProviderName.PAYSTACK]: 'paystack',
  [ProviderName.FLUTTERWAVE]: 'flutterwave',
};

const idempotencyMap = new Map<string, PaymentResponse>();

function validatePaymentRequest(request: PaymentRequest): { valid: boolean; error?: string } {
  if (typeof request.amount !== 'number' || Number.isNaN(request.amount) || request.amount <= 0) {
    return { valid: false, error: 'invalid_amount' };
  }

  if (typeof request.currency !== 'string' || !request.currency.trim()) {
    return { valid: false, error: 'invalid_currency' };
  }

  if (typeof request.customerEmail !== 'string' || !request.customerEmail.trim()) {
    return { valid: false, error: 'invalid_customer_email' };
  }

  if (request.metadata && typeof request.metadata !== 'object') {
    return { valid: false, error: 'invalid_metadata' };
  }

  return { valid: true };
}

function normalizeResponse(
  result: PaymentInitializationResult,
  provider: ProviderName,
  transactionId: string,
): PaymentResponse {
  const status = result.status === PaymentStatus.SUCCESS ? 'success' : result.status === PaymentStatus.FAILED ? 'failed' : 'pending';

  return {
    transactionId,
    provider: providerNameToGateway[provider],
    status,
    reference: result.reference,
    redirectUrl: result.redirectUrl,
    raw: result.raw,
    errorCode: status === 'failed' ? 'provider_failure' : undefined,
    errorMessage: status === 'failed' ? 'Provider returned failed status' : undefined,
  };
}

function buildTransactionReference(request: PaymentRequest): string {
  const provided = request.metadata?.reference;
  return typeof provided === 'string' && provided.trim() ? provided.trim() : `txn_${Date.now()}`;
}

export async function initiatePayment(
  request: PaymentRequest,
  provider: PaymentGateway,
  idempotencyKey?: string,
): Promise<PaymentResponse> {
  const validation = validatePaymentRequest(request);
  if (!validation.valid) {
    logProviderError('ORCHESTRATION', 'validation.failed', { error: validation.error, request });
    return {
      transactionId: 'invalid',
      provider,
      status: 'failed',
      reference: 'invalid',
      errorCode: validation.error,
      errorMessage: 'Request validation failed',
    };
  }

  if (idempotencyKey && !validateIdempotencyKey(idempotencyKey)) {
    logProviderError('ORCHESTRATION', 'idempotency.invalid', { idempotencyKey });
    return {
      transactionId: 'duplicate',
      provider,
      status: 'failed',
      reference: 'duplicate',
      errorCode: 'invalid_idempotency_key',
      errorMessage: 'Idempotency key is invalid',
    };
  }

  if (idempotencyKey && idempotencyMap.has(idempotencyKey)) {
    logProviderEvent('ORCHESTRATION', 'idempotency.duplicate', { idempotencyKey });
    return idempotencyMap.get(idempotencyKey)!;
  }

  const providerName = gatewayToProviderName[provider];
  if (!providerName) {
    logProviderError('ORCHESTRATION', 'provider.invalid', { provider });
    return {
      transactionId: 'unsupported',
      provider,
      status: 'failed',
      reference: 'unsupported-provider',
      errorCode: 'unsupported_provider',
      errorMessage: 'Provider is not supported',
    };
  }

  const transactionReference = buildTransactionReference(request);
  const transactionRecord = {
    transactionId: transactionReference,
    provider: providerName,
    amount: request.amount,
    currency: request.currency,
    status: TransactionState.CREATED,
    retryCount: 0,
    createdAt: new Date().toISOString(),
    metadata: request.metadata,
  };

  logProviderEvent('ORCHESTRATION', 'transaction.prepared', transactionRecord);

  const adapter = providerFactory.create(providerName);
  const payload: PaymentInitializationRequest = {
    reference: transactionReference,
    amount: BigInt(Math.round(request.amount)),
    currency: request.currency,
    metadata: { ...request.metadata, customerEmail: request.customerEmail },
  };

  const providerResult = await adapter.initializeTransaction(payload);
  const response = normalizeResponse(providerResult, providerName, transactionReference);

  transactionRecord.status =
    response.status === 'success'
      ? TransactionState.SUCCESS
      : response.status === 'failed'
      ? TransactionState.FAILED
      : TransactionState.PENDING;
  logProviderEvent('ORCHESTRATION', 'transaction.handOff', { transactionRecord, providerResult, response });

  if (idempotencyKey) {
    idempotencyMap.set(idempotencyKey, response);
  }

  return response;
}
