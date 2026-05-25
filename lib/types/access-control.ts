/**
 * Stage 8: Access Control Architecture
 * Enterprise-grade RBAC foundation with permission enums and service authorization
 * NO live financial execution - authorization layer only
 */

// =============================================================================
// Permission Enums - Granular access control
// =============================================================================

export enum Permission {
  // Transaction Permissions
  TRANSACTION_CREATE = 'transaction:create',
  TRANSACTION_VIEW = 'transaction:view',
  TRANSACTION_LIST = 'transaction:list',
  TRANSACTION_CANCEL = 'transaction:cancel',
  TRANSACTION_REVERSE = 'transaction:reverse',

  // Wallet Permissions
  WALLET_CREATE = 'wallet:create',
  WALLET_VIEW = 'wallet:view',
  WALLET_DEPOSIT = 'wallet:deposit',
  WALLET_WITHDRAW = 'wallet:withdraw',
  WALLET_TRANSFER = 'wallet:transfer',

  // User Management
  USER_CREATE = 'user:create',
  USER_VIEW = 'user:view',
  USER_UPDATE = 'user:update',
  USER_DELETE = 'user:delete',

  // Customer Management
  CUSTOMER_CREATE = 'customer:create',
  CUSTOMER_VIEW = 'customer:view',
  CUSTOMER_UPDATE = 'customer:update',
  CUSTOMER_LIST = 'customer:list',
  CUSTOMER_SUSPEND = 'customer:suspend',

  // Audit & Reporting
  AUDIT_VIEW = 'audit:view',
  AUDIT_EXPORT = 'audit:export',
  REPORT_GENERATE = 'report:generate',
  REPORT_VIEW = 'report:view',

  // Compliance
  COMPLIANCE_REVIEW = 'compliance:review',
  COMPLIANCE_VERIFY = 'compliance:verify',
  KYC_INITIATE = 'kyc:initiate',
  KYC_APPROVE = 'kyc:approve',
  KYC_REJECT = 'kyc:reject',

  // Admin Operations
  ADMIN_OVERRIDE = 'admin:override',
  ADMIN_SUSPEND_TRANSACTION = 'admin:suspend_transaction',
  ADMIN_UNLOCK_WALLET = 'admin:unlock_wallet',
  ADMIN_VIEW_SENSITIVE = 'admin:view_sensitive',

  // System Admin
  SYSTEM_CONFIGURE = 'system:configure',
  SYSTEM_MONITOR = 'system:monitor',
  SYSTEM_DEBUG = 'system:debug',
}

// =============================================================================
// Role Enums - Predefined role structures
// =============================================================================

export enum Role {
  // Customer roles
  CUSTOMER = 'CUSTOMER',
  PREMIUM_CUSTOMER = 'PREMIUM_CUSTOMER',

  // Operational roles
  STAFF = 'STAFF',
  SUPPORT = 'SUPPORT',
  COMPLIANCE_OFFICER = 'COMPLIANCE_OFFICER',
  RISK_OFFICER = 'RISK_OFFICER',

  // Admin roles
  ADMIN = 'ADMIN',
  FINANCE_ADMIN = 'FINANCE_ADMIN',
  SECURITY_ADMIN = 'SECURITY_ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN',
}

// =============================================================================
// RBAC Role-Permission Mapping
// =============================================================================

