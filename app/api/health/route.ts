import { NextResponse } from 'next/server';
import { rateLimit } from '@/lib/rate-limit';

export async function GET() {
  const limitResponse = rateLimit('health-endpoint');
  if (limitResponse) return limitResponse;

  return NextResponse.json({ status: 'ok', timestamp: new Date().toISOString() });
}
