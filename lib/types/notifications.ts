export enum NotificationChannel {
  EMAIL = 'EMAIL',
  SMS = 'SMS',
  PUSH = 'PUSH',
  IN_APP = 'IN_APP',
}

export enum NotificationType {
  TRANSACTION_CREATED = 'TRANSACTION_CREATED',
  TRANSACTION_PENDING = 'TRANSACTION_PENDING',
  TRANSACTION_SUCCESS = 'TRANSACTION_SUCCESS',
  TRANSACTION_FAILED = 'TRANSACTION_FAILED',
  WEBHOOK_VERIFIED = 'WEBHOOK_VERIFIED',
  PAYMENT_REMINDER = 'PAYMENT_REMINDER',
  ACCOUNT_ALERT = 'ACCOUNT_ALERT',
}

export interface NotificationTemplate {
  id: string;
  type: NotificationType;
  channel: NotificationChannel;
  subject?: string;
  body: string;
  actionUrl?: string;
  variables: Record<string, string>;
}

export interface NotificationPayload {
  id: string;
  type: NotificationType;
  channels: NotificationChannel[];
  recipientId: string;
  recipientEmail?: string;
  recipientPhone?: string;
  recipientDeviceToken?: string;
  templateId: string;
  variables: Record<string, unknown>;
  priority: 'LOW' | 'NORMAL' | 'HIGH';
  createdAt: Date;
  correlationId: string;
  traceId: string;
  metadata?: Record<string, unknown>;
}

export interface EmailNotificationRequest {
  to: string;
  subject: string;
  body: string;
  htmlBody?: string;
  attachments?: Array<{ filename: string; content: Buffer }>;
  replyTo?: string;
}

export interface SMSNotificationRequest {
  to: string;
  message: string;
  priority?: 'LOW' | 'HIGH';
}

export interface PushNotificationRequest {
  deviceToken: string;
  title: string;
  body: string;
  actionUrl?: string;
  data?: Record<string, string>;
}

export interface InAppNotificationRequest {
  userId: string;
  title: string;
  message: string;
  actionUrl?: string;
  icon?: string;
  dismissible: boolean;
}

export interface NotificationProviderResult {
  success: boolean;
  messageId?: string;
  error?: string;
  timestamp: Date;
}

export interface INotificationProvider {
  send(request: any): Promise<NotificationProviderResult>;
  validateConfig(): boolean;
}

export interface NotificationDeliveryRecord {
  id: string;
  notificationId: string;
  channel: NotificationChannel;
  recipientId: string;
  status: 'PENDING' | 'SENT' | 'FAILED';
  sentAt?: Date;
  failureReason?: string;
  externalMessageId?: string;
}

export interface NotificationAudit {
  notificationId: string;
  type: NotificationType;
  channel: NotificationChannel;
  recipient: string;
  status: string;
  sentAt: Date;
  metadata?: Record<string, unknown>;
}
