/**
 * Stage 8: Compliance & KYC Foundation
 * KYC status, AML screening, sanctions checks, identity verification abstractions
 * NO live third-party integrations - interfaces and contracts only
 */

// =============================================================================
// KYC (Know Your Customer) Status Enums
// =============================================================================

export enum KYCStatus {
  NOT_STARTED = 'NOT_STARTED',
  PENDING = 'PENDING',
  SUBMITTED = 'SUBMITTED',
  UNDER_REVIEW = 'UNDER_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  EXPIRED = 'EXPIRED',
  RESUBMIT_REQUIRED = 'RESUBMIT_REQUIRED',
}

export enum KYCLevel {
  LEVEL_0 = 'LEVEL_0', // No verification
  LEVEL_1 = 'LEVEL_1', // Basic verification
  LEVEL_2 = 'LEVEL_2', // Enhanced verification
  LEVEL_3 = 'LEVEL_3', // Full verification with documentation
}

export enum IdentityVerificationMethod {
  GOVERNMENT_ID = 'GOVERNMENT_ID',
  PASSPORT = 'PASSPORT',
  DRIVER_LICENSE = 'DRIVER_LICENSE',
  NATIONAL_ID = 'NATIONAL_ID',
  BIOMETRIC = 'BIOMETRIC',
  VIDEO_CALL = 'VIDEO_CALL',
  BANK_STATEMENT = 'BANK_STATEMENT',
  UTILITY_BILL = 'UTILITY_BILL',
}

// =============================================================================
// Compliance Verification DTOs
// =============================================================================

export interface ComplianceProfile {
  customerId: string;
  kycStatus: KYCStatus;
  kycLevel: KYCLevel;
  complianceVerifications: ComplianceVerification[];
  riskRating: ComplianceRiskRating;
  amlScreeningResult?: AMLScreeningResult;
  sanctionsCheckResult?: SanctionsCheckResult;
  identityVerifications: IdentityVerification[];
  createdAt: Date;
  updatedAt: Date;
  expiresAt?: Date;
  metadata?: Record<string, unknown>;
}

export interface ComplianceVerification {
  id: string;
  verificationType: VerificationType;
  status: ComplianceVerificationStatus;
  verificationProvider?: string;
  verifiedAt?: Date;
  verifiedBy?: string;
  expiresAt?: Date;
  evidence?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

export enum VerificationType {
  IDENTITY = 'IDENTITY',
  ADDRESS = 'ADDRESS',
  PHONE = 'PHONE',
  EMAIL = 'EMAIL',
  BANK_ACCOUNT = 'BANK_ACCOUNT',
  SOURCE_OF_FUNDS = 'SOURCE_OF_FUNDS',
  BENEFICIAL_OWNER = 'BENEFICIAL_OWNER',
  PEP_CHECK = 'PEP_CHECK',
  AML_SCREENING = 'AML_SCREENING',
  SANCTIONS_CHECK = 'SANCTIONS_CHECK',
}

export enum ComplianceVerificationStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  VERIFIED = 'VERIFIED',
  FAILED = 'FAILED',
  EXPIRED = 'EXPIRED',
  MANUAL_REVIEW = 'MANUAL_REVIEW',
}

export enum ComplianceRiskRating {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
  UNKNOWN = 'UNKNOWN',
}

// =============================================================================
// AML (Anti-Money Laundering) Screening
// =============================================================================

export interface AMLScreeningResult {
  id: string;
  customerId: string;
  screeningProvider?: string;
  status: AMLScreeningStatus;
  riskLevel: ComplianceRiskRating;
  matches: AMLMatch[];
  screendAt: Date;
  validUntil?: Date;
  reviewedAt?: Date;
  reviewedBy?: string;
  verdict?: AMLVerdict;
  metadata?: Record<string, unknown>;
}

export enum AMLScreeningStatus {
  CLEAR = 'CLEAR',
  MATCH_FOUND = 'MATCH_FOUND',
  MANUAL_REVIEW_REQUIRED = 'MANUAL_REVIEW_REQUIRED',
  FAILED = 'FAILED',
  PENDING = 'PENDING',
}

export enum AMLVerdict {
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  PENDING_REVIEW = 'PENDING_REVIEW',
}

export interface AMLMatch {
  id: string;
  matchType: AMLMatchType;
  matchName: string;
  matchScore: number; // 0-100 confidence
  reasons: string[];
  source: string; // Database or list name
  details?: Record<string, unknown>;
}

