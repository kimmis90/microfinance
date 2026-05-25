/**
 * Stage 8: Security Hardening Layer
 * Secret masking, payload redaction, config validation, request signing
 * NO production authentication changes - utilities and contracts only
 */

// =============================================================================
// Secret Masking Utilities
// =============================================================================

export interface SensitiveData {
  value: string;
  type: SensitiveDataType;
  context?: Record<string, unknown>;
}

export enum SensitiveDataType {
  API_KEY = 'API_KEY',
  SECRET = 'SECRET',
  PASSWORD = 'PASSWORD',
  TOKEN = 'TOKEN',
  CREDIT_CARD = 'CREDIT_CARD',
  BANK_ACCOUNT = 'BANK_ACCOUNT',
  SSN = 'SSN',
  PHONE = 'PHONE',
  EMAIL = 'EMAIL',
  PRIVATE_KEY = 'PRIVATE_KEY',
  JWT = 'JWT',
  OAUTH_TOKEN = 'OAUTH_TOKEN',
  DATABASE_URL = 'DATABASE_URL',
  WALLET_ADDRESS = 'WALLET_ADDRESS',
  PIN = 'PIN',
}

export interface MaskedValue {
  original: SensitiveData;
  masked: string;
  revealedCount: number;
  type: SensitiveDataType;
  maskedAt: Date;
}

export interface SecretMaskingConfig {
  defaultMaskChar: string;
  revealCountBefore?: number; // Chars to show at start
  revealCountAfter?: number; // Chars to show at end
  minRevealLength?: number;
  typeSpecificConfig?: Record<SensitiveDataType, MaskConfig>;
}

export interface MaskConfig {
  maskChar: string;
  revealBefore: number;
  revealAfter: number;
}

// =============================================================================
// Sensitive Payload Redaction
// =============================================================================

export interface PayloadRedactionConfig {
  fieldsToRedact: string[];
  pathsToRedact: string[]; // JSONPath expressions
  customRedactors?: Record<string, (value: unknown) => string>;
  preserveStructure: boolean;
}

export interface RedactedPayload {
  original: Record<string, unknown>;
  redacted: Record<string, unknown>;
  redactionMap: Map<string, SensitiveDataType>;
  redactedAt: Date;
}

export enum PayloadType {
  REQUEST = 'REQUEST',
  RESPONSE = 'RESPONSE',
  LOG = 'LOG',
  AUDIT = 'AUDIT',
  ERROR = 'ERROR',
}

export interface SensitivePayload {
  type: PayloadType;
  data: Record<string, unknown>;
  containsSensitiveData: boolean;
  sensitiveFields: string[];
  timestamp: Date;
}

// =============================================================================
// Secure Config Validation
// =============================================================================

export interface SecurityConfig {
  encryptionEnabled: boolean;
  tlsVersion: 'TLS_1_2' | 'TLS_1_3';
  certificatePinning: boolean;
  hstsEnabled: boolean;
  hstsDuration: number; // seconds
  corsEnabled: boolean;
  corsOrigins: string[];
  csrfProtectionEnabled: boolean;
  rateLimitingEnabled: boolean;
  authenticationRequired: boolean;
  encryptionAlgorithm?: 'AES-256-GCM' | 'ChaCha20-Poly1305';
  keyRotationInterval?: number; // milliseconds
  apiKeyRotationRequired: boolean;
}

export interface SecurityConfigValidationResult {
  valid: boolean;
  errors: SecurityConfigError[];
  warnings: SecurityConfigWarning[];
  score: number; // 0-100
  recommendations: string[];
}

export interface SecurityConfigError {
  field: string;
  message: string;
  severity: 'CRITICAL' | 'HIGH';
}

export interface SecurityConfigWarning {
  field: string;
  message: string;
  recommendation: string;
}

export interface EnvironmentSecurityCheck {
  nodeEnv: string;
  debugModeEnabled: boolean;
  exposedSecrets: string[];
  missingRequiredVars: string[];
  invalidConfigs: string[];
}

// =============================================================================
// Request Signing & Verification
// =============================================================================

export interface RequestSignature {
  algorithm: SignatureAlgorithm;
  signature: string;
  timestamp: number;
  nonce: string;
  version: string;
}

export enum SignatureAlgorithm {
  HMAC_SHA256 = 'HMAC_SHA256',
  HMAC_SHA512 = 'HMAC_SHA512',
  RSA_SHA256 = 'RSA_SHA256',
  ECDSA_SHA256 = 'ECDSA_SHA256',
}

