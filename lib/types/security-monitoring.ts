/**
 * Stage 8: Observability & Monitoring Expansion
 * Security telemetry, fraud alerts, monitoring escalation, incident tracking
 * Comprehensive logging and alerting structures - NO enforcement
 */

// =============================================================================
// Security Telemetry Structure
// =============================================================================

export interface SecurityTelemetry {
  id: string;
  timestamp: Date;
  source: TelemetrySource;
  eventType: SecurityTelemetryEventType;
  severity: TelemetrySeverity;
  tags: string[];
  metrics: TelemetryMetrics;
  context: Record<string, unknown>;
}

export enum TelemetrySource {
  AUTHENTICATION = 'AUTHENTICATION',
  AUTHORIZATION = 'AUTHORIZATION',
  FRAUD_DETECTION = 'FRAUD_DETECTION',
  COMPLIANCE = 'COMPLIANCE',
  RATE_LIMITING = 'RATE_LIMITING',
  SESSION_MANAGEMENT = 'SESSION_MANAGEMENT',
  AUDIT_LOGGING = 'AUDIT_LOGGING',
  ENCRYPTION = 'ENCRYPTION',
  API_GATEWAY = 'API_GATEWAY',
  WEBHOOKS = 'WEBHOOKS',
  EXTERNAL_SERVICE = 'EXTERNAL_SERVICE',
}

export enum SecurityTelemetryEventType {
  SECURITY_CHECK_PASSED = 'SECURITY_CHECK_PASSED',
  SECURITY_CHECK_FAILED = 'SECURITY_CHECK_FAILED',
  THREAT_DETECTED = 'THREAT_DETECTED',
  ANOMALY_DETECTED = 'ANOMALY_DETECTED',
  POLICY_VIOLATION = 'POLICY_VIOLATION',
  CONFIG_CHANGE = 'CONFIG_CHANGE',
  SERVICE_DEGRADATION = 'SERVICE_DEGRADATION',
  INTEGRATION_ERROR = 'INTEGRATION_ERROR',
}

export enum TelemetrySeverity {
  INFO = 'INFO',
  WARNING = 'WARNING',
  ERROR = 'ERROR',
  CRITICAL = 'CRITICAL',
}

export interface TelemetryMetrics {
  latency: number; // milliseconds
  errorCount: number;
  successCount: number;
  throughput: number;
  memoryUsage?: number;
  cpuUsage?: number;
  customMetrics?: Record<string, number>;
}

export interface TelemetryAggregation {
  period: {
    from: Date;
    to: Date;
  };
  source: TelemetrySource;
  eventTypeCounts: Record<SecurityTelemetryEventType, number>;
  severityCounts: Record<TelemetrySeverity, number>;
  aggregateMetrics: AggregateMetrics;
  anomalies: TelemetryAnomaly[];
}

export interface AggregateMetrics {
  avgLatency: number;
  maxLatency: number;
  minLatency: number;
  p95Latency: number;
  p99Latency: number;
  errorRate: number;
  successRate: number;
}

export interface TelemetryAnomaly {
  metric: string;
  expectedValue: number;
  actualValue: number;
  deviation: number;
  detectedAt: Date;
  severity: TelemetrySeverity;
}

// =============================================================================
// Fraud Alert DTOs
// =============================================================================

export interface FraudAlert {
  id: string;
  alertType: FraudAlertType;
  severity: AlertSeverity;
  customerId: string;
  transactionId?: string;
  status: AlertStatus;
  description: string;
  indicators: FraudIndicator[];
  detectedAt: Date;
  sentAt: Date;
  acknowledgedAt?: Date;
  acknowledgedBy?: string;
  resolvedAt?: Date;
  resolvedBy?: string;
  resolution?: string;
  metadata?: Record<string, unknown>;
}

