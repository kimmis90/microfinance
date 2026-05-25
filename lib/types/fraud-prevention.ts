/**
 * Stage 8: Fraud Prevention Foundation
 * Scaffolding for transaction risk scoring, velocity limits, and suspicious activity detection
 * NO live fraud blocking - interfaces and data structures only
 */

// =============================================================================
// Risk Scoring Scaffold
// =============================================================================

export enum RiskLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export interface RiskScore {
  score: number; // 0-100
  level: RiskLevel;
  factors: RiskFactor[];
  timestamp: Date;
  expiresAt: Date;
}

export interface RiskFactor {
  id: string;
  name: string;
  weight: number;
  value: number;
  threshold: number;
  description: string;
}

export interface TransactionRiskAssessment {
  transactionId: string;
  customerId: string;
  riskScore: RiskScore;
  velocityCheck: VelocityCheckResult;
  duplicateCheck: DuplicateCheckResult;
  deviceFingerprint: DeviceFingerprint;
  suspiciousFlags: SuspiciousActivityFlag[];
  timestamp: Date;
}

// =============================================================================
// Velocity Limit Structure
// =============================================================================

export interface VelocityLimit {
  id: string;
  customerId: string;
  limitType: VelocityLimitType;
  period: TimePeriod;
  maxAmount?: bigint;
  maxTransactions?: number;
  maxFrequency?: number; // transactions per time period
  currency?: string;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export enum VelocityLimitType {
  DAILY_AMOUNT = 'DAILY_AMOUNT',
  DAILY_TRANSACTIONS = 'DAILY_TRANSACTIONS',
  HOURLY_AMOUNT = 'HOURLY_AMOUNT',
  HOURLY_TRANSACTIONS = 'HOURLY_TRANSACTIONS',
  MONTHLY_AMOUNT = 'MONTHLY_AMOUNT',
  CUSTOM = 'CUSTOM',
}

export enum TimePeriod {
  HOUR = 'HOUR',
  DAY = 'DAY',
  WEEK = 'WEEK',
  MONTH = 'MONTH',
  YEAR = 'YEAR',
}

export interface VelocityCheckResult {
  passed: boolean;
  limitType: VelocityLimitType;
  currentUsage: number;
  limit: number;
  remainingCapacity: number;
  period: TimePeriod;
  nextResetAt: Date;
  violations?: VelocityViolation[];
}

export interface VelocityViolation {
  id: string;
  transactionId: string;
  limitType: VelocityLimitType;
  exceeded: number;
  message: string;
  timestamp: Date;
}

// =============================================================================
// Duplicate Behavior Detection
// =============================================================================

export interface DuplicateCheckResult {
  isDuplicate: boolean;
  duplicateType?: DuplicateType;
  matchingTransactionId?: string;
  confidence: number; // 0-100
  details?: Record<string, unknown>;
  timestamp: Date;
}

export enum DuplicateType {
  EXACT_AMOUNT_RECIPIENT = 'EXACT_AMOUNT_RECIPIENT',
  EXACT_RECIPIENT_WITHIN_MINUTES = 'EXACT_RECIPIENT_WITHIN_MINUTES',
  SIMILAR_AMOUNT_RECIPIENT = 'SIMILAR_AMOUNT_RECIPIENT',
  RAPID_CONSECUTIVE = 'RAPID_CONSECUTIVE',
  POTENTIAL_REPLAY = 'POTENTIAL_REPLAY',
}

export interface DuplicateSignature {
  customerId: string;
  recipientId: string;
  amount: bigint;
  currency: string;
  transactionType: string;
  windowMs: number; // detection window in milliseconds
}

// =============================================================================
// Device & Session Fingerprinting
// =============================================================================

export interface DeviceFingerprint {
  id: string;
  deviceId: string;
  userId: string;
  userAgent: string;
  ipAddress: string;
  deviceType: string; // 'mobile', 'desktop', 'tablet'
  osType: string;
  osVersion: string;
  browserName: string;
  browserVersion: string;
  timezone: string;
  screenResolution: string;
  language: string;
  acceptedLanguages: string;
  doNotTrack: boolean;
  canvasFingerprint?: string;
  webglFingerprint?: string;
  firstSeenAt: Date;
  lastSeenAt: Date;
  riskScore: number;
  isNewDevice: boolean;
  isKnownDevice: boolean;
  metadata?: Record<string, unknown>;
}

export interface DeviceTrust {
  deviceId: string;
  userId: string;
  trustLevel: 'TRUSTED' | 'UNKNOWN' | 'SUSPICIOUS' | 'BLOCKED';
  trustScore: number; // 0-100
  verificationMethod?: string;
  verifiedAt?: Date;
  expiresAt?: Date;
}

// =============================================================================
// Suspicious Activity Events
// =============================================================================

export enum SuspiciousActivityType {
  UNUSUAL_LOCATION = 'UNUSUAL_LOCATION',
  UNUSUAL_DEVICE = 'UNUSUAL_DEVICE',
  UNUSUAL_TIME = 'UNUSUAL_TIME',
  UNUSUAL_AMOUNT = 'UNUSUAL_AMOUNT',
  RAPID_TRANSACTIONS = 'RAPID_TRANSACTIONS',
  FAILED_AUTH_ATTEMPTS = 'FAILED_AUTH_ATTEMPTS',
  MULTIPLE_DEVICES = 'MULTIPLE_DEVICES',
  IMPOSSIBLE_TRAVEL = 'IMPOSSIBLE_TRAVEL',
  ACCOUNT_ENUMERATION = 'ACCOUNT_ENUMERATION',
  CREDENTIAL_STUFFING = 'CREDENTIAL_STUFFING',
  API_ABUSE = 'API_ABUSE',
  UNUSUAL_API_PATTERN = 'UNUSUAL_API_PATTERN',
}

export interface SuspiciousActivityFlag {
  id: string;
  activityType: SuspiciousActivityType;
  severity: RiskLevel;
  description: string;
  detectedAt: Date;
  context?: Record<string, unknown>;
}

export interface SuspiciousActivityEvent {
  id: string;
  customerId: string;
  activityType: SuspiciousActivityType;
  severity: RiskLevel;
  description: string;
  evidence?: Record<string, unknown>;
  relatedTransactionIds?: string[];
  recommendedAction?: 'REVIEW' | 'SUSPEND' | 'BLOCK' | 'VERIFY';
  detectedAt: Date;
  reviewedAt?: Date;
  reviewedBy?: string;
  status: 'PENDING' | 'REVIEWED' | 'RESOLVED' | 'FALSE_POSITIVE';
}

// =============================================================================
// Fraud Rule Engine Interfaces
// =============================================================================

export interface FraudRule {
  id: string;
  name: string;
  description: string;
  ruleType: FraudRuleType;
  condition: Record<string, unknown>;
  action: FraudRuleAction;
  severity: RiskLevel;
  enabled: boolean;
  priority: number;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export enum FraudRuleType {
  AMOUNT_THRESHOLD = 'AMOUNT_THRESHOLD',
  FREQUENCY_THRESHOLD = 'FREQUENCY_THRESHOLD',
  VELOCITY_CHECK = 'VELOCITY_CHECK',
  DEVICE_CHANGE = 'DEVICE_CHANGE',
  LOCATION_ANOMALY = 'LOCATION_ANOMALY',
  BEHAVIOR_PATTERN = 'BEHAVIOR_PATTERN',
  NETWORK_ANALYSIS = 'NETWORK_ANALYSIS',
  CUSTOM = 'CUSTOM',
}

export enum FraudRuleAction {
  ALLOW = 'ALLOW',
  FLAG_FOR_REVIEW = 'FLAG_FOR_REVIEW',
  REQUIRE_VERIFICATION = 'REQUIRE_VERIFICATION',
  SUSPEND_TEMPORARILY = 'SUSPEND_TEMPORARILY',
  BLOCK = 'BLOCK',
  ESCALATE = 'ESCALATE',
}

export interface FraudRuleEngine {
  evaluateTransaction(assessment: TransactionRiskAssessment): FraudRuleEvaluationResult;
  evaluateCustomerBehavior(customerId: string, context: Record<string, unknown>): RiskScore;
  evaluateDevice(fingerprint: DeviceFingerprint): RiskScore;
  scoreTransaction(transactionId: string, customerId: string): RiskScore;
}

export interface FraudRuleEvaluationResult {
  transactionId: string;
  ruleId: string;
  matched: boolean;
  score: number;
  action: FraudRuleAction;
  reason: string;
  timestamp: Date;
}

// =============================================================================
// Fraud Detection Events
// =============================================================================

export enum FraudDetectionEventType {
  FRAUD_SUSPECTED = 'FRAUD_SUSPECTED',
  FRAUD_CONFIRMED = 'FRAUD_CONFIRMED',
  FRAUD_RESOLVED = 'FRAUD_RESOLVED',
  FRAUD_FALSE_POSITIVE = 'FRAUD_FALSE_POSITIVE',
  RULE_TRIGGERED = 'RULE_TRIGGERED',
  RISK_SCORE_UPDATED = 'RISK_SCORE_UPDATED',
}

export interface FraudDetectionEvent {
  id: string;
  eventType: FraudDetectionEventType;
  transactionId?: string;
  customerId: string;
  riskLevel: RiskLevel;
  reason: string;
  suspiciousActivities: SuspiciousActivityType[];
  detectedAt: Date;
  detectedBy?: string;
  action?: FraudRuleAction;
  metadata?: Record<string, unknown>;
}

// =============================================================================
// Fraud Management
// =============================================================================

export interface FraudCase {
  id: string;
  customerId: string;
  status: 'OPEN' | 'INVESTIGATING' | 'CONFIRMED' | 'FALSE_POSITIVE' | 'CLOSED';
  severity: RiskLevel;
  relatedTransactionIds: string[];
  suspiciousActivities: SuspiciousActivityType[];
  openedAt: Date;
  openedBy?: string;
  closedAt?: Date;
  closedBy?: string;
  resolution?: string;
  metadata?: Record<string, unknown>;
}

export interface FraudReport {
  id: string;
  period: {
    from: Date;
    to: Date;
  };
  totalTransactionsAnalyzed: number;
  fraudCasesOpen: number;
  fraudCasesResolved: number;
  falsePositives: number;
  confirmedFrauds: number;
  totalRiskScore: number;
  topRiskActivities: SuspiciousActivityType[];
  generatedAt: Date;
  generatedBy?: string;
}

// =============================================================================
// Helper Functions
// =============================================================================

export function calculateRiskLevel(score: number): RiskLevel {
  if (score >= 80) return RiskLevel.CRITICAL;
  if (score >= 60) return RiskLevel.HIGH;
  if (score >= 40) return RiskLevel.MEDIUM;
  return RiskLevel.LOW;
}

export function isHighRisk(riskScore: RiskScore): boolean {
  return riskScore.level === RiskLevel.HIGH || riskScore.level === RiskLevel.CRITICAL;
}

export function requiresVerification(assessment: TransactionRiskAssessment): boolean {
  return (
    isHighRisk(assessment.riskScore) ||
    !assessment.velocityCheck.passed ||
    assessment.duplicateCheck.isDuplicate ||
    assessment.suspiciousFlags.some((f) => f.severity === RiskLevel.HIGH || f.severity === RiskLevel.CRITICAL)
  );
}
