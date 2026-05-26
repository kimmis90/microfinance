import { logProviderEvent, logProviderError } from '@/lib/logger';
import { sandbox } from '@/lib/testing/sandbox';
import { NoopDistributedLockManager } from '@/lib/persistence/distributed-lock';
import type { DistributedLockHandle, DistributedLockRequest } from '@/lib/persistence/distributed-lock';
import type { DomainEvent } from '@/lib/types/events';
import { createNodeInstanceInfo } from '@/lib/config/cluster-config';
import type {
  ClusterDiagnosticsReport,
  ClusterHealthDiagnostic,
  CoordinationEvent,
  CoordinationEventType,
  EventPartitionKey,
  EventProcessingOrder,
  EventStreamShard,
  IClusterCoordinator,
  IEventStreamCoordinator,
  IIdempotencyCoordinator,
  ILeaderElectionCoordinator,
  IWorkerCoordinator,
  JobOwnershipRecord,
  LeaderElectionState,
  NodeInstanceInfo,
  SharedRequestFingerprint,
  DistributedIdempotencyRecord,
  WorkerHeartbeatRecord,
  WorkerRegistrationRecord,
} from '@/lib/types/distributed-architecture';

export class SandboxLeaderElectionCoordinator implements ILeaderElectionCoordinator {
  private leaderState: LeaderElectionState;
  private listeners: Array<(state: LeaderElectionState) => void> = [];

  constructor(private nodeInfo: NodeInstanceInfo) {
    sandbox.assertSandboxMode();
    this.leaderState = {
      leaderNode: undefined,
      term: 0,
      electedAt: undefined,
      isLeader: false,
      lastChangedAt: new Date(),
    };
  }

  async campaignLeader(nodeInfo: NodeInstanceInfo): Promise<LeaderElectionState> {
    this.leaderState = {
      leaderNode: nodeInfo,
      term: this.leaderState.term + 1,
      electedAt: new Date(),
      isLeader: nodeInfo.nodeId === this.nodeInfo.nodeId,
      lastChangedAt: new Date(),
    };
    this.emitLeaderChange();
    logProviderEvent('CLUSTER', 'leader.campaigned', { nodeId: nodeInfo.nodeId, term: this.leaderState.term });
    return this.leaderState;
  }

  async resignLeader(nodeInfo: NodeInstanceInfo): Promise<void> {
    if (this.leaderState.leaderNode?.nodeId === nodeInfo.nodeId) {
      this.leaderState = {
        leaderNode: undefined,
        term: this.leaderState.term + 1,
        electedAt: undefined,
        isLeader: false,
        lastChangedAt: new Date(),
      };
      this.emitLeaderChange();
      logProviderEvent('CLUSTER', 'leader.resigned', { nodeId: nodeInfo.nodeId });
    }
  }

  async getCurrentLeader(): Promise<LeaderElectionState> {
    return this.leaderState;
  }

  onLeaderChange(handler: (state: LeaderElectionState) => void): void {
    this.listeners.push(handler);
  }

  async isLeader(nodeId: string): Promise<boolean> {
    return this.leaderState.leaderNode?.nodeId === nodeId;
  }

  private emitLeaderChange() {
    for (const callback of this.listeners) {
      callback(this.leaderState);
    }
  }
}

export class SandboxClusterCoordinator implements IClusterCoordinator {
  nodeInfo: NodeInstanceInfo;
  private readonly events: CoordinationEvent[] = [];
  private readonly members: NodeInstanceInfo[] = [];
  private readonly leaderElection: SandboxLeaderElectionCoordinator;

  constructor(nodeInfo?: NodeInstanceInfo) {
    sandbox.assertSandboxMode();
    this.nodeInfo = nodeInfo ?? createNodeInstanceInfo();
    this.members.push(this.nodeInfo);
    this.leaderElection = new SandboxLeaderElectionCoordinator(this.nodeInfo);
  }

  async getClusterMembers(): Promise<NodeInstanceInfo[]> {
    return [...this.members];
  }

  async publishCoordinationEvent(event: CoordinationEvent): Promise<void> {
    this.events.push(event);
    logProviderEvent('CLUSTER', 'coordination.event.published', {
      eventType: event.eventType,
      sourceNode: event.sourceNode.nodeId,
      payload: event.payload,
    });
  }

  async getLastCoordinationEvent(): Promise<CoordinationEvent | null> {
    return this.events[this.events.length - 1] ?? null;
  }

  async getClusterDiagnostics(): Promise<ClusterDiagnosticsReport> {
    return {
      clusterId: this.nodeInfo.clusterId,
      nodeCount: this.members.length,
      leader: (await this.leaderElection.getCurrentLeader()).leaderNode,
      healthStatus: 'HEALTHY',
      lastUpdated: new Date(),
      details: {
        sandbox: true,
        clusterMode: this.nodeInfo.clusterMode,
        activeNodes: this.members.length,
        lastEvent: this.events.length ? this.events[this.events.length - 1].eventType : undefined,
      },
    };
  }
}

export class SandboxDistributedLockManager extends NoopDistributedLockManager {
  private activeLocks: Map<string, { expiresAt: Date; ownerId: string }> = new Map();

