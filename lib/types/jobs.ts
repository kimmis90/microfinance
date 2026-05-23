import { TransactionState, TransactionType } from '@/lib/types/transaction';

export enum JobStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  RETRYING = 'RETRYING',
  DEAD_LETTERED = 'DEAD_LETTERED',
}

export enum JobPriority {
  LOW = 0,
  NORMAL = 1,
  HIGH = 2,
  CRITICAL = 3,
}

export interface JobMetadata {
  jobId: string;
  jobType: string;
  status: JobStatus;
  priority: JobPriority;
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

export interface Job<T = any> {
  metadata: JobMetadata;
  payload: T;
}

export interface JobQueueMessage<T = any> {
  jobId: string;
  jobType: string;
  payload: T;
  priority: JobPriority;
  scheduledFor?: Date;
  correlationId: string;
  traceId: string;
  metadata?: Record<string, unknown>;
}

export interface DeadLetterQueueEntry {
  originalJobId: string;
  jobType: string;
  payload: any;
  lastError: string;
  failureCount: number;
  lastAttemptAt: Date;
  originalMetadata?: Record<string, unknown>;
}

export interface JobProcessingResult {
  jobId: string;
  success: boolean;
  result?: any;
  error?: string;
  processingTimeMs: number;
}

export interface IJobQueue {
  enqueue<T>(message: JobQueueMessage<T>): Promise<string>;
  dequeue(jobType: string): Promise<Job | null>;
  markProcessing(jobId: string): Promise<void>;
  markCompleted(jobId: string, result?: any): Promise<void>;
  markFailed(jobId: string, error: string): Promise<void>;
  retryJob(jobId: string): Promise<void>;
  moveToDeadLetter(jobId: string, error: string): Promise<void>;
  getJobStatus(jobId: string): Promise<JobStatus | null>;
  getDeadLetterQueue(limit?: number): Promise<DeadLetterQueueEntry[]>;
}

export interface IJobWorker {
  workerId: string;
  jobType: string;
  process(job: Job): Promise<JobProcessingResult>;
}
