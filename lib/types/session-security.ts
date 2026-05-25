/**
 * Stage 8: Session & Authentication Security
 * Session validation, token rotation, refresh-token architecture, multi-device tracking
 * NO production authentication changes - interfaces and contracts only
 */

// =============================================================================
// Session Management & Validation
// =============================================================================

export interface SessionConfig {
  sessionTimeout: number; // milliseconds
  refreshTokenExpiry: number; // milliseconds
  accessTokenExpiry: number; // milliseconds
  rememberMeExpiry?: number; // milliseconds
  maxSessions: number; // per user
  requireSessionRefresh: boolean;
  trackDevices: boolean;
  trackIPAddress: boolean;
}

export interface Session {
  id: string;
  userId: string;
  createdAt: Date;
  lastActivityAt: Date;
  expiresAt: Date;
  isValid: boolean;
  ipAddress?: string;
  userAgent?: string;
  deviceId?: string;
  deviceName?: string;
  metadata?: Record<string, unknown>;
}

export interface SessionValidationRequest {
  sessionId: string;
  userId: string;
  ipAddress?: string;
  userAgent?: string;
  deviceId?: string;
}

export interface SessionValidationResult {
  valid: boolean;
  reason?: string;
  session?: Session;
  requiresRefresh: boolean;
  requiresReauthentication: boolean;
  timestamp: Date;
}

export interface ActiveSession extends Session {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  scopes: string[];
}

// =============================================================================
// Token Management & Rotation
// =============================================================================

export interface Token {
  id: string;
  type: TokenType;
  value: string;
  subject: string; // userId, sessionId, etc.
  issuedAt: Date;
  expiresAt: Date;
  notBefore?: Date;
  issuer: string;
  audience?: string;
  claims?: Record<string, unknown>;
}

export enum TokenType {
  ACCESS_TOKEN = 'ACCESS_TOKEN',
  REFRESH_TOKEN = 'REFRESH_TOKEN',
  ID_TOKEN = 'ID_TOKEN',
  API_KEY = 'API_KEY',
  BEARER_TOKEN = 'BEARER_TOKEN',
  SESSION_TOKEN = 'SESSION_TOKEN',
}

export interface AccessToken extends Token {
  type: TokenType.ACCESS_TOKEN;
  permissions: string[];
  roles: string[];
  scopes: string[];
}

export interface RefreshToken extends Token {
  type: TokenType.REFRESH_TOKEN;
  sessionId: string;
  refreshCount: number;
  maxRefreshCount?: number;
}

export interface TokenRotationPolicy {
  enabled: boolean;
  rotationInterval: number; // milliseconds
  rotateOnAccess: boolean;
  rotateOnRefresh: boolean;
  maxTokenAge: number;
  gracePeriod: number; // Allow old token after rotation
}

export interface TokenRotationRequest {
  oldToken: string;
  userId: string;
  sessionId: string;
  reason: 'SCHEDULED' | 'SECURITY_EVENT' | 'USER_REQUEST' | 'MANUAL';
  metadata?: Record<string, unknown>;
}

export interface TokenRotationResult {
  success: boolean;
  newAccessToken?: string;
  newRefreshToken?: string;
  rotatedAt: Date;
  nextRotationAt?: Date;
}

export interface TokenValidationResult {
  valid: boolean;
  reason?: string;
  token?: Token;
  expired: boolean;
  claims?: Record<string, unknown>;
}

// =============================================================================
// Refresh Token Architecture
// =============================================================================

export interface RefreshTokenConfig {
  enabled: boolean;
  refreshTokenExpiry: number;
  rotateRefreshTokens: boolean;
  reuseDetectionEnabled: boolean;
  maxRefreshCount?: number;
  requireSecureTransport: boolean;
}

export interface RefreshTokenRequest {
  refreshToken: string;
  userId: string;
  sessionId?: string;
  ipAddress?: string;
  userAgent?: string;
  deviceId?: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  scope?: string;
}

