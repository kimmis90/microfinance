import { DomainEvent } from '@/lib/types/events';

export type ClusterMode = 'sandbox' | 'standalone' | 'clustered';

export enum CoordinationEventType {
  NODE_JOINED = 'NODE_JOINED',
  NODE_LEFT = 'NODE_LEFT',
  LEADER_ELECTED = 'LEADER_ELECTED',
  LEADER_RELINQUISHED = 'LEADER_RELINQUISHED',
  LOCK_ACQUIRED = 'LOCK_ACQUIRED',
  LOCK_RELEASED = 'LOCK_RELEASED',
  EVENT_PARTITION_ASSIGNED = 'EVENT_PARTITION_ASSIGNED',
  WORKER_HEARTBEAT = 'WORKER_HEARTBEAT',
  CONFLICT_DETECTED = 'CONFLICT_DETECTED',
  STATE_SYNC_REQUIRED = 'STATE_SYNC_REQUIRED',
}

export interface NodeInstanceInfo {
  nodeId: string;
  serviceName: string;
  clusterId: string;
  host: string;
  instanceType: string;
  region?: string;
  startedAt: Date;
  clusterMode: ClusterMode;
  metadata?: Record<string, unknown>;
}

export interface CoordinationEvent {
  id: string;
  eventType: CoordinationEventType;
  sourceNode: NodeInstanceInfo;
  timestamp: Date;
  payload?: Record<string, unknown>;
}

export interface LeaderElectionState {
  leaderNode?: NodeInstanceInfo;
  term: number;
  electedAt?: Date;
  isLeader: boolean;
  lastChangedAt: Date;
}

export interface ILeaderElectionCoordinator {
  campaignLeader(nodeInfo: NodeInstanceInfo): Promise<LeaderElectionState>;
  resignLeader(nodeInfo: NodeInstanceInfo): Promise<void>;
  getCurrentLeader(): Promise<LeaderElectionState>;
  onLeaderChange(handler: (state: LeaderElectionState) => void): void;
  isLeader(nodeId: string): Promise<boolean>;
}

export interface ClusterDiagnosticsReport {
  clusterId: string;
  nodeCount: number;
  leader?: NodeInstanceInfo;
  healthStatus: 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY';
  lastUpdated: Date;
  details?: Record<string, unknown>;
}

export interface IClusterCoordinator {
  nodeInfo: NodeInstanceInfo;
  getClusterMembers(): Promise<NodeInstanceInfo[]>;
  publishCoordinationEvent(event: CoordinationEvent): Promise<void>;
  getLastCoordinationEvent(): Promise<CoordinationEvent | null>;
  getClusterDiagnostics(): Promise<ClusterDiagnosticsReport>;
}

export interface DistributedExecutionContext {
  correlationId: string;
  traceId: string;
  nodeId: string;
  clusterId?: string;
  requestFingerprint?: string;
  executionMode: ClusterMode;
}

export interface SharedRequestFingerprint {
  algorithm: 'JSON_SERIALIZATION' | 'SHA256' | 'CRC32';
  fingerprint: string;
  createdAt: Date;
  sourceService: string;
  metadata?: Record<string, unknown>;
}

export interface DistributedIdempotencyRecord {
  requestFingerprint: SharedRequestFingerprint;
  idempotencyKey: string;
  createdAt: Date;
  lastSeenAt: Date;
  ownerNodeId: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  metadata?: Record<string, unknown>;
}

export interface IIdempotencyCoordinator {
  checkDuplicate(
    requestFingerprint: SharedRequestFingerprint,
    idempotencyKey: string
  ): Promise<DistributedIdempotencyRecord | null>;
  recordRequest(
    requestFingerprint: SharedRequestFingerprint,
    idempotencyKey: string,
    ownerNodeId: string,
    metadata?: Record<string, unknown>
  ): Promise<DistributedIdempotencyRecord>;
  markCompleted(idempotencyKey: string, result?: unknown): Promise<void>;
  markFailed(idempotencyKey: string, reason: string): Promise<void>;
}

export interface EventPartitionKey {
  partitionId: string;
  eventType: string;
  aggregateId: string;
  rangeStart?: Date;
  rangeEnd?: Date;
}

