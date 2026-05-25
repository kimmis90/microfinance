/**
 * Stage 9: Reporting & Analytics Expansion
 * Financial metrics, transaction analytics, operational dashboard contracts, audit export
 * Comprehensive reporting for business intelligence and compliance
 */

// =============================================================================
// Financial Metrics
// =============================================================================

export interface FinancialMetrics {
  id: string;
  period: DateRange;
  currency: string;
  metrics: {
    totalTransactions: number;
    totalVolume: bigint;
    averageTransaction: bigint;
    medianTransaction: bigint;
    minTransaction: bigint;
    maxTransaction: bigint;
  };
  byOperationType: Record<string, OperationMetrics>;
  byCustomerSegment: Record<string, SegmentMetrics>;
  profitability: ProfitabilityMetrics;
  efficiency: EfficiencyMetrics;
  generatedAt: Date;
}

export interface DateRange {
  startDate: Date;
  endDate: Date;
}

export interface OperationMetrics {
  operationType: string;
  transactionCount: number;
  totalVolume: bigint;
  averageAmount: bigint;
  successRate: number;
  failureRate: number;
  averageProcessingTime: number;
  totalFees: bigint;
}

export interface SegmentMetrics {
  segment: string;
  customerCount: number;
  activeCustomers: number;
  transactionCount: number;
  totalVolume: bigint;
  averageTransaction: bigint;
  retentionRate: number;
  churnRate: number;
}

export interface ProfitabilityMetrics {
  totalRevenue: bigint;
  totalCosts: bigint;
  netProfit: bigint;
  profitMargin: number;
  revenueBySource: Record<string, bigint>;
  costBreakdown: Record<string, bigint>;
}

export interface EfficiencyMetrics {
  averageProcessingTime: number;
  p95ProcessingTime: number;
  p99ProcessingTime: number;
  successRate: number;
  errorRate: number;
  averageRetries: number;
  systemAvailability: number;
}

// =============================================================================
// Transaction Analytics
// =============================================================================

export interface TransactionAnalytics {
  id: string;
  period: DateRange;
  summary: TransactionSummary;
  trends: TransactionTrends;
  patterns: TransactionPatterns;
  anomalies: TransactionAnomaly[];
  riskAnalysis: RiskAnalysis;
  fraudAnalysis: FraudAnalysis;
  generatedAt: Date;
}

export interface TransactionSummary {
  totalCount: number;
  successCount: number;
  failureCount: number;
  pendingCount: number;
  totalAmount: bigint;
  averageAmount: bigint;
  medianAmount: bigint;
}

export interface TransactionTrends {
  dailyTrend: DailyTrendData[];
  weeklyTrend: WeeklyTrendData[];
  monthlyTrend: MonthlyTrendData[];
  growtRate: number;
  seasonality: string;
  forecastNextPeriod: bigint;
}

export interface DailyTrendData {
  date: Date;
  transactionCount: number;
  totalVolume: bigint;
  averageTransaction: bigint;
  successRate: number;
}

export interface WeeklyTrendData {
  weekNumber: number;
  startDate: Date;
  endDate: Date;
  transactionCount: number;
  totalVolume: bigint;
  changeFromPreviousWeek: number;
}

export interface MonthlyTrendData {
  month: number;
  year: number;
  transactionCount: number;
  totalVolume: bigint;
  changeFromPreviousMonth: number;
  projectedMonthEnd: bigint;
}

export interface TransactionPatterns {
  byHourOfDay: HourlyPattern[];
  byDayOfWeek: DaylyPattern[];
  byCustomerBehavior: CustomerBehaviorPattern[];
  byGeography: GeographicPattern[];
}

export interface HourlyPattern {
  hour: number;
  averageTransactionCount: number;
  peakHours: number[];
  quietHours: number[];
}

export interface DaylyPattern {
  dayOfWeek: string;
  averageTransactionCount: number;
  averageVolume: bigint;
  busyDays: string[];
  quietDays: string[];
}

export interface CustomerBehaviorPattern {
  pattern: string;
  description: string;
  affectedCustomers: number;
  frequencyOfPattern: number;
}

export interface GeographicPattern {
  region: string;
  transactionCount: number;
  totalVolume: bigint;
  numberOfCustomers: number;
  avgTransactionSize: bigint;
}

export interface TransactionAnomaly {
  id: string;
  type: AnomalyType;
  description: string;
  severity: AnomalySeverity;
  affectedTransactions: number;
  impactedVolume: bigint;
  detected: boolean;
  dateDetected: Date;
}