export interface RefreshTokenAbuseDetection {
  refreshTokenId: string;
  normalRefreshPattern: RefreshPattern;
  currentPattern: RefreshPattern;
  isAnomalous: boolean;
  anomalyScore: number;
  detectedAt: Date;
}

export interface RefreshPattern {
  frequency: number; // per hour
  timeOfDay?: string;
  devices: string[];
  locations: string[];
  ipAddresses: string[];
}

export interface RevokedRefreshToken {
  tokenId: string;
  userId: string;
  sessionId?: string;
  revokedAt: Date;
  revokedBy?: string;
  reason: RevocationReason;
}

export enum RevocationReason {
  LOGOUT = 'LOGOUT',
  EXPIRED = 'EXPIRED',
  SECURITY_EVENT = 'SECURITY_EVENT',
  DEVICE_LOST = 'DEVICE_LOST',
  SUSPICIOUS_ACTIVITY = 'SUSPICIOUS_ACTIVITY',
  ADMIN_REVOCATION = 'ADMIN_REVOCATION',
  PASSWORD_CHANGED = 'PASSWORD_CHANGED',
  POLICY_VIOLATION = 'POLICY_VIOLATION',
}

// =============================================================================
// Multi-Device Session Tracking
// =============================================================================

export interface DeviceSession {
  sessionId: string;
  deviceId: string;
  deviceName: string;
  deviceType: DeviceType;
  osType: string;
  osVersion: string;
  browserName: string;
  browserVersion: string;
  ipAddress: string;
  location?: GeoLocation;
  createdAt: Date;
  lastActivityAt: Date;
  expiresAt: Date;
  isActive: boolean;
  riskScore: number;
}

export enum DeviceType {
  DESKTOP = 'DESKTOP',
  MOBILE = 'MOBILE',
  TABLET = 'TABLET',
  WEARABLE = 'WEARABLE',
  UNKNOWN = 'UNKNOWN',
}

export interface GeoLocation {
  country: string;
  state?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  timezone: string;
  accuracy?: number; // meters
}

export interface MultiDeviceTracker {
  userId: string;
  devices: DeviceSession[];
  maxDevices: number;
  allowConcurrentSessions: boolean;
  concurrentSessionLimit?: number;
}

export interface DeviceTrustStatus {
  deviceId: string;
  isTrusted: boolean;
  trustScore: number; // 0-100
  lastVerifiedAt?: Date;
  verificationMethod?: string;
}

export interface ImpossibleTravelDetection {
  userId: string;
  previousLocation: GeoLocation;
  currentLocation: GeoLocation;
  timeBetweenSessions: number; // seconds
  minimumTravelSpeed: number; // km/h
  isImpossible: boolean;
  confidence: number; // 0-100
}

// =============================================================================
// Session Events & Audit Trail
// =============================================================================

export enum SessionEventType {
  SESSION_CREATED = 'SESSION_CREATED',
  SESSION_ACTIVE = 'SESSION_ACTIVE',
  SESSION_INACTIVE = 'SESSION_INACTIVE',
  SESSION_REFRESHED = 'SESSION_REFRESHED',
  SESSION_EXPIRED = 'SESSION_EXPIRED',
  SESSION_INVALIDATED = 'SESSION_INVALIDATED',
  SESSION_DEVICE_CHANGED = 'SESSION_DEVICE_CHANGED',
  SESSION_LOCATION_CHANGED = 'SESSION_LOCATION_CHANGED',
  TOKEN_ISSUED = 'TOKEN_ISSUED',
  TOKEN_REFRESHED = 'TOKEN_REFRESHED',
  TOKEN_REVOKED = 'TOKEN_REVOKED',
  TOKEN_COMPROMISED = 'TOKEN_COMPROMISED',
  DEVICE_VERIFIED = 'DEVICE_VERIFIED',
  DEVICE_ADDED = 'DEVICE_ADDED',
  DEVICE_REMOVED = 'DEVICE_REMOVED',
}

