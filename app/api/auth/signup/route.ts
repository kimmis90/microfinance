import { NextResponse } from 'next/server';
import { signUpSchema } from '@/lib/validators';
import { rateLimit } from '@/lib/rate-limit';
import { createUserWithEmail } from '@/lib/services/auth-server';
import { badRequest, ok, serverError } from '@/lib/response';

export async function POST(request: Request) {
  const limitResponse = rateLimit('auth-signup');
  if (limitResponse) return limitResponse;

  const body = await request.json();
  const parsed = signUpSchema.safeParse(body);
  if (!parsed.success) return badRequest(parsed.error.flatten(), 422);

  try {
    const user = await createUserWithEmail({ email: parsed.data.email, password: parsed.data.password, fullName: parsed.data.fullName });
    return ok({ user });
  } catch (err: any) {
    return serverError(err?.message ?? 'Signup failed');
  }
}
