/**
 * Stage 9: Financial Reporting & Analytics Service
 * Tracks financial metrics, transaction analytics, operational dashboards
 * Data aggregation and analysis only, no execution
 */

export interface FinancialMetric {
  id: string;
  metricType: string;
  value: number;
  currency?: string;
  period: string;
  timestamp: Date;
  metadata: Record<string, unknown>;
}

export interface TransactionAnalytics {
  period: string;
  totalTransactions: number;
  totalAmount: number;
  averageTransactionSize: number;
  successRate: number;
  failureRate: number;
  medianTransactionTime: number;
  transactionsByType: Record<string, number>;
  transactionsByStatus: Record<string, number>;
}

export interface OperationalDashboardData {
  id: string;
  dashboardDate: Date;
  activeUsers: number;
  totalWallets: number;
  dailyTransactionVolume: number;
  dailyTransactionValue: number;
  averageTransactionValue: number;
  peakTransactionTime: string;
  systemUptime: number;
  errorRate: number;
  topTransactionTypes: Array<{ type: string; count: number }>;
  alerts: string[];
}

export interface AuditExport {
  id: string;
  exportDate: Date;
  format: 'JSON' | 'CSV' | 'PDF';
  records: number;
  fileLocation?: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  completedAt?: Date;
}

export class FinancialReportingService {
  private metrics: Map<string, FinancialMetric> = new Map();
  private dashboards: Map<string, OperationalDashboardData> = new Map();
  private exports: Map<string, AuditExport> = new Map();

  async recordMetric(
    metricType: string,
    value: number,
    period: string,
    currency?: string,
    metadata?: Record<string, unknown>
  ): Promise<FinancialMetric> {
    const metricId = `metric-${Date.now()}`;

    const metric: FinancialMetric = {
      id: metricId,
      metricType,
      value,
      currency,
      period,
      timestamp: new Date(),
      metadata: metadata || {},
    };

    this.metrics.set(metricId, metric);
    return metric;
  }

  async getTransactionAnalytics(period: string): Promise<TransactionAnalytics> {
    const relevantMetrics = Array.from(this.metrics.values()).filter((m) => m.period === period);

    const totalTransactions = relevantMetrics.filter((m) => m.metricType === 'TRANSACTION_COUNT').reduce((sum, m) => sum + m.value, 0);
    const totalAmount = relevantMetrics.filter((m) => m.metricType === 'TRANSACTION_AMOUNT').reduce((sum, m) => sum + m.value, 0);
    const successCount = relevantMetrics.filter((m) => m.metricType === 'SUCCESS_COUNT').reduce((sum, m) => sum + m.value, 0);
    const failureCount = relevantMetrics.filter((m) => m.metricType === 'FAILURE_COUNT').reduce((sum, m) => sum + m.value, 0);

    return {
      period,
      totalTransactions,
      totalAmount,
      averageTransactionSize: totalTransactions > 0 ? totalAmount / totalTransactions : 0,
      successRate: totalTransactions > 0 ? (successCount / totalTransactions) * 100 : 0,
      failureRate: totalTransactions > 0 ? (failureCount / totalTransactions) * 100 : 0,
      medianTransactionTime: 1500, // milliseconds
      transactionsByType: {},
      transactionsByStatus: {},
    };
  }

  async createDashboard(dashboardData: OperationalDashboardData): Promise<OperationalDashboardData> {
    const dashboardId = `dash-${Date.now()}`;
    dashboardData.id = dashboardId;

    this.dashboards.set(dashboardId, dashboardData);
    return dashboardData;
  }

  async getDashboard(dashboardId: string): Promise<OperationalDashboardData> {
    const dashboard = this.dashboards.get(dashboardId);
    if (!dashboard) {
      throw new Error(`Dashboard ${dashboardId} not found`);
    }
    return dashboard;
  }

  async getCurrentDashboard(): Promise<OperationalDashboardData> {
    const dashboards = Array.from(this.dashboards.values()).sort((a, b) => b.dashboardDate.getTime() - a.dashboardDate.getTime());

    if (dashboards.length === 0) {
      return this.createDashboard({
        id: '',
        dashboardDate: new Date(),
        activeUsers: 0,
        totalWallets: 0,
        dailyTransactionVolume: 0,
        dailyTransactionValue: 0,
        averageTransactionValue: 0,
        peakTransactionTime: '14:00',
        systemUptime: 99.9,
        errorRate: 0.1,
        topTransactionTypes: [],
        alerts: [],
      });
    }

    return dashboards[0];
  }

  async requestAuditExport(format: 'JSON' | 'CSV' | 'PDF', recordCount?: number): Promise<AuditExport> {
    const exportId = `export-${Date.now()}`;

    const auditExport: AuditExport = {
      id: exportId,
      exportDate: new Date(),
      format,
      records: recordCount || 0,
      status: 'PENDING',
    };

    this.exports.set(exportId, auditExport);
    return auditExport;
  }

  async getExportStatus(exportId: string): Promise<AuditExport> {
    const auditExport = this.exports.get(exportId);
    if (!auditExport) {
      throw new Error(`Export ${exportId} not found`);
    }

    // Simulate export processing
    if (auditExport.status === 'PENDING') {
      auditExport.status = 'PROCESSING';
    } else if (auditExport.status === 'PROCESSING' && Date.now() - auditExport.exportDate.getTime() > 5000) {
      auditExport.status = 'COMPLETED';
      auditExport.completedAt = new Date();
      auditExport.fileLocation = `/exports/${exportId}.${auditExport.format.toLowerCase()}`;
    }

    return auditExport;
  }

  async listMetrics(metricType?: string, period?: string): Promise<FinancialMetric[]> {
    let metrics = Array.from(this.metrics.values());

    if (metricType) {
      metrics = metrics.filter((m) => m.metricType === metricType);
    }
    if (period) {
      metrics = metrics.filter((m) => m.period === period);
    }

    return metrics.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  async generateWeeklyReport(): Promise<Record<string, unknown>> {
    const analytics = await this.getTransactionAnalytics('WEEKLY');
    const dashboard = await this.getCurrentDashboard();

    return {
      reportDate: new Date(),
      period: 'WEEKLY',
      transactionAnalytics: analytics,
      operationalMetrics: {
        activeUsers: dashboard.activeUsers,
        totalWallets: dashboard.totalWallets,
        systemUptime: dashboard.systemUptime,
        errorRate: dashboard.errorRate,
      },
      summary: {
        totalTransactions: analytics.totalTransactions,
        totalValue: analytics.totalAmount,
        averageSize: analytics.averageTransactionSize,
        successRate: analytics.successRate,
      },
    };
  }

  async generateMonthlyReport(): Promise<Record<string, unknown>> {
    const analytics = await this.getTransactionAnalytics('MONTHLY');
    const dashboard = await this.getCurrentDashboard();

    return {
      reportDate: new Date(),
      period: 'MONTHLY',
      transactionAnalytics: analytics,
      operationalMetrics: {
        activeUsers: dashboard.activeUsers,
        totalWallets: dashboard.totalWallets,
        systemUptime: dashboard.systemUptime,
        errorRate: dashboard.errorRate,
      },
      summary: {
        totalTransactions: analytics.totalTransactions,
        totalValue: analytics.totalAmount,
        averageSize: analytics.averageTransactionSize,
        successRate: analytics.successRate,
      },
    };
  }
}
