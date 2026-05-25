import { NotificationTemplate, NotificationType, NotificationChannel, NotificationPayload } from '@/lib/types/notifications';
import { logProviderEvent, logProviderError } from '@/lib/logger';

// Notification Template Engine

export interface TemplateRenderContext {
  variables: Record<string, unknown>;
  locale?: string;
  userId?: string;
  metadata?: Record<string, unknown>;
}

export interface RenderedTemplate {
  subject?: string;
  body: string;
  htmlBody?: string;
}

export class NotificationTemplateEngine {
  private templates: Map<string, NotificationTemplate> = new Map();

  registerTemplate(template: NotificationTemplate): void {
    this.templates.set(template.id, template);

    logProviderEvent('TEMPLATE_ENGINE', 'template.registered', {
      templateId: template.id,
      type: template.type,
      channel: template.channel,
    });
  }

  getTemplate(templateId: string): NotificationTemplate | undefined {
    return this.templates.get(templateId);
  }

  async renderTemplate(templateId: string, context: TemplateRenderContext): Promise<RenderedTemplate> {
    const template = this.getTemplate(templateId);

    if (!template) {
      logProviderError('TEMPLATE_ENGINE', 'template.not_found', { templateId });
      throw new Error(`Template not found: ${templateId}`);
    }

    try {
      const rendered: RenderedTemplate = {
        body: this.interpolateTemplate(template.body, context.variables),
      };

      if (template.subject) {
        rendered.subject = this.interpolateTemplate(template.subject, context.variables);
      }

      if (template.channel === NotificationChannel.EMAIL) {
        // Generate HTML body for email
        rendered.htmlBody = this.generateHtmlBody(rendered.body, template.actionUrl);
      }

      logProviderEvent('TEMPLATE_ENGINE', 'template.rendered', {
        templateId,
        channel: template.channel,
      });

      return rendered;
    } catch (error) {
      logProviderError('TEMPLATE_ENGINE', 'template.render.failed', {
        templateId,
        error: (error as Error).message,
      });

      throw error;
    }
  }

  private interpolateTemplate(template: string, variables: Record<string, unknown>): string {
    let result = template;

    // Replace {{variable}} with actual values
    Object.entries(variables).forEach(([key, value]) => {
      const placeholder = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
      result = result.replace(placeholder, String(value ?? ''));
    });

    return result;
  }

  private generateHtmlBody(plaintext: string, actionUrl?: string): string {
    const escapedText = plaintext
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');

    let html = `
<html>
  <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
    <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
      <p>${escapedText.replace(/\n/g, '<br/>')}</p>
    </div>`;

    if (actionUrl) {
      html += `
    <div style="text-align: center; margin-top: 20px;">
      <a href="${actionUrl}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; display: inline-block;">
        View Details
      </a>
    </div>`;
    }

    html += `
  </body>
</html>`;

    return html;
  }
}

// Built-in notification templates