export interface SigningConfig {
  algorithm: SignatureAlgorithm;
  secret?: string;
  privateKey?: string;
  publicKey?: string;
  includeTimestamp: boolean;
  timestampTolerance: number; // milliseconds
  includeNonce: boolean;
}

export interface SignedRequest {
  headers: Record<string, string>;
  body: Record<string, unknown>;
  signature: RequestSignature;
  timestamp: Date;
}

export interface SignatureVerificationResult {
  valid: boolean;
  reason?: string;
  timestamp: Date;
  signatureAlgorithm?: SignatureAlgorithm;
}

export interface WebhookSignature {
  signature: string;
  timestamp: number;
  nonce: string;
  body: string;
}

// =============================================================================
// Security Event Logging
// =============================================================================

export enum SecurityEventType {
  AUTHENTICATION_SUCCESS = 'AUTH_SUCCESS',
  AUTHENTICATION_FAILURE = 'AUTH_FAILURE',
  AUTHORIZATION_DENIED = 'AUTHZ_DENIED',
  AUTHORIZATION_ALLOWED = 'AUTHZ_ALLOWED',
  CREDENTIAL_CHANGED = 'CREDENTIAL_CHANGED',
  SESSION_CREATED = 'SESSION_CREATED',
  SESSION_DESTROYED = 'SESSION_DESTROYED',
  TOKEN_ISSUED = 'TOKEN_ISSUED',
  TOKEN_REVOKED = 'TOKEN_REVOKED',
  CONFIG_CHANGED = 'CONFIG_CHANGED',
  ENCRYPTION_KEY_ROTATED = 'KEY_ROTATED',
  SUSPICIOUS_ACTIVITY = 'SUSPICIOUS_ACTIVITY',
  SECURITY_EXCEPTION = 'SECURITY_EXCEPTION',
  PRIVILEGE_ESCALATION_ATTEMPT = 'PRIV_ESCALATION',
  POLICY_VIOLATION = 'POLICY_VIOLATION',
}

export interface SecurityEvent {
  id: string;
  eventType: SecurityEventType;
  userId?: string;
  sessionId?: string;
  ipAddress?: string;
  userAgent?: string;
  resource?: string;
  action?: string;
  result: 'SUCCESS' | 'FAILURE' | 'BLOCKED';
  details?: Record<string, unknown>;
  severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
  timestamp: Date;
  traceId: string;
}

export interface SecurityAuditLog {
  id: string;
  events: SecurityEvent[];
  period: {
    from: Date;
    to: Date;
  };
  summary: {
    totalEvents: number;
    successCount: number;
    failureCount: number;
    blockedCount: number;
  };
  criticalEvents: SecurityEvent[];
  generatedAt: Date;
}

// =============================================================================
// Encryption & Key Management
// =============================================================================

export interface EncryptionKey {
  id: string;
  algorithm: string;
  keyType: 'PUBLIC' | 'PRIVATE' | 'SYMMETRIC';
  createdAt: Date;
  rotatedAt?: Date;
  expiresAt?: Date;
  isActive: boolean;
  metadata?: Record<string, unknown>;
}

export interface EncryptedData {
  ciphertext: string;
  iv: string; // Initialization vector
  tag: string; // Authentication tag for GCM
  algorithm: string;
  keyId: string;
  timestamp: Date;
}

export interface KeyRotationPolicy {
  enabled: boolean;
  rotationInterval: number; // milliseconds
  gracePeriod: number; // Allow old key for verification
  algorithm: string;
}

// =============================================================================
// TLS & Certificate Management
// =============================================================================

export interface CertificateInfo {
  subject: string;
  issuer: string;
  validFrom: Date;
  validTo: Date;
  thumbprint: string;
  algorithm: string;
  keySize: number;
  san: string[]; // Subject Alternative Names
}

export interface CertificatePinningConfig {
  enabled: boolean;
  pins: string[]; // Base64 encoded certificate hashes
  backupPins: string[];
  allowBackupOnFailure: boolean;
  reportUri?: string;
}

// =============================================================================
// CORS & CSRF Protection
// =============================================================================

export interface CORSPolicy {
  allowedOrigins: string[];
  allowedMethods: string[];
  allowedHeaders: string[];
  exposedHeaders: string[];
  maxAge: number;
  allowCredentials: boolean;
}

export interface CSRFToken {
  token: string;
  sessionId: string;
  issuedAt: Date;
  expiresAt: Date;
  headerName: string;
}

