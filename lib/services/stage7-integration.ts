// Stage 7 Integration Index - Event Bus, Job Pipeline, and Notification Orchestration

export { InternalEventBus, eventBus } from '@/lib/services/event-bus';
export type { InMemoryEventStore } from '@/lib/services/event-store';
export { eventStore, durableEventStore } from '@/lib/services/event-store';
export { transactionRepository, ledgerRepository, auditRepository, webhookRepository } from '@/lib/services/persistence-context';
export { InMemoryJobQueue, jobQueue } from '@/lib/services/job-queue';
export { NotificationService } from '@/lib/services/notification-service';
export { NotificationOrchestrator, notificationOrchestrator } from '@/lib/services/notification-orchestrator';
export {
  EmailNotificationProvider,
  SMSNotificationProvider,
  PushNotificationProvider,
  InAppNotificationProvider,
  NotificationProviderRegistry,
  notificationRegistry,
} from '@/lib/services/notification-providers';
export {
  TransactionCreatedHandler,
  TransactionPendingHandler,
  TransactionCompletedHandler,
  TransactionFailedHandler,
  LedgerEntryPreparedHandler,
  WebhookVerifiedHandler,
  DomainEventDispatcher,
  eventDispatcher,
} from '@/lib/services/domain-event-handlers';
export { IdempotencyService } from '@/lib/services/idempotency-service';
export { HealthCheckService, healthCheckService } from '@/lib/services/health-check';

// Worker Abstraction Layer
export type { WorkerConfig } from '@/lib/services/worker-abstraction';
export { JobWorker, WorkerPool, workerPool } from '@/lib/services/worker-abstraction';

// Distributed Coordination & Cluster Foundations
export type {
  ClusterMode,
  NodeInstanceInfo,
  CoordinationEvent,
  CoordinationEventType,
  LeaderElectionState,
  IClusterCoordinator,
  ILeaderElectionCoordinator,
  DistributedExecutionContext,
  SharedRequestFingerprint,
  DistributedIdempotencyRecord,
  IIdempotencyCoordinator,
  EventPartitionKey,
  EventStreamShard,
  EventProcessingOrder,
  IEventStreamCoordinator,
  WorkerRegistrationRecord,
  WorkerHeartbeatRecord,
  JobOwnershipRecord,
  IWorkerCoordinator,
  OptimisticConcurrencyPolicy,
  ConcurrencyConflict,
  DistributedStateValidationResult,
  ClusterHealthDiagnostic,
} from '@/lib/types/distributed-architecture';
export {
  SandboxClusterCoordinator,
  SandboxLeaderElectionCoordinator,
  SandboxDistributedLockManager,
  SandboxIdempotencyCoordinator,
  SandboxEventStreamCoordinator,
  SandboxWorkerCoordinator,
  ClusterDiagnosticsService,
} from '@/lib/services/distributed-coordination';

// Failure Handling & Reliability
export {
  FailureIsolationManager,
  failureIsolationManager,
  ErrorBoundaryImplementation,
  AsyncExecutionManager,
  asyncExecutionManager,
  RetryableEventHandler,
  retryableHandler,
} from '@/lib/services/failure-handling';

// Idempotent Processing
export type { IdempotencyRecord } from '@/lib/services/idempotent-processor';
export {
  IdempotentProcessor,
  IdempotentEventHandlerWrapper,
  idempotentProcessor,
} from '@/lib/services/idempotent-processor';

// Notification Templates
export type { TemplateRenderContext, RenderedTemplate } from '@/lib/services/notification-template-engine';
export {
  NotificationTemplateEngine,
  NotificationPayloadBuilder,
  notificationTemplateEngine,
  createDefaultTemplates,
} from '@/lib/services/notification-template-engine';

// Observability
export type { ObservabilityConfig, MetricsHook, InternalMonitoringEvent } from '@/lib/services/observability-integration';
export {
  StructuredTelemetryCollector,
  telemetryCollector,
  DistributedTracingCollector,
  tracingCollector,
  MetricsHookImpl,
  metricsHook,
  InternalMonitoringEventBus,
  monitoringEventBus,
} from '@/lib/services/observability-integration';

// Type Exports
export type { IEventPublisher, IEventSubscriber, EventHandler, InternalBusMessage, EventBusConfig, EventPublishResult } from '@/lib/types/event-bus';
export type {
  DomainEvent,
  TransactionCreatedEvent,
  TransactionPendingEvent,
  TransactionCompletedEvent,
  TransactionFailedEvent,
  LedgerEntryPreparedEvent,
  WebhookVerifiedEvent,
  AnyDomainEvent,
  EventStore,
} from '@/lib/types/events';
export type {
  JobStatus,
  JobPriority,
  JobMetadata,
  Job,
  JobQueueMessage,
  DeadLetterQueueEntry,
  JobProcessingResult,
  IJobQueue,
  IJobWorker,
} from '@/lib/types/jobs';
export type {
  NotificationChannel,
  NotificationType,
  NotificationTemplate,
  NotificationPayload,
  EmailNotificationRequest,
  SMSNotificationRequest,
  PushNotificationRequest,
  InAppNotificationRequest,
  NotificationProviderResult,
  INotificationProvider,
  NotificationDeliveryRecord,
  NotificationAudit,
} from '@/lib/types/notifications';
export type {
  Telemetry,
  Metric,
  MetricSnapshot,
  DistributedTrace,
  CorrelationContext,
  HealthStatus,
} from '@/lib/types/telemetry';
export type {
  RetryPolicy,
  RetryContext,
  IIdempotentHandler,
  FailureIsolation,
  ErrorBoundary,
  BoundaryError,
  AsyncExecutionContract,
} from '@/lib/types/reliability';
