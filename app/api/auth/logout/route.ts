import { NextResponse } from 'next/server';
import { rateLimit } from '@/lib/rate-limit';

export async function POST() {
  const limitResponse = rateLimit('auth-logout');
  if (limitResponse) return limitResponse;

  const response = NextResponse.json({ status: 'ok' });
  response.cookies.delete('sb-access-token');
  response.cookies.delete('sb-refresh-token');
  return response;
}