export interface SessionEvent {
  id: string;
  eventType: SessionEventType;
  sessionId: string;
  userId: string;
  deviceId?: string;
  ipAddress?: string;
  result: 'SUCCESS' | 'FAILURE' | 'BLOCKED';
  details?: Record<string, unknown>;
  timestamp: Date;
  traceId: string;
}

export interface SessionAuditTrail {
  id: string;
  userId: string;
  sessionId: string;
  events: SessionEvent[];
  createdAt: Date;
  expiresAt: Date;
  summaryStats?: {
    totalEvents: number;
    eventTypes: Record<SessionEventType, number>;
    criticalEvents: number;
  };
}

export interface SessionSecurityAlert {
  id: string;
  userId: string;
  sessionId?: string;
  alertType: SessionSecurityAlertType;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  message: string;
  evidence?: Record<string, unknown>;
  recommendedAction?: string;
  detectedAt: Date;
  resolvedAt?: Date;
}

export enum SessionSecurityAlertType {
  IMPOSSIBLE_TRAVEL = 'IMPOSSIBLE_TRAVEL',
  NEW_DEVICE = 'NEW_DEVICE',
  UNUSUAL_TIME = 'UNUSUAL_TIME',
  UNUSUAL_LOCATION = 'UNUSUAL_LOCATION',
  MULTIPLE_SESSIONS_SAME_TIME = 'MULTIPLE_SESSIONS_SAME_TIME',
  CONCURRENT_SESSION_LIMIT_EXCEEDED = 'CONCURRENT_SESSION_LIMIT_EXCEEDED',
  TOKEN_REUSE_DETECTED = 'TOKEN_REUSE_DETECTED',
  REFRESH_ABUSE = 'REFRESH_ABUSE',
}

// =============================================================================
// Helper Functions
// =============================================================================

export function isSessionValid(session: Session): boolean {
  return session.isValid && session.expiresAt > new Date();
}

export function isSessionExpired(session: Session): boolean {
  return session.expiresAt <= new Date();
}

export function isTokenExpired(token: Token): boolean {
  return token.expiresAt <= new Date();
}

export function requiresTokenRefresh(token: Token, refreshThreshold: number = 0.8): boolean {
  const tokenLifetime = token.expiresAt.getTime() - token.issuedAt.getTime();
  const timeLeft = token.expiresAt.getTime() - Date.now();
  const percentageLeft = timeLeft / tokenLifetime;

  return percentageLeft < refreshThreshold;
}

export function calculateSessionDuration(session: Session): number {
  return session.expiresAt.getTime() - session.createdAt.getTime();
}

export function getActivityDuration(session: Session): number {
  return Date.now() - session.lastActivityAt.getTime();
}

export function isSessionInactive(session: Session, inactivityTimeout: number): boolean {
  return getActivityDuration(session) > inactivityTimeout;
}

export function calculateTravelSpeed(
  location1: GeoLocation,
  location2: GeoLocation,
  timeDiffSeconds: number
): number {
  if (!location1.latitude || !location1.longitude || !location2.latitude || !location2.longitude) {
    return 0;
  }

  const latDiff = (location2.latitude - location1.latitude) * 111; // km per degree
  const lngDiff = (location2.longitude - location1.longitude) * 111 * Math.cos((location1.latitude * Math.PI) / 180);
  const distance = Math.sqrt(latDiff ** 2 + lngDiff ** 2);
  const hours = timeDiffSeconds / 3600;

  return hours > 0 ? distance / hours : 0;
}

export function detectImpossibleTravel(detection: ImpossibleTravelDetection): boolean {
  const travelSpeed = calculateTravelSpeed(detection.previousLocation, detection.currentLocation, detection.timeBetweenSessions);
  return travelSpeed > detection.minimumTravelSpeed;
}
