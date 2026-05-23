import { PaymentIntent, ProviderVerifyResult, PaymentInitializationRequest, PaymentInitializationResult, ProviderWebhookResult, WebhookPayload, ProviderName } from '@/lib/types/payment';

export interface IPaymentAdapter {
  name: ProviderName;
  // New unified contract
  initializeTransaction(req: PaymentInitializationRequest): Promise<PaymentInitializationResult>;
  verifyTransaction(reference: string): Promise<ProviderVerifyResult>;
  handleWebhook(payload: WebhookPayload, signature?: string): Promise<ProviderWebhookResult>;

  // Backwards-compatible helpers (map to unified methods)
  createPaymentIntent?(intent: PaymentIntent): Promise<any>;
  verifyPayment?(reference: string): Promise<ProviderVerifyResult>;
}

export default IPaymentAdapter;