export const RolePermissionMap: Record<Role, Permission[]> = {
  [Role.CUSTOMER]: [
    Permission.TRANSACTION_CREATE,
    Permission.TRANSACTION_VIEW,
    Permission.WALLET_VIEW,
    Permission.WALLET_DEPOSIT,
  ],

  [Role.PREMIUM_CUSTOMER]: [
    Permission.TRANSACTION_CREATE,
    Permission.TRANSACTION_VIEW,
    Permission.TRANSACTION_LIST,
    Permission.WALLET_CREATE,
    Permission.WALLET_VIEW,
    Permission.WALLET_DEPOSIT,
    Permission.WALLET_TRANSFER,
  ],

  [Role.STAFF]: [
    Permission.TRANSACTION_VIEW,
    Permission.TRANSACTION_LIST,
    Permission.CUSTOMER_VIEW,
    Permission.CUSTOMER_LIST,
    Permission.AUDIT_VIEW,
    Permission.REPORT_VIEW,
  ],

  [Role.SUPPORT]: [
    Permission.TRANSACTION_VIEW,
    Permission.TRANSACTION_LIST,
    Permission.CUSTOMER_VIEW,
    Permission.CUSTOMER_LIST,
    Permission.AUDIT_VIEW,
    Permission.CUSTOMER_UPDATE,
  ],

  [Role.COMPLIANCE_OFFICER]: [
    Permission.COMPLIANCE_REVIEW,
    Permission.COMPLIANCE_VERIFY,
    Permission.KYC_INITIATE,
    Permission.KYC_APPROVE,
    Permission.KYC_REJECT,
    Permission.TRANSACTION_VIEW,
    Permission.TRANSACTION_LIST,
    Permission.CUSTOMER_VIEW,
    Permission.AUDIT_VIEW,
    Permission.REPORT_GENERATE,
    Permission.REPORT_VIEW,
  ],

  [Role.RISK_OFFICER]: [
    Permission.TRANSACTION_VIEW,
    Permission.TRANSACTION_LIST,
    Permission.COMPLIANCE_REVIEW,
    Permission.AUDIT_VIEW,
    Permission.REPORT_GENERATE,
    Permission.REPORT_VIEW,
    Permission.CUSTOMER_VIEW,
  ],

  [Role.ADMIN]: [
    Permission.TRANSACTION_CREATE,
    Permission.TRANSACTION_VIEW,
    Permission.TRANSACTION_LIST,
    Permission.TRANSACTION_CANCEL,
    Permission.WALLET_CREATE,
    Permission.WALLET_VIEW,
    Permission.WALLET_DEPOSIT,
    Permission.WALLET_WITHDRAW,
    Permission.USER_CREATE,
    Permission.USER_VIEW,
    Permission.USER_UPDATE,
    Permission.CUSTOMER_CREATE,
    Permission.CUSTOMER_VIEW,
    Permission.CUSTOMER_UPDATE,
    Permission.CUSTOMER_LIST,
    Permission.AUDIT_VIEW,
    Permission.AUDIT_EXPORT,
    Permission.REPORT_GENERATE,
    Permission.REPORT_VIEW,
    Permission.COMPLIANCE_REVIEW,
    Permission.ADMIN_SUSPEND_TRANSACTION,
  ],

  [Role.FINANCE_ADMIN]: [
    Permission.TRANSACTION_CREATE,
    Permission.TRANSACTION_VIEW,
    Permission.TRANSACTION_LIST,
    Permission.TRANSACTION_CANCEL,
    Permission.TRANSACTION_REVERSE,
    Permission.WALLET_CREATE,
    Permission.WALLET_VIEW,
    Permission.WALLET_DEPOSIT,
    Permission.WALLET_WITHDRAW,
    Permission.WALLET_TRANSFER,
    Permission.CUSTOMER_VIEW,
    Permission.CUSTOMER_LIST,
    Permission.AUDIT_VIEW,
    Permission.AUDIT_EXPORT,
    Permission.REPORT_GENERATE,
    Permission.REPORT_VIEW,
    Permission.COMPLIANCE_REVIEW,
    Permission.ADMIN_SUSPEND_TRANSACTION,
    Permission.ADMIN_UNLOCK_WALLET,
  ],

  [Role.SECURITY_ADMIN]: [
    Permission.TRANSACTION_VIEW,
    Permission.TRANSACTION_LIST,
    Permission.CUSTOMER_VIEW,
    Permission.CUSTOMER_LIST,
    Permission.CUSTOMER_SUSPEND,
    Permission.AUDIT_VIEW,
    Permission.AUDIT_EXPORT,
    Permission.ADMIN_VIEW_SENSITIVE,
    Permission.SYSTEM_MONITOR,
    Permission.SYSTEM_DEBUG,
  ],

  [Role.SUPER_ADMIN]: [
    ...Object.values(Permission), // All permissions
  ],
};

