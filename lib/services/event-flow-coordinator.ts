import { eventBus } from '@/lib/services/event-bus';
import { jobQueue } from '@/lib/services/job-queue';
import { notificationOrchestrator } from '@/lib/services/notification-orchestrator';
import { eventDispatcher } from '@/lib/services/domain-event-handlers';
import { idempotentProcessor } from '@/lib/services/idempotent-processor';
import { metricsHook } from '@/lib/services/observability-integration';
import { retryableHandler } from '@/lib/services/failure-handling';
import { AnyDomainEvent } from '@/lib/types/events';
import { logProviderEvent, logProviderError } from '@/lib/logger';
import { generateCorrelationId } from '@/lib/types/telemetry';

// Stage 7: Complete Event Flow Integration
// Coordinates event bus, job queue, notification orchestration, and observability
// NO REAL ASYNC WORKERS OR NOTIFICATIONS ENABLED

export interface EventFlowConfig {
  enableNotifications: boolean; // MUST be false in production
  enableAsyncWorkers: boolean; // MUST be false in production
  enableRealDelivery: boolean; // MUST be false in production
  idempotencyEnabled: boolean;
  metricsEnabled: boolean;
  retryPolicyEnabled: boolean;
}

export class EventFlowCoordinator {
  private config: EventFlowConfig;
  private eventCounter = 0;
  private eventMetrics: Map<string, { count: number; avgDurationMs: number; lastError?: string }> = new Map();

  constructor(config: EventFlowConfig = {
    enableNotifications: false,
    enableAsyncWorkers: false,
    enableRealDelivery: false,
    idempotencyEnabled: true,
    metricsEnabled: true,
    retryPolicyEnabled: true,
  }) {
    this.config = config;
    this.validateConfig();
  }

  private validateConfig(): void {
    if (this.config.enableAsyncWorkers) {
      logProviderEvent('EVENT_FLOW', 'config.warning.async_workers_enabled', {
        warning: 'Async workers are enabled - this should never be enabled in production',
      });
    }

    if (this.config.enableRealDelivery) {
      logProviderEvent('EVENT_FLOW', 'config.warning.real_delivery_enabled', {
        warning: 'Real notification delivery is enabled - this should never be enabled in production',
      });
    }

    logProviderEvent('EVENT_FLOW', 'config.validated', {
      enableNotifications: this.config.enableNotifications,
      enableAsyncWorkers: this.config.enableAsyncWorkers,
      enableRealDelivery: this.config.enableRealDelivery,
      idempotencyEnabled: this.config.idempotencyEnabled,
      metricsEnabled: this.config.metricsEnabled,
      retryPolicyEnabled: this.config.retryPolicyEnabled,
    });
  }

  async handleDomainEvent(event: AnyDomainEvent): Promise<void> {
    const startTime = Date.now();
    const operationId = metricsHook.onOperationStart(`event.${event.eventType}`, {
      eventId: event.id,
      aggregateId: event.aggregateId,
    });

    try {
      // Step 1: Dispatch to domain event handlers (state persistence)
      await retryableHandler.executeWithRetry(
        async () => {
          await eventDispatcher.dispatch(event);
        },
        `dispatch.${event.eventType}`
      );

      // Step 2: Trigger notification orchestration (if enabled)
      if (this.config.enableNotifications) {
        try {
          await notificationOrchestrator.handleDomainEvent(event);
        } catch (error) {
          logProviderError('EVENT_FLOW', 'notification.orchestration.failed', {
            eventType: event.eventType,
            error: (error as Error).message,
          });

          // Don't fail the event flow if notifications fail
        }
      }

      // Step 3: Publish to event bus for internal subscribers
      await retryableHandler.executeWithRetry(
        async () => {
          await eventBus.publish(event);
        },
        `publish.${event.eventType}`
      );

      const duration = Date.now() - startTime;
      this.recordEventMetric(event.eventType, duration);

      metricsHook.onOperationEnd(operationId, duration, 'SUCCESS');

      logProviderEvent('EVENT_FLOW', 'event.processed', {
        eventId: event.id,
        eventType: event.eventType,
        aggregateId: event.aggregateId,
        durationMs: duration,
        notificationsQueued: this.config.enableNotifications,
      });
    } catch (error) {
      const duration = Date.now() - startTime;
      this.recordEventMetric(event.eventType, duration, (error as Error).message);

      metricsHook.onOperationEnd(operationId, duration, 'FAILURE', error as Error);

      logProviderError('EVENT_FLOW', 'event.processing.failed', {
        eventId: event.id,
        eventType: event.eventType,
        aggregateId: event.aggregateId,
        error: (error as Error).message,
        durationMs: duration,
      });

      throw error;
    }
  }

