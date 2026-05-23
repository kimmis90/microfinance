import { HealthStatus, Metric, MetricSnapshot, DistributedTrace } from '@/lib/types/telemetry';
import { logProviderEvent } from '@/lib/logger';

export class HealthCheckService {
  private checks: Map<string, () => Promise<boolean>> = new Map();
  private lastHealthStatus: Map<string, HealthStatus> = new Map();
  private metrics: Metric[] = [];

  registerCheck(service: string, check: () => Promise<boolean>): void {
    this.checks.set(service, check);
    logProviderEvent('HEALTH', 'check.registered', { service });
  }

  async checkHealth(service: string): Promise<HealthStatus> {
    const check = this.checks.get(service);
    if (!check) {
      return {
        service,
        status: 'UNHEALTHY',
        checkedAt: new Date(),
        details: { reason: 'No health check registered' },
      };
    }

    try {
      const healthy = await check();
      const status: HealthStatus = {
        service,
        status: healthy ? 'HEALTHY' : 'DEGRADED',
        checkedAt: new Date(),
      };

      this.lastHealthStatus.set(service, status);
      logProviderEvent('HEALTH', 'check.completed', { service, status: status.status });

      return status;
    } catch (error) {
      const status: HealthStatus = {
        service,
        status: 'UNHEALTHY',
        checkedAt: new Date(),
        details: { error: (error as Error).message },
      };

      this.lastHealthStatus.set(service, status);
      return status;
    }
  }

  async checkAllServices(): Promise<HealthStatus[]> {
    const statuses: HealthStatus[] = [];
    for (const service of this.checks.keys()) {
      statuses.push(await this.checkHealth(service));
    }
    return statuses;
  }

  recordMetric(metric: Metric): void {
    this.metrics.push(metric);

    // Keep only last 1000 metrics
    if (this.metrics.length > 1000) {
      this.metrics = this.metrics.slice(-1000);
    }
  }

  getMetricSnapshot(service: string): MetricSnapshot {
    const serviceMetrics = this.metrics.filter((m) => m.tags?.['service'] === service);

    const requestCount = serviceMetrics.filter((m) => m.name === 'request_count').reduce((sum, m) => sum + m.value, 0);
    const errorCount = serviceMetrics.filter((m) => m.name === 'error_count').reduce((sum, m) => sum + m.value, 0);
    const responseTimes = serviceMetrics.filter((m) => m.name === 'response_time_ms').map((m) => m.value);

    const averageResponseTime = responseTimes.length > 0 ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length : 0;
    const maxResponseTime = responseTimes.length > 0 ? Math.max(...responseTimes) : 0;

    return {
      service,
      timestamp: new Date(),
      requestCount,
      errorCount,
      averageResponseTimeMs: averageResponseTime,
      maxResponseTimeMs: maxResponseTime,
    };
  }
}

export const healthCheckService = new HealthCheckService();

// Default health checks
healthCheckService.registerCheck('EventBus', async () => {
  // Scaffold check
  return true;
});

healthCheckService.registerCheck('JobQueue', async () => {
  // Scaffold check
  return true;
});

healthCheckService.registerCheck('Database', async () => {
  // Scaffold check
  return true;
});