export enum AnomalyType {
  UNUSUAL_VOLUME = 'UNUSUAL_VOLUME',
  UNUSUAL_PATTERN = 'UNUSUAL_PATTERN',
  UNUSUAL_AMOUNT = 'UNUSUAL_AMOUNT',
  UNUSUAL_FREQUENCY = 'UNUSUAL_FREQUENCY',
  UNUSUAL_TIMING = 'UNUSUAL_TIMING',
  UNEXPECTED_FAILURE = 'UNEXPECTED_FAILURE',
}

export enum AnomalySeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export interface RiskAnalysis {
  totalTransactionsAnalyzed: number;
  highRiskTransactions: number;
  mediumRiskTransactions: number;
  lowRiskTransactions: number;
  averageRiskScore: number;
  riskTrend: 'INCREASING' | 'STABLE' | 'DECREASING';
  topRiskFactors: string[];
  riskBySegment: Record<string, number>;
}

export interface FraudAnalysis {
  suspiciousTransactions: number;
  confirmedFrauds: number;
  fraudRate: number;
  fraudLosses: bigint;
  topFraudPatterns: string[];
  fraudTrend: 'INCREASING' | 'STABLE' | 'DECREASING';
  detectionRate: number;
  recoveryRate: number;
}

// =============================================================================
// Operational Dashboard
// =============================================================================

export interface OperationalDashboard {
  id: string;
  name: string;
  generatedAt: Date;
  period: DateRange;
  widgets: DashboardWidget[];
  kpis: KeyPerformanceIndicator[];
  alerts: DashboardAlert[];
}

export interface DashboardWidget {
  id: string;
  type: WidgetType;
  title: string;
  data: Record<string, unknown>;
  lastUpdated: Date;
  refreshRate: number; // seconds
}

export enum WidgetType {
  METRIC_CARD = 'METRIC_CARD',
  CHART = 'CHART',
  TABLE = 'TABLE',
  GAUGE = 'GAUGE',
  TREND = 'TREND',
  HEATMAP = 'HEATMAP',
  CUSTOM = 'CUSTOM',
}

export interface KeyPerformanceIndicator {
  id: string;
  name: string;
  value: number | bigint;
  unit: string;
  target: number | bigint;
  performance: PerformanceStatus;
  trend: PerformanceTrend;
  metadata?: Record<string, unknown>;
}

export enum PerformanceStatus {
  EXCELLENT = 'EXCELLENT',
  GOOD = 'GOOD',
  FAIR = 'FAIR',
  POOR = 'POOR',
  CRITICAL = 'CRITICAL',
}

export enum PerformanceTrend {
  IMPROVING = 'IMPROVING',
  STABLE = 'STABLE',
  DECLINING = 'DECLINING',
}

export interface DashboardAlert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  message: string;
  actionRequired: boolean;
  suggestedAction?: string;
  timestamp: Date;
  dismissed: boolean;
}

export enum AlertType {
  PERFORMANCE = 'PERFORMANCE',
  COMPLIANCE = 'COMPLIANCE',
  FRAUD = 'FRAUD',
  OPERATIONAL = 'OPERATIONAL',
  SYSTEM = 'SYSTEM',
  BUSINESS = 'BUSINESS',
}

export enum AlertSeverity {
  INFO = 'INFO',
  WARNING = 'WARNING',
  ALERT = 'ALERT',
  CRITICAL = 'CRITICAL',
}

// =============================================================================
// Audit Export
// =============================================================================

export interface AuditExportRequest {
  id: string;
  format: ExportFormat;
  scope: AuditScope;
  period: DateRange;
  includeAudits: AuditInclusionType[];
  filters: AuditFilterCriteria;
  requestedBy: string;
  priority: ExportPriority;
  createdAt: Date;
}

export enum ExportFormat {
  CSV = 'CSV',
  JSON = 'JSON',
  XML = 'XML',
  EXCEL = 'EXCEL',
  PDF = 'PDF',
  PARQUET = 'PARQUET',
}

export interface AuditScope {
  includeTransactions: boolean;
  includeOperations: boolean;
  includeAdminActions: boolean;
  includeSecurityEvents: boolean;
  includeComplianceEvents: boolean;
  includeFraudEvents: boolean;
  includeSystemEvents: boolean;
}

export enum AuditInclusionType {
  TRANSACTIONS = 'TRANSACTIONS',
  OPERATIONS = 'OPERATIONS',
  ADMIN_ACTIONS = 'ADMIN_ACTIONS',
  SECURITY_EVENTS = 'SECURITY_EVENTS',
  COMPLIANCE_EVENTS = 'COMPLIANCE_EVENTS',
  FRAUD_EVENTS = 'FRAUD_EVENTS',
  SYSTEM_EVENTS = 'SYSTEM_EVENTS',
}

