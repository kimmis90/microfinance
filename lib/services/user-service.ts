import { prisma } from '@/lib/db';

export async function getUserBySupabaseId(supabaseId: string) {
  return prisma.user.findUnique({ where: { supabaseId } });
}

export async function listUsers({ skip = 0, take = 50 } = {}) {
  return prisma.user.findMany({ skip, take, orderBy: { createdAt: 'desc' } });
}

export async function createLocalUser(data: { email: string; name?: string; supabaseId?: string }) {
  return prisma.user.create({ data });
}
