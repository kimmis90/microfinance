import { NotificationPayload, NotificationChannel, NotificationType, NotificationDeliveryRecord, NotificationAudit } from '@/lib/types/notifications';
import { notificationRegistry } from '@/lib/services/notification-providers';
import { logProviderEvent, logProviderError } from '@/lib/logger';
import { AnyDomainEvent } from '@/lib/types/events';
import { jobQueue } from '@/lib/services/job-queue';
import { generateCorrelationId } from '@/lib/types/telemetry';

export class NotificationOrchestrator {
  private deliveryRecords: NotificationDeliveryRecord[] = [];
  private auditTrail: NotificationAudit[] = [];

  async orchestrateNotification(payload: NotificationPayload): Promise<NotificationDeliveryRecord[]> {
    logProviderEvent('NOTIFICATION', 'orchestration.started', {
      notificationId: payload.id,
      type: payload.type,
      channels: payload.channels.length,
    });

    const records: NotificationDeliveryRecord[] = [];

    for (const channel of payload.channels) {
      const record: NotificationDeliveryRecord = {
        id: `delivery_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
        notificationId: payload.id,
        channel,
        recipientId: payload.recipientId,
        status: 'PENDING',
      };

      records.push(record);
      this.deliveryRecords.push(record);

      // Queue notification for async delivery
      await jobQueue.enqueue({
        jobId: `notify_${payload.id}_${channel}`,
        jobType: 'send_notification',
        payload: { notificationPayload: payload, channel },
        priority: 1,
        correlationId: generateCorrelationId('notify'),
        traceId: payload.traceId,
        metadata: { notificationType: payload.type, channel },
      });

      logProviderEvent('NOTIFICATION', 'delivery.queued', {
        deliveryId: record.id,
        notificationId: payload.id,
        channel,
        recipientId: payload.recipientId,
      });
    }

    return records;
  }

  async handleDomainEvent(event: AnyDomainEvent): Promise<void> {
    const notifications = this.mapEventToNotifications(event);

    for (const notification of notifications) {
      await this.orchestrateNotification(notification);
    }
  }

  private mapEventToNotifications(event: AnyDomainEvent): NotificationPayload[] {
    const notifications: NotificationPayload[] = [];
    const traceId = typeof (event as any).traceId === 'string' ? (event as any).traceId : '';

    // Map domain events to notification payloads - scaffold only
    if (event.eventType === 'TransactionCreated') {
      notifications.push({
        id: `notif_${Date.now()}`,
        type: NotificationType.TRANSACTION_CREATED,
        channels: [NotificationChannel.EMAIL, NotificationChannel.IN_APP],
        recipientId: (event as any).customerId ?? 'unknown',
        recipientEmail: (event as any).email,
        templateId: 'transaction_created',
        variables: {
          transactionId: (event as any).transactionId ?? 'unknown',
          amount: String((event as any).amount ?? 0),
          currency: (event as any).currency ?? 'NGN',
        },
        priority: 'NORMAL',
        createdAt: new Date(),
        correlationId: generateCorrelationId('evt'),
        traceId,
      });
    }

    if (event.eventType === 'TransactionCompleted') {
      notifications.push({
        id: `notif_${Date.now()}`,
        type: NotificationType.TRANSACTION_SUCCESS,
        channels: [NotificationChannel.EMAIL, NotificationChannel.SMS, NotificationChannel.IN_APP],
        recipientId: (event as any).customerId ?? 'unknown',
        recipientEmail: (event as any).email,
        templateId: 'transaction_success',
        variables: {
          transactionId: (event as any).transactionId ?? 'unknown',
        },
        priority: 'HIGH',
        createdAt: new Date(),
        correlationId: generateCorrelationId('evt'),
        traceId,
      });
    }

    if (event.eventType === 'TransactionFailed') {
      notifications.push({
        id: `notif_${Date.now()}`,
        type: NotificationType.TRANSACTION_FAILED,
        channels: [NotificationChannel.EMAIL, NotificationChannel.IN_APP],
        recipientId: (event as any).customerId ?? 'unknown',
        recipientEmail: (event as any).email,
        templateId: 'transaction_failed',
        variables: {
          transactionId: (event as any).transactionId ?? 'unknown',
          reason: (event as any).failureReason ?? 'Unknown',
        },
        priority: 'HIGH',
        createdAt: new Date(),
        correlationId: generateCorrelationId('evt'),
        traceId,
      });
    }

    return notifications;
  }

  recordDelivery(record: NotificationDeliveryRecord): void {
    const index = this.deliveryRecords.findIndex((r) => r.id === record.id);
    if (index >= 0) {
      this.deliveryRecords[index] = record;
    }
  }

  recordAudit(audit: NotificationAudit): void {
    this.auditTrail.push(audit);
    logProviderEvent('NOTIFICATION', 'audit.recorded', {
      notificationId: audit.notificationId,
      type: audit.type,
      channel: audit.channel,
      status: audit.status,
    });
  }

  getDeliveryHistory(notificationId: string): NotificationDeliveryRecord[] {
    return this.deliveryRecords.filter((r) => r.notificationId === notificationId);
  }

  getAuditTrail(notificationId: string): NotificationAudit[] {
    return this.auditTrail.filter((a) => a.notificationId === notificationId);
  }
}

export const notificationOrchestrator = new NotificationOrchestrator();