export interface AuditFilterCriteria {
  customerId?: string;
  transactionId?: string;
  eventType?: string[];
  status?: string[];
  severity?: string[];
  actor?: string;
}

export enum ExportPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export interface AuditExportResult {
  id: string;
  exportRequestId: string;
  status: ExportStatus;
  format: ExportFormat;
  fileSize: number;
  fileUrl: string;
  recordCount: number;
  startDate: Date;
  endDate: Date;
  completedAt?: Date;
  expiresAt: Date;
  encryptionKey?: string;
  checksumSHA256?: string;
  metadata?: Record<string, unknown>;
}

export enum ExportStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  EXPIRED = 'EXPIRED',
}

// =============================================================================
// Compliance Reporting
// =============================================================================

export interface ComplianceReport {
  id: string;
  reportName: string;
  reportingPeriod: DateRange;
  regulatory: RegulatoryInfo;
  transactions: ComplianceTransactionMetrics;
  kyc: KYCMetrics;
  aml: AMLMetrics;
  sanctions: SanctionsMetrics;
  violations: ComplianceViolation[];
  findings: ComplianceFinding[];
  recommendations: string[];
  generatedAt: Date;
  generatedBy: string;
}

export interface RegulatoryInfo {
  jurisdiction: string;
  regulations: string[];
  complianceStatus: ComplianceStatus;
}

export enum ComplianceStatus {
  COMPLIANT = 'COMPLIANT',
  PARTIAL_COMPLIANCE = 'PARTIAL_COMPLIANCE',
  NON_COMPLIANT = 'NON_COMPLIANT',
  UNDER_REVIEW = 'UNDER_REVIEW',
}

export interface ComplianceTransactionMetrics {
  totalTransactions: number;
  withAuditLog: number;
  withMonitoring: number;
  withinLimits: number;
  exceedingLimits: number;
  flaggedTransactions: number;
}

export interface KYCMetrics {
  totalCustomers: number;
  kycCompleted: number;
  kycExpired: number;
  kycPending: number;
  kycLevelDistribution: Record<string, number>;
  verificationMethods: Record<string, number>;
}

export interface AMLMetrics {
  screeningsPerformed: number;
  matchesFound: number;
  falsePositives: number;
  matchRate: number;
  averageScreeningTime: number;
}

export interface SanctionsMetrics {
  screeningsPerformed: number;
  sanctionedEntitiesFound: number;
  risksIdentified: number;
  escalations: number;
}

export interface ComplianceViolation {
  id: string;
  violationType: string;
  description: string;
  severity: ViolationSeverity;
  detectedDate: Date;
  status: ViolationStatus;
  resolution?: string;
}

export enum ViolationSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export enum ViolationStatus {
  OPEN = 'OPEN',
  IN_REVIEW = 'IN_REVIEW',
  RESOLVED = 'RESOLVED',
  ESCALATED = 'ESCALATED',
}

export interface ComplianceFinding {
  id: string;
  category: string;
  description: string;
  evidence: string[];
  recommendation: string;
  priority: FindingPriority;
}

export enum FindingPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

// =============================================================================
// Helper Functions
// =============================================================================

export function getPerformanceStatus(actual: number, target: number): PerformanceStatus {
  const ratio = actual / target;
  if (ratio >= 1.1) return PerformanceStatus.EXCELLENT;
  if (ratio >= 1.0) return PerformanceStatus.GOOD;
  if (ratio >= 0.8) return PerformanceStatus.FAIR;
  if (ratio >= 0.5) return PerformanceStatus.POOR;
  return PerformanceStatus.CRITICAL;
}

export function calculateTrend(current: number, previous: number): PerformanceTrend {
  const change = current - previous;
  if (change > 5) return PerformanceTrend.IMPROVING;
  if (change < -5) return PerformanceTrend.DECLINING;
  return PerformanceTrend.STABLE;
}

export function getComplianceStatus(
  violations: ComplianceViolation[],
  criticalViolations: number
): ComplianceStatus {
  if (criticalViolations > 0) return ComplianceStatus.NON_COMPLIANT;
  if (violations.length > 5) return ComplianceStatus.PARTIAL_COMPLIANCE;
  return ComplianceStatus.COMPLIANT;
}

export function canExportAudit(requestor: string, requestorRole: string): boolean {
  const allowedRoles = ['ADMIN', 'COMPLIANCE_OFFICER', 'AUDITOR', 'FINANCE_ADMIN'];
  return allowedRoles.includes(requestorRole);
}

export function calculateFraudRate(confirmedFrauds: number, totalTransactions: number): number {
  if (totalTransactions === 0) return 0;
  return (confirmedFrauds / totalTransactions) * 100;
}
