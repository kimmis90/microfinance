import { prisma } from '@/lib/db';

export async function createAuditLog({ userId, action, ip, meta }: { userId?: string; action: string; ip?: string; meta?: any }) {
  return prisma.auditLog.create({ data: { userId, action, ip, meta } });
}