export function createDefaultTemplates(): NotificationTemplate[] {
  return [
    {
      id: 'transaction_created',
      type: NotificationType.TRANSACTION_CREATED,
      channel: NotificationChannel.EMAIL,
      subject: 'Transaction Created',
      body: 'Your transaction {{transactionId}} for {{amount}} {{currency}} has been created.',
      actionUrl: '/dashboard/transactions/{{transactionId}}',
      variables: { transactionId: '', amount: '', currency: '' },
    },
    {
      id: 'transaction_created_sms',
      type: NotificationType.TRANSACTION_CREATED,
      channel: NotificationChannel.SMS,
      body: 'Your transaction {{transactionId}} for {{amount}} {{currency}} has been created.',
      variables: { transactionId: '', amount: '', currency: '' },
    },
    {
      id: 'transaction_created_inapp',
      type: NotificationType.TRANSACTION_CREATED,
      channel: NotificationChannel.IN_APP,
      subject: 'Transaction Created',
      body: 'Transaction {{transactionId}} created for {{amount}} {{currency}}',
      actionUrl: '/dashboard/transactions/{{transactionId}}',
      variables: { transactionId: '', amount: '', currency: '' },
    },
    {
      id: 'transaction_success',
      type: NotificationType.TRANSACTION_SUCCESS,
      channel: NotificationChannel.EMAIL,
      subject: 'Transaction Successful',
      body: 'Your transaction {{transactionId}} has been completed successfully.',
      actionUrl: '/dashboard/transactions/{{transactionId}}/receipt',
      variables: { transactionId: '' },
    },
    {
      id: 'transaction_success_sms',
      type: NotificationType.TRANSACTION_SUCCESS,
      channel: NotificationChannel.SMS,
      body: 'Transaction {{transactionId}} completed successfully.',
      variables: { transactionId: '' },
    },
    {
      id: 'transaction_success_inapp',
      type: NotificationType.TRANSACTION_SUCCESS,
      channel: NotificationChannel.IN_APP,
      subject: 'Success',
      body: 'Transaction {{transactionId}} completed successfully.',
      actionUrl: '/dashboard/transactions/{{transactionId}}/receipt',
      variables: { transactionId: '' },
    },
    {
      id: 'transaction_failed',
      type: NotificationType.TRANSACTION_FAILED,
      channel: NotificationChannel.EMAIL,
      subject: 'Transaction Failed',
      body: 'Your transaction {{transactionId}} could not be completed. Reason: {{reason}}',
      actionUrl: '/dashboard/transactions/{{transactionId}}/details',
      variables: { transactionId: '', reason: '' },
    },
    {
      id: 'transaction_failed_sms',
      type: NotificationType.TRANSACTION_FAILED,
      channel: NotificationChannel.SMS,
      body: 'Transaction {{transactionId}} failed: {{reason}}',
      variables: { transactionId: '', reason: '' },
    },
    {
      id: 'transaction_failed_inapp',
      type: NotificationType.TRANSACTION_FAILED,
      channel: NotificationChannel.IN_APP,
      subject: 'Failed',
      body: 'Transaction {{transactionId}} failed: {{reason}}',
      actionUrl: '/dashboard/transactions/{{transactionId}}/details',
      variables: { transactionId: '', reason: '' },
    },
    {
      id: 'payment_reminder',
      type: NotificationType.PAYMENT_REMINDER,
      channel: NotificationChannel.EMAIL,
      subject: 'Payment Reminder',
      body: 'You have an outstanding payment of {{amount}} {{currency}}. Please make payment by {{dueDate}}.',
      actionUrl: '/dashboard/payments',
      variables: { amount: '', currency: '', dueDate: '' },
    },
    {
      id: 'account_alert',
      type: NotificationType.ACCOUNT_ALERT,
      channel: NotificationChannel.SMS,
      body: 'Alert: {{alertMessage}}',
      variables: { alertMessage: '' },
    },
  ];
}

// Notification Payload Builder

export class NotificationPayloadBuilder {
  private payload: Partial<NotificationPayload> = {};

  withType(type: NotificationType): this {
    this.payload.type = type;
    return this;
  }

  withChannels(...channels: NotificationChannel[]): this {
    this.payload.channels = channels;
    return this;
  }

  withRecipient(recipientId: string, email?: string, phone?: string, deviceToken?: string): this {
    this.payload.recipientId = recipientId;
    this.payload.recipientEmail = email;
    this.payload.recipientPhone = phone;
    this.payload.recipientDeviceToken = deviceToken;
    return this;
  }

  withTemplate(templateId: string): this {
    this.payload.templateId = templateId;
    return this;
  }

  withVariables(variables: Record<string, unknown>): this {
    this.payload.variables = variables;
    return this;
  }

  withPriority(priority: 'LOW' | 'NORMAL' | 'HIGH'): this {
    this.payload.priority = priority;
    return this;
  }

  withCorrelationId(correlationId: string): this {
    this.payload.correlationId = correlationId;
    return this;
  }

  withTraceId(traceId: string): this {
    this.payload.traceId = traceId;
    return this;
  }

  withMetadata(metadata: Record<string, unknown>): this {
    this.payload.metadata = metadata;
    return this;
  }

  build(): NotificationPayload {
    if (!this.payload.id) {
      this.payload.id = `notif_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    }

    if (!this.payload.createdAt) {
      this.payload.createdAt = new Date();
    }

    if (!this.payload.priority) {
      this.payload.priority = 'NORMAL';
    }

    return this.payload as NotificationPayload;
  }
}

export const notificationTemplateEngine = new NotificationTemplateEngine();

// Initialize default templates
const defaultTemplates = createDefaultTemplates();
defaultTemplates.forEach((template) => notificationTemplateEngine.registerTemplate(template));