  async acquireForTransaction(request: { resource: string; ownerId: string; transactionId: string; ttlMs?: number; waitTimeoutMs?: number; lockMode?: 'exclusive' | 'shared'; metadata?: Record<string, unknown>; }): Promise<DistributedLockHandle> {
    const handle = await super.acquire(request);
    this.activeLocks.set(handle.resource, { expiresAt: handle.expiresAt, ownerId: request.ownerId });
    logProviderEvent('LOCK', 'transaction.lock.acquired', {
      resource: handle.resource,
      ownerId: handle.ownerId,
      transactionId: request.transactionId,
      lockMode: request.lockMode ?? 'exclusive',
    });
    return handle;
  }

  async releaseTransactionLocks(transactionId: string): Promise<void> {
    for (const [resource, lock] of this.activeLocks.entries()) {
      if (resource.includes(transactionId) || lock.ownerId === transactionId) {
        this.activeLocks.delete(resource);
      }
    }
    logProviderEvent('LOCK', 'transaction.locks.released', { transactionId });
  }

  async acquire(request: DistributedLockRequest): Promise<DistributedLockHandle> {
    const handle = await super.acquire(request);
    this.activeLocks.set(handle.resource, { expiresAt: handle.expiresAt, ownerId: handle.ownerId });
    return handle;
  }

  async release(handle: DistributedLockHandle): Promise<void> {
    await super.release(handle);
    this.activeLocks.delete(handle.resource);
    logProviderEvent('LOCK', 'lock.released', {
      resource: handle.resource,
      ownerId: handle.ownerId,
    });
  }

  async isLocked(resource: string): Promise<boolean> {
    const active = this.activeLocks.get(resource);
    if (!active) return false;
    return active.expiresAt.getTime() > Date.now();
  }

  async simulateDeadlockPrevention(): Promise<void> {
    logProviderEvent('LOCK', 'deadlock.prevention.scaffolded', { sandbox: true });
  }
}

export class SandboxIdempotencyCoordinator implements IIdempotencyCoordinator {
  private records = new Map<string, DistributedIdempotencyRecord>();

  async checkDuplicate(
    requestFingerprint: SharedRequestFingerprint,
    idempotencyKey: string
  ): Promise<DistributedIdempotencyRecord | null> {
    const existing = this.records.get(idempotencyKey);
    if (!existing) return null;
    if (existing.requestFingerprint.fingerprint === requestFingerprint.fingerprint) {
      logProviderEvent('IDEMPOTENCY', 'duplicate.request.detected', { idempotencyKey });
      return existing;
    }
    logProviderError('IDEMPOTENCY', 'fingerprint.mismatch', { idempotencyKey, existingFingerprint: existing.requestFingerprint, requestFingerprint });
    return null;
  }

  async recordRequest(
    requestFingerprint: SharedRequestFingerprint,
    idempotencyKey: string,
    ownerNodeId: string,
    metadata?: Record<string, unknown>
  ): Promise<DistributedIdempotencyRecord> {
    const record: DistributedIdempotencyRecord = {
      requestFingerprint,
      idempotencyKey,
      createdAt: new Date(),
      lastSeenAt: new Date(),
      ownerNodeId,
      status: 'PENDING',
      metadata,
    };
    this.records.set(idempotencyKey, record);
    logProviderEvent('IDEMPOTENCY', 'request.recorded', { idempotencyKey, ownerNodeId });
    return record;
  }

  async markCompleted(idempotencyKey: string, result?: unknown): Promise<void> {
    const record = this.records.get(idempotencyKey);
    if (!record) {
      logProviderError('IDEMPOTENCY', 'record.not_found', { idempotencyKey });
      return;
    }
    record.status = 'COMPLETED';
    record.lastSeenAt = new Date();
    record.metadata = { ...record.metadata, result, completedAt: new Date() };
    this.records.set(idempotencyKey, record);
    logProviderEvent('IDEMPOTENCY', 'request.completed', { idempotencyKey });
  }

  async markFailed(idempotencyKey: string, reason: string): Promise<void> {
    const record = this.records.get(idempotencyKey);
    if (!record) {
      logProviderError('IDEMPOTENCY', 'record.not_found', { idempotencyKey });
      return;
    }
    record.status = 'FAILED';
    record.lastSeenAt = new Date();
    record.metadata = { ...record.metadata, failureReason: reason, failedAt: new Date() };
    this.records.set(idempotencyKey, record);
    logProviderEvent('IDEMPOTENCY', 'request.failed', { idempotencyKey, reason });
  }
}

export class SandboxEventStreamCoordinator implements IEventStreamCoordinator {
  private partitions: Map<string, EventStreamShard> = new Map();

  constructor(private readonly nodeInfo: NodeInstanceInfo) {
    sandbox.assertSandboxMode();
  }