  async handleBatchEvents(events: AnyDomainEvent[]): Promise<void> {
    logProviderEvent('EVENT_FLOW', 'batch.processing.started', {
      eventCount: events.length,
    });

    const results: Array<{ eventId: string; success: boolean; error?: string }> = [];

    for (const event of events) {
      try {
        await this.handleDomainEvent(event);
        results.push({ eventId: event.id, success: true });
      } catch (error) {
        results.push({
          eventId: event.id,
          success: false,
          error: (error as Error).message,
        });
      }
    }

    const successCount = results.filter((r) => r.success).length;
    logProviderEvent('EVENT_FLOW', 'batch.processing.completed', {
      eventCount: events.length,
      successCount,
      failureCount: events.length - successCount,
    });
  }

  private recordEventMetric(eventType: string, durationMs: number, errorMessage?: string): void {
    let metric = this.eventMetrics.get(eventType);

    if (!metric) {
      metric = { count: 0, avgDurationMs: 0 };
      this.eventMetrics.set(eventType, metric);
    }

    metric.count++;
    metric.avgDurationMs = (metric.avgDurationMs * (metric.count - 1) + durationMs) / metric.count;

    if (errorMessage) {
      metric.lastError = errorMessage;
    }

    if (this.config.metricsEnabled) {
      metricsHook.recordCustomMetric(`event.${eventType}.duration`, durationMs, 'ms', {
        eventType,
        status: errorMessage ? 'failure' : 'success',
      });
    }
  }

  getEventMetrics(): Record<string, any> {
    const metrics: Record<string, any> = {};

    for (const [eventType, metric] of this.eventMetrics) {
      metrics[eventType] = {
        count: metric.count,
        avgDurationMs: Math.round(metric.avgDurationMs * 100) / 100,
        lastError: metric.lastError,
      };
    }

    return metrics;
  }

  getStats(): {
    totalEventsProcessed: number;
    uniqueEventTypes: number;
    metricsSnapshot: Record<string, any>;
    config: EventFlowConfig;
  } {
    return {
      totalEventsProcessed: this.eventCounter,
      uniqueEventTypes: this.eventMetrics.size,
      metricsSnapshot: this.getEventMetrics(),
      config: this.config,
    };
  }

  // Production Validation Methods

  validateProductionSafety(): { safe: boolean; warnings: string[] } {
    const warnings: string[] = [];

    if (this.config.enableAsyncWorkers) {
      warnings.push('❌ CRITICAL: Async workers are enabled - must be disabled in production');
    }

    if (this.config.enableRealDelivery) {
      warnings.push('❌ CRITICAL: Real notification delivery is enabled - must be disabled in production');
    }

    if (!this.config.idempotencyEnabled) {
      warnings.push('⚠️ WARNING: Idempotency is disabled - may cause duplicate processing');
    }

    if (!this.config.metricsEnabled) {
      warnings.push('⚠️ WARNING: Metrics collection is disabled - reduces observability');
    }

    if (!this.config.retryPolicyEnabled) {
      warnings.push('⚠️ WARNING: Retry policy is disabled - may lose events on transient failures');
    }

    return {
      safe: warnings.length === 0,
      warnings,
    };
  }

  logProductionValidation(): void {
    const validation = this.validateProductionSafety();

    logProviderEvent('EVENT_FLOW', 'production.validation', {
      safe: validation.safe,
      warningCount: validation.warnings.length,
      warnings: validation.warnings,
    });

    if (!validation.safe) {
      validation.warnings.forEach((warning) => {
        logProviderError('EVENT_FLOW', 'production.safety.check', { warning });
      });
    }
  }
}

// Global coordinator instance with safe defaults
export const eventFlowCoordinator = new EventFlowCoordinator({
  enableNotifications: false, // Disabled by default - scaffold only
  enableAsyncWorkers: false, // Disabled by default - must not be enabled in production
  enableRealDelivery: false, // Disabled by default - no real emails/SMS/push
  idempotencyEnabled: true,
  metricsEnabled: true,
  retryPolicyEnabled: true,
});

// Validate on startup
eventFlowCoordinator.logProductionValidation();

// Export initialization function for controlled startup
export function initializeEventFlow(config?: Partial<EventFlowConfig>): EventFlowCoordinator {
  const finalConfig: EventFlowConfig = {
    ...eventFlowCoordinator['config'],
    ...config,
  };

  const coordinator = new EventFlowCoordinator(finalConfig);
  coordinator.logProductionValidation();

  return coordinator;
}