export interface CSRFConfig {
  enabled: boolean;
  headerName: string;
  parameterName: string;
  tokenLength: number;
  excludedPaths: string[];
}

// =============================================================================
// Helper Functions
// =============================================================================

export function maskSensitiveValue(value: string, type: SensitiveDataType): string {
  const config: Record<SensitiveDataType, MaskConfig> = {
    [SensitiveDataType.API_KEY]: { maskChar: '*', revealBefore: 4, revealAfter: 4 },
    [SensitiveDataType.SECRET]: { maskChar: '*', revealBefore: 0, revealAfter: 0 },
    [SensitiveDataType.PASSWORD]: { maskChar: '*', revealBefore: 0, revealAfter: 0 },
    [SensitiveDataType.TOKEN]: { maskChar: '*', revealBefore: 4, revealAfter: 4 },
    [SensitiveDataType.CREDIT_CARD]: { maskChar: '*', revealBefore: 4, revealAfter: 4 },
    [SensitiveDataType.BANK_ACCOUNT]: { maskChar: '*', revealBefore: 2, revealAfter: 2 },
    [SensitiveDataType.SSN]: { maskChar: '*', revealBefore: 0, revealAfter: 4 },
    [SensitiveDataType.PHONE]: { maskChar: '*', revealBefore: 0, revealAfter: 4 },
    [SensitiveDataType.EMAIL]: { maskChar: '*', revealBefore: 2, revealAfter: 2 },
    [SensitiveDataType.PRIVATE_KEY]: { maskChar: '*', revealBefore: 0, revealAfter: 0 },
    [SensitiveDataType.JWT]: { maskChar: '*', revealBefore: 4, revealAfter: 4 },
    [SensitiveDataType.OAUTH_TOKEN]: { maskChar: '*', revealBefore: 4, revealAfter: 4 },
    [SensitiveDataType.DATABASE_URL]: { maskChar: '*', revealBefore: 0, revealAfter: 0 },
    [SensitiveDataType.WALLET_ADDRESS]: { maskChar: '*', revealBefore: 4, revealAfter: 4 },
    [SensitiveDataType.PIN]: { maskChar: '*', revealBefore: 0, revealAfter: 0 },
  };

  const maskConfig = config[type];
  if (!maskConfig || value.length <= maskConfig.revealBefore + maskConfig.revealAfter) {
    return '*'.repeat(Math.max(value.length, 8));
  }

  const before = value.substring(0, maskConfig.revealBefore);
  const after = value.substring(value.length - maskConfig.revealAfter);
  const masked = '*'.repeat(value.length - maskConfig.revealBefore - maskConfig.revealAfter);

  return `${before}${masked}${after}`;
}

export function isSensitiveField(fieldName: string): boolean {
  const sensitivePatterns = [
    /password/i,
    /secret/i,
    /token/i,
    /apikey/i,
    /api_key/i,
    /private_key/i,
    /private/i,
    /key/i,
    /credential/i,
    /auth/i,
    /bearer/i,
    /jwt/i,
  ];

  return sensitivePatterns.some((pattern) => pattern.test(fieldName));
}

export function validateSecurityConfig(config: SecurityConfig): SecurityConfigValidationResult {
  const errors: SecurityConfigError[] = [];
  const warnings: SecurityConfigWarning[] = [];
  let score = 100;

  if (!config.encryptionEnabled) {
    errors.push({
      field: 'encryptionEnabled',
      message: 'Encryption must be enabled',
      severity: 'CRITICAL',
    });
    score -= 30;
  }

  if (config.tlsVersion !== 'TLS_1_3') {
    warnings.push({
      field: 'tlsVersion',
      message: 'TLS 1.2 is being used instead of TLS 1.3',
      recommendation: 'Upgrade to TLS 1.3 for better security',
    });
    score -= 10;
  }

  if (!config.csrfProtectionEnabled) {
    warnings.push({
      field: 'csrfProtectionEnabled',
      message: 'CSRF protection is not enabled',
      recommendation: 'Enable CSRF protection for state-changing operations',
    });
    score -= 15;
  }

  if (!config.rateLimitingEnabled) {
    warnings.push({
      field: 'rateLimitingEnabled',
      message: 'Rate limiting is not enabled',
      recommendation: 'Enable rate limiting to prevent abuse',
    });
    score -= 20;
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    score: Math.max(0, score),
    recommendations: warnings.map((w) => w.recommendation),
  };
}