export enum FraudAlertType {
  HIGH_VALUE_TRANSACTION = 'HIGH_VALUE_TRANSACTION',
  UNUSUAL_PATTERN = 'UNUSUAL_PATTERN',
  VELOCITY_VIOLATION = 'VELOCITY_VIOLATION',
  DEVICE_ANOMALY = 'DEVICE_ANOMALY',
  LOCATION_ANOMALY = 'LOCATION_ANOMALY',
  POTENTIAL_ACCOUNT_TAKEOVER = 'POTENTIAL_ACCOUNT_TAKEOVER',
  POTENTIAL_FRAUD = 'POTENTIAL_FRAUD',
  CONFIRMED_FRAUD = 'CONFIRMED_FRAUD',
  CHARGEBACK_RISK = 'CHARGEBACK_RISK',
  MONEY_LAUNDERING_RISK = 'MONEY_LAUNDERING_RISK',
}

export enum AlertSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export enum AlertStatus {
  NEW = 'NEW',
  ACKNOWLEDGED = 'ACKNOWLEDGED',
  INVESTIGATING = 'INVESTIGATING',
  RESOLVED = 'RESOLVED',
  FALSE_POSITIVE = 'FALSE_POSITIVE',
  DISMISSED = 'DISMISSED',
}

export interface FraudIndicator {
  id: string;
  type: FraudIndicatorType;
  name: string;
  value: unknown;
  threshold: unknown;
  confidence: number; // 0-100
  description: string;
}

export enum FraudIndicatorType {
  TRANSACTION_AMOUNT = 'TRANSACTION_AMOUNT',
  TRANSACTION_FREQUENCY = 'TRANSACTION_FREQUENCY',
  RECIPIENT_CHANGE = 'RECIPIENT_CHANGE',
  DEVICE_CHANGE = 'DEVICE_CHANGE',
  LOCATION_CHANGE = 'LOCATION_CHANGE',
  TIME_ANOMALY = 'TIME_ANOMALY',
  NETWORK_PATTERN = 'NETWORK_PATTERN',
  BEHAVIORAL_CHANGE = 'BEHAVIORAL_CHANGE',
  BLOCKED_COUNTRY = 'BLOCKED_COUNTRY',
  HIGH_RISK_COUNTRY = 'HIGH_RISK_COUNTRY',
}

// =============================================================================
// Monitoring Escalation Structure
// =============================================================================