export enum AMLMatchType {
  EXACT_NAME_MATCH = 'EXACT_NAME_MATCH',
  FUZZY_NAME_MATCH = 'FUZZY_NAME_MATCH',
  KNOWN_ASSOCIATE = 'KNOWN_ASSOCIATE',
  BUSINESS_ENTITY = 'BUSINESS_ENTITY',
  SANCTIONS_LIST = 'SANCTIONS_LIST',
  PEP = 'PEP', // Politically Exposed Person
  NEGATIVE_NEWS = 'NEGATIVE_NEWS',
}

// =============================================================================
// Sanctions Checking
// =============================================================================

export interface SanctionsCheckResult {
  id: string;
  customerId: string;
  checkProvider?: string;
  status: SanctionsCheckStatus;
  lists: SanctionsListCheck[];
  overallRisk: ComplianceRiskRating;
  checkedAt: Date;
  validUntil?: Date;
  reviewedAt?: Date;
  reviewedBy?: string;
  approved: boolean;
  metadata?: Record<string, unknown>;
}

export enum SanctionsCheckStatus {
  CLEAR = 'CLEAR',
  MATCH_FOUND = 'MATCH_FOUND',
  MANUAL_REVIEW_REQUIRED = 'MANUAL_REVIEW_REQUIRED',
  FAILED = 'FAILED',
  PENDING = 'PENDING',
}

export interface SanctionsListCheck {
  listName: string;
  listType: SanctionsListType;
  matched: boolean;
  matchDetails?: Record<string, unknown>;
  checkedAt: Date;
}

export enum SanctionsListType {
  UN_CONSOLIDATED = 'UN_CONSOLIDATED',
  OFAC = 'OFAC',
  EU_SANCTIONS = 'EU_SANCTIONS',
  UK_SANCTIONS = 'UK_SANCTIONS',
  INTERPOL = 'INTERPOL',
  NATIONAL = 'NATIONAL',
  CUSTOM = 'CUSTOM',
}

// =============================================================================
// Identity Verification Abstraction
// =============================================================================

export interface IdentityVerification {
  id: string;
  customerId: string;
  verificationMethod: IdentityVerificationMethod;
  status: ComplianceVerificationStatus;
  provider?: string;
  documentType?: string;
  documentId?: string;
  issuingCountry?: string;
  expiryDate?: Date;
  firstName?: string;
  lastName?: string;
  dateOfBirth?: Date;
  address?: Address;
  verifiedAt?: Date;
  verifiedBy?: string;
  verificationScore?: number; // 0-100
  metadata?: Record<string, unknown>;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
}

export interface IdentityVerificationRequest {
  customerId: string;
  method: IdentityVerificationMethod;
  documentData?: Record<string, unknown>;
  biometricData?: BiometricData;
  videoCallData?: VideoCallData;
  metadata?: Record<string, unknown>;
}

export interface BiometricData {
  type: 'FINGERPRINT' | 'FACIAL' | 'IRIS';
  data: string; // Base64 encoded
  timestamp: Date;
}

export interface VideoCallData {
  recordingUrl?: string;
  transcript?: string;
  verifierName?: string;
  verifiedAt: Date;
}

// =============================================================================
// Compliance Audit Events
// =============================================================================

export enum ComplianceAuditEventType {
  KYC_INITIATED = 'KYC_INITIATED',
  KYC_SUBMITTED = 'KYC_SUBMITTED',
  KYC_APPROVED = 'KYC_APPROVED',
  KYC_REJECTED = 'KYC_REJECTED',
  KYC_EXPIRED = 'KYC_EXPIRED',
  AML_SCREENING_INITIATED = 'AML_SCREENING_INITIATED',
  AML_SCREENING_COMPLETED = 'AML_SCREENING_COMPLETED',
  AML_MATCH_FOUND = 'AML_MATCH_FOUND',
  SANCTIONS_CHECK_INITIATED = 'SANCTIONS_CHECK_INITIATED',
  SANCTIONS_CHECK_COMPLETED = 'SANCTIONS_CHECK_COMPLETED',
  SANCTIONS_MATCH_FOUND = 'SANCTIONS_MATCH_FOUND',
  IDENTITY_VERIFIED = 'IDENTITY_VERIFIED',
  IDENTITY_VERIFICATION_FAILED = 'IDENTITY_VERIFICATION_FAILED',
  COMPLIANCE_PROFILE_UPDATED = 'COMPLIANCE_PROFILE_UPDATED',
  MANUAL_REVIEW_REQUIRED = 'MANUAL_REVIEW_REQUIRED',
  COMPLIANCE_ESCALATED = 'COMPLIANCE_ESCALATED',
}