export interface EventStreamShard {
  shardId: string;
  partitions: EventPartitionKey[];
  primaryNodeId: string;
  lastCheckpoint?: Date;
  metadata?: Record<string, unknown>;
}

export interface EventProcessingOrder {
  partition: EventPartitionKey;
  sequence: number;
  orderingKey: string;
  preferredNodeId?: string;
}

export interface IEventStreamCoordinator {
  assignPartition(partition: EventPartitionKey, ownerNode: NodeInstanceInfo): Promise<EventStreamShard>;
  refreshPartitionAssignments(): Promise<EventStreamShard[]>;
  synchronizeEventStream(aggregateId: string, since?: Date): Promise<DomainEvent[]>;
  replayPartition(partitionId: string, fromSequence?: number): Promise<DomainEvent[]>;
  getPartitionStatus(partitionId: string): Promise<EventStreamShard | null>;
}

export interface WorkerRegistrationRecord {
  workerId: string;
  jobType: string;
  nodeId: string;
  registeredAt: Date;
  lastHeartbeatAt: Date;
  status: 'REGISTERED' | 'ACTIVE' | 'IDLE' | 'FAILED';
  metadata?: Record<string, unknown>;
}

export interface WorkerHeartbeatRecord {
  workerId: string;
  nodeId: string;
  jobType: string;
  heartbeatAt: Date;
  healthStatus: 'OK' | 'WARN' | 'ERROR';
  currentJobs: number;
  metadata?: Record<string, unknown>;
}

export interface JobOwnershipRecord {
  jobId: string;
  ownerWorkerId: string;
  ownerNodeId: string;
  acquiredAt: Date;
  expiresAt: Date;
  leaseDurationMs: number;
  status: 'OWNED' | 'RELEASED' | 'STOLEN';
  metadata?: Record<string, unknown>;
}

export interface IWorkerCoordinator {
  registerWorker(record: WorkerRegistrationRecord): Promise<void>;
  heartbeat(record: WorkerHeartbeatRecord): Promise<void>;
  claimJobOwnership(
    jobId: string,
    workerId: string,
    nodeInfo: NodeInstanceInfo,
    leaseDurationMs: number
  ): Promise<JobOwnershipRecord>;
  releaseJobOwnership(jobId: string, workerId: string): Promise<void>;
  getWorkerStatus(workerId: string): Promise<WorkerRegistrationRecord | null>;
  getOwnedJobs(workerId: string): Promise<JobOwnershipRecord[]>;
  coordinateFailover(workerId: string): Promise<JobOwnershipRecord[]>;
}

export interface OptimisticConcurrencyPolicy {
  enabled: boolean;
  maxRetries: number;
  conflictWindowMs: number;
  metadata?: Record<string, unknown>;
}

export interface ConcurrencyConflict {
  resource: string;
  ownerNodeId: string;
  conflictingNodeId: string;
  conflictDetectedAt: Date;
  conflictType: 'VERSION_MISMATCH' | 'LOCK_CONTENTION' | 'TIMESTAMP_DRIFT' | 'TRANSACTION_CONFLICT';
  details?: Record<string, unknown>;
}

export interface DistributedStateValidationResult {
  valid: boolean;
  conflicts: ConcurrencyConflict[];
  checkedAt: Date;
  summary: string;
}

export interface ClusterHealthDiagnostic {
  nodeInfo: NodeInstanceInfo;
  clusterId: string;
  clusterMode: ClusterMode;
  activeNodes: number;
  leaderNodeId?: string;
  lastHeartbeatAt?: Date;
  partitionHealth: 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY';
  concurrencyConflicts: number;
  replayLagMs: number;
  diagnostics?: Record<string, unknown>;
}

export interface EventPartitionStatus {
  partitionId: string;
  assignedTo?: string;
  lastProcessedSequence?: number;
  pendingReplays: boolean;
  metadata?: Record<string, unknown>;
}

export interface DistributedEventReplayPlan {
  partitionId: string;
  fromSequence: number;
  requestedByNodeId: string;
  scheduledAt: Date;
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  metadata?: Record<string, unknown>;
}
