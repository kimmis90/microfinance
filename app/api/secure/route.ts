import { NextResponse } from 'next/server';
import { rateLimit } from '@/lib/rate-limit';

export async function GET() {
  const rateResponse = rateLimit('secure-api');
  if (rateResponse) return rateResponse;

  return NextResponse.json({ status: 'secure', message: 'Secure API architecture is ready for protected business endpoints.' });
}
