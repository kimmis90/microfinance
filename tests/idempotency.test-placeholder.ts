import IdempotencyService from '@/lib/services/idempotency-service';

export async function idempotencyTests() {
  const key = `idem_${Date.now()}`;
  const existsBefore = await IdempotencyService.exists(key);
  console.log('exists before:', existsBefore);
  await IdempotencyService.createKey(key, { created: true });
  const existsAfter = await IdempotencyService.exists(key);
  console.log('exists after:', existsAfter);
}

export default idempotencyTests;
