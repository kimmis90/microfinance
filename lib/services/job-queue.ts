import { IJobQueue, Job, JobQueueMessage, JobStatus, DeadLetterQueueEntry, JobProcessingResult } from '@/lib/types/jobs';
import { logProviderEvent, logProviderError } from '@/lib/logger';

interface JobRecord {
  jobId: string;
  jobType: string;
  payload: any;
  status: JobStatus;
  createdAt: Date;
  scheduledFor?: Date;
  startedAt?: Date;
  completedAt?: Date;
  failureReason?: string;
  retryCount: number;
  maxRetries: number;
  correlationId: string;
  traceId: string;
  metadata?: Record<string, unknown>;
}

export class InMemoryJobQueue implements IJobQueue {
  private jobs: Map<string, JobRecord> = new Map();
  private queues: Map<string, string[]> = new Map();
  private deadLetterQueue: DeadLetterQueueEntry[] = [];

  async enqueue<T>(message: JobQueueMessage<T>): Promise<string> {
    const jobRecord: JobRecord = {
      jobId: message.jobId,
      jobType: message.jobType,
      payload: message.payload,
      status: message.scheduledFor && message.scheduledFor > new Date() ? JobStatus.PENDING : JobStatus.PENDING,
      createdAt: new Date(),
      scheduledFor: message.scheduledFor,
      retryCount: 0,
      maxRetries: 3,
      correlationId: message.correlationId,
      traceId: message.traceId,
      metadata: message.metadata,
    };

    this.jobs.set(message.jobId, jobRecord);

    if (!this.queues.has(message.jobType)) {
      this.queues.set(message.jobType, []);
    }
    this.queues.get(message.jobType)!.push(message.jobId);

    logProviderEvent('JOB_QUEUE', 'job.enqueued', {
      jobId: message.jobId,
      jobType: message.jobType,
      priority: message.priority,
      scheduledFor: message.scheduledFor,
    });

    return message.jobId;
  }

  async dequeue(jobType: string): Promise<Job | null> {
    const queue = this.queues.get(jobType);
    if (!queue || queue.length === 0) return null;

    const jobId = queue.shift()!;
    const jobRecord = this.jobs.get(jobId);
    if (!jobRecord) return null;

    return {
      metadata: {
        jobId: jobRecord.jobId,
        jobType: jobRecord.jobType,
        status: jobRecord.status,
        priority: 1,
        createdAt: jobRecord.createdAt,
        retryCount: jobRecord.retryCount,
        maxRetries: jobRecord.maxRetries,
        correlationId: jobRecord.correlationId,
        traceId: jobRecord.traceId,
        metadata: jobRecord.metadata,
      },
      payload: jobRecord.payload,
    };
  }

  async markProcessing(jobId: string): Promise<void> {
    const job = this.jobs.get(jobId);
    if (job) {
      job.status = JobStatus.PROCESSING;
      job.startedAt = new Date();
      logProviderEvent('JOB_QUEUE', 'job.processing', { jobId, jobType: job.jobType });
    }
  }

  async markCompleted(jobId: string, result?: any): Promise<void> {
    const job = this.jobs.get(jobId);
    if (job) {
      job.status = JobStatus.COMPLETED;
      job.completedAt = new Date();
      logProviderEvent('JOB_QUEUE', 'job.completed', { jobId, jobType: job.jobType });
    }
  }

  async markFailed(jobId: string, error: string): Promise<void> {
    const job = this.jobs.get(jobId);
    if (job) {
      job.failureReason = error;
      if (job.retryCount < job.maxRetries) {
        job.status = JobStatus.RETRYING;
        logProviderEvent('JOB_QUEUE', 'job.retrying', { jobId, jobType: job.jobType, retryCount: job.retryCount });
      } else {
        job.status = JobStatus.FAILED;
        logProviderError('JOB_QUEUE', 'job.failed', { jobId, jobType: job.jobType, error });
      }
    }
  }

  async retryJob(jobId: string): Promise<void> {
    const job = this.jobs.get(jobId);
    if (job && job.retryCount < job.maxRetries) {
      job.retryCount++;
      job.status = JobStatus.RETRYING;
      const queue = this.queues.get(job.jobType);
      if (queue) {
        queue.push(jobId);
      }
      logProviderEvent('JOB_QUEUE', 'job.retry.initiated', { jobId, jobType: job.jobType, attempt: job.retryCount });
    }
  }

  async moveToDeadLetter(jobId: string, error: string): Promise<void> {
    const job = this.jobs.get(jobId);
    if (job) {
      job.status = JobStatus.DEAD_LETTERED;
      this.deadLetterQueue.push({
        originalJobId: jobId,
        jobType: job.jobType,
        payload: job.payload,
        lastError: error,
        failureCount: job.retryCount,
        lastAttemptAt: new Date(),
        originalMetadata: job.metadata,
      });

      logProviderError('JOB_QUEUE', 'job.deadlettered', { jobId, jobType: job.jobType, error, attempts: job.retryCount });
    }
  }

  async getJobStatus(jobId: string): Promise<JobStatus | null> {
    return this.jobs.get(jobId)?.status ?? null;
  }

  async getDeadLetterQueue(limit?: number): Promise<DeadLetterQueueEntry[]> {
    return limit ? this.deadLetterQueue.slice(-limit) : this.deadLetterQueue;
  }
}

export const jobQueue = new InMemoryJobQueue();
