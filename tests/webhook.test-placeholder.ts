import WebhookService from '@/lib/services/webhook-service';

export async function webhookServiceTests() {
  const mockPayload = { provider: 'PAYSTACK', event: 'charge.success', payload: { data: { reference: 'ps_mock_tx' } } };
  const log = await WebhookService.logWebhook(mockPayload as any, 'signature');
  console.log('webhook logged (scaffold):', log?.id ?? 'none');
}

export default webhookServiceTests;