export interface ComplianceAuditEvent {
  id: string;
  eventType: ComplianceAuditEventType;
  customerId: string;
  status: ComplianceVerificationStatus | KYCStatus;
  previousStatus?: ComplianceVerificationStatus | KYCStatus;
  provider?: string;
  verificationMethod?: IdentityVerificationMethod;
  result?: ComplianceVerificationStatus;
  reason?: string;
  detectedAt: Date;
  reviewedAt?: Date;
  reviewedBy?: string;
  metadata?: Record<string, unknown>;
}

// =============================================================================
// Compliance Review & Decision
// =============================================================================

export interface ComplianceReview {
  id: string;
  customerId: string;
  reviewType: ComplianceReviewType;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  findings: ComplianceFinding[];
  decision?: ComplianceDecision;
  reviewedAt?: Date;
  reviewedBy?: string;
  nextReviewDue?: Date;
  metadata?: Record<string, unknown>;
}

export enum ComplianceReviewType {
  INITIAL_KYC = 'INITIAL_KYC',
  PERIODIC_REVIEW = 'PERIODIC_REVIEW',
  RISK_BASED_REVIEW = 'RISK_BASED_REVIEW',
  ENHANCED_DUE_DILIGENCE = 'ENHANCED_DUE_DILIGENCE',
  TRANSACTION_REVIEW = 'TRANSACTION_REVIEW',
}

export interface ComplianceFinding {
  id: string;
  description: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  category: ComplianceFindingCategory;
  evidence?: Record<string, unknown>;
  recommendation?: string;
}

export enum ComplianceFindingCategory {
  IDENTITY_VERIFICATION = 'IDENTITY_VERIFICATION',
  AML_SCREENING = 'AML_SCREENING',
  SANCTIONS = 'SANCTIONS',
  PEP = 'PEP',
  SOURCE_OF_FUNDS = 'SOURCE_OF_FUNDS',
  TRANSACTION_PATTERN = 'TRANSACTION_PATTERN',
  DOCUMENTATION = 'DOCUMENTATION',
  OTHER = 'OTHER',
}

export interface ComplianceDecision {
  decision: 'APPROVED' | 'REJECTED' | 'CONDITIONAL_APPROVAL';
  reasoning: string;
  conditions?: ComplianceCondition[];
  approvedAt: Date;
  approvedBy: string;
  validUntil?: Date;
}

export interface ComplianceCondition {
  id: string;
  type: string;
  description: string;
  dueDate?: Date;
  status: 'PENDING' | 'FULFILLED' | 'FAILED';
}

// =============================================================================
// Helper Functions
// =============================================================================

export function isKYCComplete(profile: ComplianceProfile): boolean {
  return profile.kycStatus === KYCStatus.APPROVED && profile.kycLevel >= KYCLevel.LEVEL_2;
}

export function isComplianceRiskHigh(profile: ComplianceProfile): boolean {
  return (
    profile.riskRating === ComplianceRiskRating.HIGH || profile.riskRating === ComplianceRiskRating.CRITICAL
  );
}

export function requiresEnhancedDueDiligence(profile: ComplianceProfile): boolean {
  const amlRisk = profile.amlScreeningResult?.riskLevel === ComplianceRiskRating.HIGH ||
    profile.amlScreeningResult?.riskLevel === ComplianceRiskRating.CRITICAL;
  const sanctionsRisk = profile.sanctionsCheckResult?.overallRisk === ComplianceRiskRating.HIGH ||
    profile.sanctionsCheckResult?.overallRisk === ComplianceRiskRating.CRITICAL;

  return isComplianceRiskHigh(profile) || amlRisk || sanctionsRisk;
}

export function canTransact(profile: ComplianceProfile): boolean {
  return (
    isKYCComplete(profile) &&
    !isComplianceRiskHigh(profile) &&
    profile.kycStatus === KYCStatus.APPROVED &&
    (!profile.amlScreeningResult || profile.amlScreeningResult.status === AMLScreeningStatus.CLEAR) &&
    (!profile.sanctionsCheckResult || !profile.sanctionsCheckResult.lists.some((l) => l.matched))
  );
}