  async assignPartition(partition: EventPartitionKey, ownerNode: NodeInstanceInfo): Promise<EventStreamShard> {
    const shard: EventStreamShard = {
      shardId: partition.partitionId,
      partitions: [partition],
      primaryNodeId: ownerNode.nodeId,
      lastCheckpoint: new Date(),
      metadata: { sandbox: true },
    };
    this.partitions.set(partition.partitionId, shard);
    logProviderEvent('EVENT_STREAM', 'partition.assigned', {
      partitionId: partition.partitionId,
      ownerNodeId: ownerNode.nodeId,
    });
    return shard;
  }

  async refreshPartitionAssignments(): Promise<EventStreamShard[]> {
    return Array.from(this.partitions.values());
  }

  async synchronizeEventStream(aggregateId: string, since?: Date): Promise<DomainEvent[]> {
    logProviderEvent('EVENT_STREAM', 'stream.synchronization.scaffolded', {
      aggregateId,
      since,
      sandbox: true,
    });
    return [];
  }

  async replayPartition(partitionId: string, fromSequence?: number): Promise<DomainEvent[]> {
    logProviderEvent('EVENT_STREAM', 'partition.replay.scaffolded', {
      partitionId,
      fromSequence,
      sandbox: true,
    });
    return [];
  }

  async getPartitionStatus(partitionId: string): Promise<EventStreamShard | null> {
    return this.partitions.get(partitionId) ?? null;
  }
}

export class SandboxWorkerCoordinator implements IWorkerCoordinator {
  private workers = new Map<string, WorkerRegistrationRecord>();
  private heartbeats = new Map<string, WorkerHeartbeatRecord>();
  private ownership: Map<string, JobOwnershipRecord> = new Map();

  constructor(private readonly nodeInfo: NodeInstanceInfo) {
    sandbox.assertSandboxMode();
  }

  async registerWorker(record: WorkerRegistrationRecord): Promise<void> {
    this.workers.set(record.workerId, record);
    logProviderEvent('WORKER', 'worker.registered', { workerId: record.workerId, nodeId: record.nodeId });
  }

  async heartbeat(record: WorkerHeartbeatRecord): Promise<void> {
    this.heartbeats.set(record.workerId, record);
    logProviderEvent('WORKER', 'worker.heartbeat', {
      workerId: record.workerId,
      nodeId: record.nodeId,
      healthStatus: record.healthStatus,
    });
  }

  async claimJobOwnership(
    jobId: string,
    workerId: string,
    nodeInfo: NodeInstanceInfo,
    leaseDurationMs: number
  ): Promise<JobOwnershipRecord> {
    const now = new Date();
    const ownership: JobOwnershipRecord = {
      jobId,
      ownerWorkerId: workerId,
      ownerNodeId: nodeInfo.nodeId,
      acquiredAt: now,
      expiresAt: new Date(now.getTime() + leaseDurationMs),
      leaseDurationMs,
      status: 'OWNED',
      metadata: { sandbox: true },
    };
    this.ownership.set(jobId, ownership);
    logProviderEvent('WORKER', 'job.ownership.claimed', {
      jobId,
      workerId,
      nodeId: nodeInfo.nodeId,
      leaseDurationMs,
    });
    return ownership;
  }

  async releaseJobOwnership(jobId: string, workerId: string): Promise<void> {
    const record = this.ownership.get(jobId);
    if (record && record.ownerWorkerId === workerId) {
      record.status = 'RELEASED';
      this.ownership.set(jobId, record);
      logProviderEvent('WORKER', 'job.ownership.released', { jobId, workerId });
    }
  }

  async getWorkerStatus(workerId: string): Promise<WorkerRegistrationRecord | null> {
    return this.workers.get(workerId) ?? null;
  }

  async getOwnedJobs(workerId: string): Promise<JobOwnershipRecord[]> {
    return Array.from(this.ownership.values()).filter((record) => record.ownerWorkerId === workerId);
  }

  async coordinateFailover(workerId: string): Promise<JobOwnershipRecord[]> {
    const failoverJobs = Array.from(this.ownership.values()).filter(
      (record) => record.ownerWorkerId === workerId && record.status === 'OWNED'
    );
    for (const record of failoverJobs) {
      record.status = 'RELEASED';
      this.ownership.set(record.jobId, record);
    }
    logProviderEvent('WORKER', 'job.failover.coordinated', { workerId, jobCount: failoverJobs.length });
    return failoverJobs;
  }
}

export class ClusterDiagnosticsService {
  constructor(private readonly coordinator: IClusterCoordinator) {
    sandbox.assertSandboxMode();
  }

  async collectDiagnostics(): Promise<ClusterDiagnosticsReport> {
    return this.coordinator.getClusterDiagnostics();
  }

  async assessHealth(): Promise<ClusterHealthDiagnostic> {
    const diagnostics = await this.coordinator.getClusterDiagnostics();
    return {
      nodeInfo: this.coordinator.nodeInfo,
      clusterId: diagnostics.clusterId,
      clusterMode: this.coordinator.nodeInfo.clusterMode,
      activeNodes: diagnostics.nodeCount,
      leaderNodeId: diagnostics.leader?.nodeId,
      lastHeartbeatAt: new Date(),
      partitionHealth: 'HEALTHY',
      concurrencyConflicts: 0,
      replayLagMs: 0,
      diagnostics: diagnostics.details,
    };
  }
}
