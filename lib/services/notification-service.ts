import { prisma } from '@/lib/db';
import { Prisma } from '@prisma/client';

// NotificationService scaffold: create in-app notifications and orchestrate external channels later.

export class NotificationService {
  static async createNotification(userId: string | null, channel: string, message: string, meta?: any) {
    return prisma.notification.create({ data: { userId, channel, message, meta: (meta ?? {}) as any } });
  }

  static async listNotifications(userId: string) {
    return prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  }
}

export default NotificationService;