export interface EscalationPolicy {
  id: string;
  name: string;
  triggers: EscalationTrigger[];
  levels: EscalationLevel[];
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface EscalationTrigger {
  id: string;
  type: string;
  condition: EscalationCondition;
  actions: EscalationAction[];
  metadata?: Record<string, unknown>;
}

export interface EscalationCondition {
  metric: string;
  operator: 'GREATER_THAN' | 'LESS_THAN' | 'EQUALS' | 'CONTAINS' | 'REGEX';
  value: unknown;
  duration?: number; // milliseconds
}

export interface EscalationAction {
  id: string;
  actionType: EscalationActionType;
  target?: string; // email, phone, webhook URL, etc.
  template?: string; // message template
  delay?: number; // milliseconds before executing
  retryPolicy?: RetryPolicy;
}

export enum EscalationActionType {
  SEND_EMAIL = 'SEND_EMAIL',
  SEND_SMS = 'SEND_SMS',
  SEND_SLACK = 'SEND_SLACK',
  TRIGGER_WEBHOOK = 'TRIGGER_WEBHOOK',
  CREATE_TICKET = 'CREATE_TICKET',
  PAGE_ON_CALL = 'PAGE_ON_CALL',
  UPDATE_DASHBOARD = 'UPDATE_DASHBOARD',
  LOG_EVENT = 'LOG_EVENT',
  EXECUTE_RUNBOOK = 'EXECUTE_RUNBOOK',
}

export interface RetryPolicy {
  maxRetries: number;
  backoffMultiplier: number;
  initialDelayMs: number;
  maxDelayMs: number;
}

export interface EscalationLevel {
  level: number;
  delay: number; // milliseconds
  conditions?: EscalationCondition[];
  actions: EscalationAction[];
  maxAttempts?: number;
}

export interface EscalationHistory {
  id: string;
  policyId: string;
  triggerId: string;
  incident: SecurityIncident;
  escalations: EscalationExecution[];
  resolvedAt?: Date;
  resolvedBy?: string;
  resolution?: string;
}

export interface EscalationExecution {
  id: string;
  level: number;
  action: EscalationAction;
  executedAt: Date;
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  result?: Record<string, unknown>;
  error?: string;
}

// =============================================================================
// Incident Tracking Scaffold
// =============================================================================

export interface SecurityIncident {
  id: string;
  title: string;
  description: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  category: IncidentCategory;
  detectedAt: Date;
  reportedAt?: Date;
  reportedBy?: string;
  startedAt?: Date;
  resolvedAt?: Date;
  resolvedBy?: string;
  rootCause?: string;
  timelineEvents: TimelineEvent[];
  affectedResources: AffectedResource[];
  investigations: Investigation[];
  relatedAlerts: string[];
  relatedIncidents: string[];
  metadata?: Record<string, unknown>;
}

export enum IncidentSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export enum IncidentStatus {
  DETECTED = 'DETECTED',
  INVESTIGATING = 'INVESTIGATING',
  CONTAINED = 'CONTAINED',
  MITIGATED = 'MITIGATED',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
}

export enum IncidentCategory {
  AUTHENTICATION_BREACH = 'AUTHENTICATION_BREACH',
  DATA_BREACH = 'DATA_BREACH',
  UNAUTHORIZED_ACCESS = 'UNAUTHORIZED_ACCESS',
  MALWARE = 'MALWARE',
  DENIAL_OF_SERVICE = 'DENIAL_OF_SERVICE',
  FRAUD = 'FRAUD',
  POLICY_VIOLATION = 'POLICY_VIOLATION',
  COMPLIANCE_VIOLATION = 'COMPLIANCE_VIOLATION',
  INFRASTRUCTURE_FAILURE = 'INFRASTRUCTURE_FAILURE',
  CONFIGURATION_ERROR = 'CONFIGURATION_ERROR',
  THIRD_PARTY_INCIDENT = 'THIRD_PARTY_INCIDENT',
  UNKNOWN = 'UNKNOWN',
}

export interface TimelineEvent {
  id: string;
  timestamp: Date;
  eventType: string;
  description: string;
  actor?: string;
  evidence?: Record<string, unknown>;
}

export interface AffectedResource {
  id: string;
  resourceType: string;
  resourceId: string;
  impactType: ImpactType;
  description: string;
}

export enum ImpactType {
  COMPROMISED = 'COMPROMISED',
  ACCESSED = 'ACCESSED',
  MODIFIED = 'MODIFIED',
  DELETED = 'DELETED',
  DISRUPTED = 'DISRUPTED',
}

export interface Investigation {
  id: string;
  investigatorId: string;
  startedAt: Date;
  completedAt?: Date;
  findings: string[];
  evidence: string[];
  recommendations: string[];
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
}

// =============================================================================
// Incident Report & Analytics
// =============================================================================

export interface IncidentReport {
  id: string;
  period: {
    from: Date;
    to: Date;
  };
  summary: {
    totalIncidents: number;
    bySeverity: Record<IncidentSeverity, number>;
    byCategory: Record<IncidentCategory, number>;
    avgResolutionTime: number;
    mttr: number; // Mean Time To Recover
  };
  incidents: SecurityIncident[];
  trends: IncidentTrend[];
  recommendations: string[];
  generatedAt: Date;
  generatedBy?: string;
}

export interface IncidentTrend {
  category: IncidentCategory;
  count: number;
  trend: 'INCREASING' | 'STABLE' | 'DECREASING';
  changePercent: number;
}

// =============================================================================
// Monitoring Dashboard Metrics
// =============================================================================

export interface MonitoringDashboard {
  id: string;
  name: string;
  description?: string;
  sections: DashboardSection[];
  refreshInterval: number; // milliseconds
  createdAt: Date;
  updatedAt: Date;
}

export interface DashboardSection {
  id: string;
  title: string;
  widgets: DashboardWidget[];
  layout?: string;
}

export interface DashboardWidget {
  id: string;
  type: WidgetType;
  title: string;
  metric: string;
  dataSource: string;
  timeRange: {
    from: Date;
    to: Date;
  };
  visualization?: Record<string, unknown>;
  alertThresholds?: AlertThreshold[];
}

export enum WidgetType {
  GAUGE = 'GAUGE',
  LINE_CHART = 'LINE_CHART',
  BAR_CHART = 'BAR_CHART',
  HEATMAP = 'HEATMAP',
  TABLE = 'TABLE',
  STAT = 'STAT',
  MAP = 'MAP',
}

export interface AlertThreshold {
  level: AlertSeverity;
  value: number;
  operator: 'GREATER_THAN' | 'LESS_THAN' | 'EQUALS';
}

// =============================================================================
// Helper Functions
// =============================================================================

export function shouldEscalate(alert: FraudAlert, threshold: AlertSeverity = AlertSeverity.HIGH): boolean {
  const severityOrder = [AlertSeverity.LOW, AlertSeverity.MEDIUM, AlertSeverity.HIGH, AlertSeverity.CRITICAL];
  const thresholdIndex = severityOrder.indexOf(threshold);
  const alertIndex = severityOrder.indexOf(alert.severity);

  return alertIndex >= thresholdIndex;
}

export function getIncidentPriority(incident: SecurityIncident): number {
  const severityWeight: Record<IncidentSeverity, number> = {
    [IncidentSeverity.LOW]: 1,
    [IncidentSeverity.MEDIUM]: 10,
    [IncidentSeverity.HIGH]: 100,
    [IncidentSeverity.CRITICAL]: 1000,
  };

  const statusWeight: Record<IncidentStatus, number> = {
    [IncidentStatus.DETECTED]: 0,
    [IncidentStatus.INVESTIGATING]: -10,
    [IncidentStatus.CONTAINED]: -20,
    [IncidentStatus.MITIGATED]: -50,
    [IncidentStatus.RESOLVED]: -100,
    [IncidentStatus.CLOSED]: -200,
  };

  return (severityWeight[incident.severity] || 0) + (statusWeight[incident.status] || 0);
}

export function getIncidentResolutionTime(incident: SecurityIncident): number | null {
  if (!incident.detectedAt || !incident.resolvedAt) {
    return null;
  }

  return incident.resolvedAt.getTime() - incident.detectedAt.getTime();
}

export function categorizeIndicator(indicator: FraudIndicator): FraudAlertType {
  const typeMap: Record<FraudIndicatorType, FraudAlertType> = {
    [FraudIndicatorType.TRANSACTION_AMOUNT]: FraudAlertType.HIGH_VALUE_TRANSACTION,
    [FraudIndicatorType.TRANSACTION_FREQUENCY]: FraudAlertType.VELOCITY_VIOLATION,
    [FraudIndicatorType.DEVICE_CHANGE]: FraudAlertType.DEVICE_ANOMALY,
    [FraudIndicatorType.LOCATION_CHANGE]: FraudAlertType.LOCATION_ANOMALY,
    [FraudIndicatorType.RECIPIENT_CHANGE]: FraudAlertType.UNUSUAL_PATTERN,
    [FraudIndicatorType.TIME_ANOMALY]: FraudAlertType.UNUSUAL_PATTERN,
    [FraudIndicatorType.NETWORK_PATTERN]: FraudAlertType.UNUSUAL_PATTERN,
    [FraudIndicatorType.BEHAVIORAL_CHANGE]: FraudAlertType.POTENTIAL_ACCOUNT_TAKEOVER,
    [FraudIndicatorType.BLOCKED_COUNTRY]: FraudAlertType.LOCATION_ANOMALY,
    [FraudIndicatorType.HIGH_RISK_COUNTRY]: FraudAlertType.POTENTIAL_FRAUD,
  };

  return typeMap[indicator.type] || FraudAlertType.POTENTIAL_FRAUD;
}
