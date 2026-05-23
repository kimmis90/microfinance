import { NextResponse } from 'next/server';
import { loginSchema } from '@/lib/validators';
import { rateLimit } from '@/lib/rate-limit';
import { signInWithEmail } from '@/lib/services/auth-server';
import { badRequest, serverError, ok } from '@/lib/response';

export async function POST(request: Request) {
  const limitResponse = rateLimit('auth-login');
  if (limitResponse) return limitResponse;

  const body = await request.json();
  const parseResult = loginSchema.safeParse(body);

  if (!parseResult.success) {
    return badRequest(parseResult.error.flatten(), 422);
  }

  try {
    const result = await signInWithEmail({ email: parseResult.data.email, password: parseResult.data.password });

    // result may contain session with access_token/refresh_token
    const accessToken = (result as any)?.session?.access_token ?? (result as any)?.access_token;
    const refreshToken = (result as any)?.session?.refresh_token ?? (result as any)?.refresh_token;

    const response = ok({ message: 'Signed in' });
    if (accessToken) response.cookies.set('sb-access-token', accessToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', path: '/', sameSite: 'lax' });
    if (refreshToken) response.cookies.set('sb-refresh-token', refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', path: '/', sameSite: 'lax' });

    return response;
  } catch (err: any) {
    return serverError(err?.message ?? 'Sign in failed');
  }
}
