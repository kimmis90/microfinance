import { badRequest, ok, serverError, unauthorized } from '@/lib/response';
import { customerOnboardSchema } from '@/lib/validators';
import { rateLimit } from '@/lib/rate-limit';
import { requireRole } from '@/lib/rbac';
import { prisma } from '@/lib/db';

export async function POST(request: Request) {
  const limitResponse = rateLimit('customers-onboard');
  if (limitResponse) return limitResponse;

  const localUser = await requireRole(['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'STAFF', 'AGENT']);
  if (!localUser) return unauthorized();

  const body = await request.json();
  const parsed = customerOnboardSchema.safeParse(body);
  if (!parsed.success) return badRequest(parsed.error.flatten(), 422);

  try {
    const customer = await prisma.customer.create({
      data: {
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        phone: parsed.data.phone
      }
    });

    // Create KYC placeholder
    await prisma.kYCVerification.create({ data: { customerId: customer.id } as any }).catch(() => null);

    return ok({ customer });
  } catch (err: any) {
    return serverError(err?.message ?? 'Failed to onboard customer');
  }
}
