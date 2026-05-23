import { NextResponse } from 'next/server';
import { rateLimit } from '@/lib/rate-limit';
import { requireRole } from '@/lib/rbac';
import { listUsers } from '@/lib/services/user-service';
import { ok, unauthorized } from '@/lib/response';

export async function GET(request: Request) {
  const limitResponse = rateLimit('users-list');
  if (limitResponse) return limitResponse;

  const user = await requireRole(['SUPER_ADMIN', 'ADMIN']);
  if (!user) return unauthorized();

  const users = await listUsers();
  return ok({ users });
}
