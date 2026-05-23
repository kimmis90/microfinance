import { Job, JobStatus } from '@/lib/types/jobs';

// Job persistence interface
export interface IJobRepository {
  saveJob(job: Job): Promise<void>;
  getJob(jobId: string): Promise<Job | null>;
  updateJobStatus(jobId: string, status: JobStatus): Promise<void>;
  getJobsByStatus(status: JobStatus, limit?: number): Promise<Job[]>;
  getJobsByType(jobType: string, limit?: number): Promise<Job[]>;
}

// Safe implementation scaffold
export class JobRepository implements IJobRepository {
  async saveJob(_job: Job): Promise<void> {
    // Persistence scaffold only
    return Promise.resolve();
  }

  async getJob(_jobId: string): Promise<Job | null> {
    // Persistence scaffold only
    return null;
  }

  async updateJobStatus(_jobId: string, _status: JobStatus): Promise<void> {
    // Persistence scaffold only
    return Promise.resolve();
  }

  async getJobsByStatus(_status: JobStatus, _limit?: number): Promise<Job[]> {
    // Persistence scaffold only
    return [];
  }

  async getJobsByType(_jobType: string, _limit?: number): Promise<Job[]> {
    // Persistence scaffold only
    return [];
  }
}
