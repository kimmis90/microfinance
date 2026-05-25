/**
 * Stage 8: Rate Limiting & Abuse Protection
 * Rate-limit service contracts, IP throttling, abuse detection
 * NO live enforcement - interfaces and metrics only
 */

// =============================================================================
// Rate Limiting Service Contracts
// =============================================================================

export interface RateLimitConfig {
  id: string;
  name: string;
  targetType: RateLimitTargetType;
  targetId: string; // userId, ipAddress, apiKey, etc.
  requestsPerWindow: number;
  windowSize: number; // milliseconds
  burst?: number; // Allow temporary spike
  cooldown?: number; // milliseconds
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export enum RateLimitTargetType {
  USER = 'USER',
  IP_ADDRESS = 'IP_ADDRESS',
  API_KEY = 'API_KEY',
  ENDPOINT = 'ENDPOINT',
  CUSTOMER = 'CUSTOMER',
  SESSION = 'SESSION',
  GLOBAL = 'GLOBAL',
}

export enum RateLimitStrategy {
  TOKEN_BUCKET = 'TOKEN_BUCKET',
  SLIDING_WINDOW = 'SLIDING_WINDOW',
  FIXED_WINDOW = 'FIXED_WINDOW',
  LEAKY_BUCKET = 'LEAKY_BUCKET',
}

export interface RateLimitStatus {
  allowed: boolean;
  remainingRequests: number;
  resetAt: Date;
  retryAfter?: number; // seconds
  limitExceeded: boolean;
  throttlePercentage: number; // 0-100
}

export interface RateLimitWindow {
  startTime: Date;
  endTime: Date;
  requestsAllowed: number;
  requestsMade: number;
  remainingRequests: number;
}

export interface RateLimitRequest {
  targetType: RateLimitTargetType;
  targetId: string;
  endpoint?: string;
  operation?: string;
  weight?: number; // Cost of the request (default 1)
  context?: Record<string, unknown>;
}

export interface RateLimitResponse {
  allowed: boolean;
  requestsMade: number;
  requestsAllowed: number;
  resetAt: Date;
  throttlePercentage: number;
  retryAfter?: number;
}

// =============================================================================
// IP Throttling Structure
// =============================================================================

export interface IPThrottleConfig {
  ipAddress: string;
  maxRequestsPerMinute: number;
  maxRequestsPerHour: number;
  maxRequestsPerDay: number;
  maxConcurrentRequests: number;
  backoffMultiplier: number;
  enabled: boolean;
  blockedUntil?: Date;
}

export interface IPThrottleStatus {
  ipAddress: string;
  minuteWindow: WindowStatus;
  hourWindow: WindowStatus;
  dayWindow: WindowStatus;
  concurrentRequests: number;
  isThrottled: boolean;
  throttleLevel: ThrottleLevel;
  backoffSeconds: number;
}

export interface WindowStatus {
  requestsAllowed: number;
  requestsMade: number;
  remainingRequests: number;
  resetAt: Date;
}

export enum ThrottleLevel {
  NONE = 'NONE',
  WARNING = 'WARNING',
  THROTTLED = 'THROTTLED',
  BLOCKED = 'BLOCKED',
}

export interface IPReputation {
  ipAddress: string;
  score: number; // 0-100, lower is worse
  isBlacklisted: boolean;
  isWhitelisted: boolean;
  threatLevel: ThreatLevel;
  lastSeen: Date;
  failedAttempts: number;
  successfulRequests: number;
}

export enum ThreatLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

// =============================================================================
// User Abuse Detection
// =============================================================================

export interface AbuseDetectionConfig {
  userId: string;
  maxFailedAuthAttempts: number;
  failedAuthWindowMs: number;
  maxPasswordChanges: number;
  passwordChangeWindowMs: number;
  maxAccountLockouts: number;
  lockoutDurationMs: number;
  suspiciousActivityThreshold: number;
  enabled: boolean;
}

export interface UserAbuseMetrics {
  userId: string;
  failedAuthAttempts: FailedAuthAttempt[];
  passwordChanges: PasswordChange[];
  accountLockouts: AccountLockout[];
  suspiciousActivities: SuspiciousActivity[];
  totalViolations: number;
  abuseScore: number; // 0-100
  isAbusing: boolean;
}

export interface FailedAuthAttempt {
  id: string;
  timestamp: Date;
  ipAddress: string;
  reason: string;
  deviceId?: string;
}

export interface PasswordChange {
  id: string;
  timestamp: Date;
  initiatedBy: 'USER' | 'ADMIN' | 'SYSTEM';
  previousPasswordAge?: number; // seconds
  metadata?: Record<string, unknown>;
}

export interface AccountLockout {
  id: string;
  timestamp: Date;
  reason: string;
  lockedUntil: Date;
  unlockedAt?: Date;
  unlockedBy?: string;
}

export interface SuspiciousActivity {
  id: string;
  timestamp: Date;
  activityType: string;
  severity: AbuseActivitySeverity;
  details?: Record<string, unknown>;
}

export enum AbuseActivitySeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export interface AbuseDetectionResult {
  detected: boolean;
  abuseType: AbuseType;
  severity: AbuseActivitySeverity;
  confidence: number; // 0-100
  evidence: string[];
  recommendedAction: AbuseAction;
  timestamp: Date;
}

export enum AbuseType {
  BRUTE_FORCE = 'BRUTE_FORCE',
  CREDENTIAL_STUFFING = 'CREDENTIAL_STUFFING',
  ACCOUNT_ENUMERATION = 'ACCOUNT_ENUMERATION',
  API_ABUSE = 'API_ABUSE',
  DISTRIBUTED_ATTACK = 'DISTRIBUTED_ATTACK',
  RESOURCE_EXHAUSTION = 'RESOURCE_EXHAUSTION',
  DATA_SCRAPING = 'DATA_SCRAPING',
  UNUSUAL_PATTERN = 'UNUSUAL_PATTERN',
}

export enum AbuseAction {
  ALLOW = 'ALLOW',
  CHALLENGE = 'CHALLENGE',
  THROTTLE = 'THROTTLE',
  BLOCK_TEMPORARY = 'BLOCK_TEMPORARY',
  BLOCK_PERMANENT = 'BLOCK_PERMANENT',
  REQUIRE_2FA = 'REQUIRE_2FA',
  MANUAL_REVIEW = 'MANUAL_REVIEW',
}

// =============================================================================
// API Protection Middleware Interfaces
// =============================================================================

export interface APIProtectionMiddleware {
  name: string;
  enabled: boolean;
  order: number;
}

export interface RateLimitMiddleware extends APIProtectionMiddleware {
  strategy: RateLimitStrategy;
  config: RateLimitConfig[];
}

export interface IPThrottlingMiddleware extends APIProtectionMiddleware {
  configs: IPThrottleConfig[];
}

export interface AbuseDetectionMiddleware extends APIProtectionMiddleware {
  config: AbuseDetectionConfig;
}

export interface AuthenticationMiddleware extends APIProtectionMiddleware {
  methods: string[];
  requireValidToken: boolean;
}

export interface AuthorizationMiddleware extends APIProtectionMiddleware {
  requiredPermissions?: string[];
  requiredRoles?: string[];
}

export interface ValidationMiddleware extends APIProtectionMiddleware {
  validateSchema: boolean;
  validateInput: boolean;
  maxPayloadSize: number;
}

export interface LoggingMiddleware extends APIProtectionMiddleware {
  logRequests: boolean;
  logResponses: boolean;
  maskSensitiveData: boolean;
}

// =============================================================================
// Rate Limiting Events
// =============================================================================

export enum RateLimitEventType {
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  THROTTLE_APPLIED = 'THROTTLE_APPLIED',
  THROTTLE_REMOVED = 'THROTTLE_REMOVED',
  IP_BLOCKED = 'IP_BLOCKED',
  IP_UNBLOCKED = 'IP_UNBLOCKED',
  ABUSE_DETECTED = 'ABUSE_DETECTED',
  ABUSE_RESOLVED = 'ABUSE_RESOLVED',
  LIMIT_CONFIG_CHANGED = 'LIMIT_CONFIG_CHANGED',
}

export interface RateLimitEvent {
  id: string;
  eventType: RateLimitEventType;
  targetType: RateLimitTargetType;
  targetId: string;
  ipAddress?: string;
  endpoint?: string;
  operation?: string;
  requestCount?: number;
  limit?: number;
  resetAt?: Date;
  action: 'ALLOWED' | 'THROTTLED' | 'BLOCKED';
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

// =============================================================================
// Rate Limit Reporting
// =============================================================================

export interface RateLimitReport {
  id: string;
  period: {
    from: Date;
    to: Date;
  };
  summary: {
    totalRequests: number;
    allowedRequests: number;
    throttledRequests: number;
    blockedRequests: number;
    avgThrottlePercentage: number;
  };
  topThrottledTargets: Array<{
    targetId: string;
    targetType: RateLimitTargetType;
    violations: number;
  }>;
  topAbusingIPs: Array<{
    ipAddress: string;
    violations: number;
    threatLevel: ThreatLevel;
  }>;
  events: RateLimitEvent[];
  generatedAt: Date;
}

// =============================================================================
// Helper Functions
// =============================================================================

export function calculateTokensPerSecond(requestsPerWindow: number, windowSizeMs: number): number {
  return (requestsPerWindow * 1000) / windowSizeMs;
}

export function shouldThrottle(status: RateLimitStatus, threshold: number = 50): boolean {
  return status.throttlePercentage >= threshold;
}

export function shouldBlock(status: RateLimitStatus): boolean {
  return !status.allowed;
}

export function calculateBackoffDelay(attempt: number, baseDelay: number = 1000, multiplier: number = 2): number {
  return baseDelay * Math.pow(multiplier, attempt);
}

export function isIPBlacklisted(reputation: IPReputation): boolean {
  return reputation.isBlacklisted || reputation.threatLevel === ThreatLevel.CRITICAL;
}

export function isIPWhitelisted(reputation: IPReputation): boolean {
  return reputation.isWhitelisted && reputation.threatLevel === ThreatLevel.LOW;
}

export function getThrottlePercentage(window: WindowStatus): number {
  if (window.requestsAllowed === 0) return 100;
  return Math.max(0, 100 - (window.remainingRequests / window.requestsAllowed) * 100);
}
