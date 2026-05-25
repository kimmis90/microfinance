/**
 * Stage 9: Admin Review Service
 * Handles admin reviews, fraud detection, manual overrides
 * Audit-focused, no live execution
 */

export interface AdminTransactionReview {
  id: string;
  transactionId: string;
  reviewedBy: string;
  reviewedAt: Date;
  decision: 'APPROVE' | 'REJECT' | 'ESCALATE';
  reason: string;
  notes?: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  flags?: string[];
}

export interface FraudReviewCase {
  id: string;
  transactionId: string;
  transactionAmount: number;
  riskScore: number;
  indicators: string[];
  status: 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'FALSE_POSITIVE';
  createdAt: Date;
  resolvedAt?: Date;
  notes?: string;
}

export interface ManualOverride {
  id: string;
  transactionId: string;
  overriddenBy: string;
  reason: string;
  timestamp: Date;
  previousDecision: string;
  newDecision: string;
  approvalRequired: boolean;
}

export interface AdminAuditEntry {
  id: string;
  action: string;
  actor: string;
  transactionId?: string;
  timestamp: Date;
  details: Record<string, unknown>;
  impact: 'LOW' | 'MEDIUM' | 'HIGH';
}

export class AdminReviewService {
  private reviews: Map<string, AdminTransactionReview> = new Map();
  private fraudCases: Map<string, FraudReviewCase> = new Map();
  private overrides: Map<string, ManualOverride> = new Map();
  private auditLog: AdminAuditEntry[] = [];

  async createTransactionReview(
    transactionId: string,
    reviewedBy: string,
    decision: 'APPROVE' | 'REJECT' | 'ESCALATE',
    reason: string
  ): Promise<AdminTransactionReview> {
    const reviewId = `review-${Date.now()}`;

    const review: AdminTransactionReview = {
      id: reviewId,
      transactionId,
      reviewedBy,
      reviewedAt: new Date(),
      decision,
      reason,
      priority: 'MEDIUM',
      notes: '',
    };

    this.reviews.set(reviewId, review);
    this.logAuditEntry('TRANSACTION_REVIEWED', reviewedBy, transactionId, {
      decision,
      reason,
    });

    return review;
  }

  async createFraudCase(
    transactionId: string,
    transactionAmount: number,
    riskScore: number,
    indicators: string[]
  ): Promise<FraudReviewCase> {
    const caseId = `fraud-${Date.now()}`;

    const fraudCase: FraudReviewCase = {
      id: caseId,
      transactionId,
      transactionAmount,
      riskScore,
      indicators,
      status: 'OPEN',
      createdAt: new Date(),
    };

    this.fraudCases.set(caseId, fraudCase);
    this.logAuditEntry('FRAUD_CASE_CREATED', 'SYSTEM', transactionId, {
      riskScore,
      indicators,
    });

    return fraudCase;
  }

  async resolveFraudCase(caseId: string, resolution: 'RESOLVED' | 'FALSE_POSITIVE', notes?: string): Promise<FraudReviewCase> {
    const fraudCase = this.fraudCases.get(caseId);
    if (!fraudCase) {
      throw new Error(`Fraud case ${caseId} not found`);
    }

    fraudCase.status = resolution;
    fraudCase.resolvedAt = new Date();
    fraudCase.notes = notes;

    this.logAuditEntry('FRAUD_CASE_RESOLVED', 'SYSTEM', fraudCase.transactionId, {
      resolution,
      notes,
    });

    return fraudCase;
  }

  async createManualOverride(
    transactionId: string,
    overriddenBy: string,
    previousDecision: string,
    newDecision: string,
    reason: string
  ): Promise<ManualOverride> {
    const overrideId = `override-${Date.now()}`;

    const override: ManualOverride = {
      id: overrideId,
      transactionId,
      overriddenBy,
      reason,
      timestamp: new Date(),
      previousDecision,
      newDecision,
      approvalRequired: true,
    };

    this.overrides.set(overrideId, override);
    this.logAuditEntry('MANUAL_OVERRIDE_CREATED', overriddenBy, transactionId, {
      previousDecision,
      newDecision,
      reason,
    });

    return override;
  }

  async getTransactionReview(reviewId: string): Promise<AdminTransactionReview> {
    const review = this.reviews.get(reviewId);
    if (!review) {
      throw new Error(`Review ${reviewId} not found`);
    }
    return review;
  }

  async getFraudCase(caseId: string): Promise<FraudReviewCase> {
    const fraudCase = this.fraudCases.get(caseId);
    if (!fraudCase) {
      throw new Error(`Fraud case ${caseId} not found`);
    }
    return fraudCase;
  }

  async getManualOverride(overrideId: string): Promise<ManualOverride> {
    const override = this.overrides.get(overrideId);
    if (!override) {
      throw new Error(`Override ${overrideId} not found`);
    }
    return override;
  }

  async listPendingReviews(): Promise<AdminTransactionReview[]> {
    return Array.from(this.reviews.values()).filter((r) => !r.notes);
  }

  async listOpenFraudCases(): Promise<FraudReviewCase[]> {
    return Array.from(this.fraudCases.values()).filter((c) => c.status === 'OPEN' || c.status === 'UNDER_REVIEW');
  }

  async listAuditLog(filter?: { actor?: string; action?: string; limit?: number }): Promise<AdminAuditEntry[]> {
    let entries = this.auditLog;

    if (filter?.actor) {
      entries = entries.filter((e) => e.actor === filter.actor);
    }
    if (filter?.action) {
      entries = entries.filter((e) => e.action === filter.action);
    }

    const limit = filter?.limit || 1000;
    return entries.slice(-limit);
  }

  private logAuditEntry(action: string, actor: string, transactionId: string | undefined, details: Record<string, unknown>): void {
    let impact: 'LOW' | 'MEDIUM' | 'HIGH' = 'MEDIUM';
    
    if (details.impact) {
      const impactStr = String(details.impact).toUpperCase();
      if (impactStr === 'LOW' || impactStr === 'HIGH') {
        impact = impactStr as 'LOW' | 'HIGH';
      }
    }

    const entry: AdminAuditEntry = {
      id: `audit-${Date.now()}`,
      action,
      actor,
      transactionId,
      timestamp: new Date(),
      details,
      impact,
    };

    this.auditLog.push(entry);
  }
}