// =============================================================================
// Authorization Contracts
// =============================================================================

export interface AuthorizationContext {
  userId: string;
  roles: Role[];
  permissions: Permission[];
  organizationId: string;
  sessionId: string;
  deviceId?: string;
  ipAddress?: string;
  timestamp: Date;
}

export interface ResourceAccessRequest {
  resourceId: string;
  resourceType: string;
  action: Permission;
  context: AuthorizationContext;
  metadata?: Record<string, unknown>;
}

export interface AuthorizationResult {
  allowed: boolean;
  reason?: string;
  denialReason?: string;
  metadata?: Record<string, unknown>;
}

// =============================================================================
// Permission Guards
// =============================================================================

export interface PermissionGuard {
  checkPermission(context: AuthorizationContext, permission: Permission): boolean;
  checkPermissions(context: AuthorizationContext, permissions: Permission[]): boolean;
  checkResourceAccess(request: ResourceAccessRequest): AuthorizationResult;
  hasRole(context: AuthorizationContext, role: Role): boolean;
  hasAnyRole(context: AuthorizationContext, roles: Role[]): boolean;
  hasAllRoles(context: AuthorizationContext, roles: Role[]): boolean;
}

// =============================================================================
// Scoped Access Validation
// =============================================================================

export interface ScopedAccessValidator {
  customerId: string;
  organizationId?: string;
  departmentId?: string;
  allowedResources?: string[];
  deniedResources?: string[];
}

export interface AccessScope {
  type: 'GLOBAL' | 'ORGANIZATION' | 'DEPARTMENT' | 'CUSTOMER' | 'CUSTOM';
  value: string;
  restrictions?: Record<string, unknown>;
}

export interface AccessControl {
  id: string;
  userId: string;
  scopes: AccessScope[];
  roles: Role[];
  permissions: Permission[];
  createdAt: Date;
  expiresAt?: Date;
  metadata?: Record<string, unknown>;
}

// =============================================================================
// Service Authorization Contracts
// =============================================================================

export interface ServiceAuthorizationContract {
  serviceName: string;
  requiredPermissions: Permission[];
  allowedRoles: Role[];
  scopes: AccessScope[];
  metadata?: Record<string, unknown>;
}

export interface AuthorizedServiceCall {
  serviceName: string;
  operation: string;
  authorizedBy: string;
  timestamp: Date;
  permissions: Permission[];
  traceId: string;
}

// =============================================================================
// Access Control Events
// =============================================================================

export enum AccessControlEventType {
  PERMISSION_DENIED = 'ACCESS_PERMISSION_DENIED',
  PERMISSION_GRANTED = 'ACCESS_PERMISSION_GRANTED',
  ROLE_ASSIGNED = 'ACCESS_ROLE_ASSIGNED',
  ROLE_REVOKED = 'ACCESS_ROLE_REVOKED',
  SCOPE_RESTRICTED = 'ACCESS_SCOPE_RESTRICTED',
  PRIVILEGE_ESCALATION_ATTEMPT = 'ACCESS_PRIVILEGE_ESCALATION_ATTEMPT',
}

export interface AccessControlEvent {
  id: string;
  eventType: AccessControlEventType;
  userId: string;
  action: Permission | string;
  resourceId?: string;
  resourceType?: string;
  result: 'ALLOWED' | 'DENIED';
  reason?: string;
  timestamp: Date;
  ipAddress?: string;
  deviceId?: string;
  metadata?: Record<string, unknown>;
}

// =============================================================================
// Helper Functions
// =============================================================================

export function getRolePermissions(role: Role): Permission[] {
  return RolePermissionMap[role] || [];
}

export function hasPermission(permissions: Permission[], required: Permission): boolean {
  return permissions.includes(required);
}

export function hasAllPermissions(permissions: Permission[], required: Permission[]): boolean {
  return required.every((perm) => permissions.includes(perm));
}

export function hasAnyPermission(permissions: Permission[], required: Permission[]): boolean {
  return required.some((perm) => permissions.includes(perm));
}
