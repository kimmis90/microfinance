/**
 * Stage 9: Financial Control Service
 * Manages approvals, reviews, and compliance checkpoints
 * NO REAL EXECUTION - Orchestration and audit only
 */

import type {
  ExecutionApprovalRequest,
  ExecutionApprovalResult,
  ApprovalDecision,
  ManualReviewCase,
  HighRiskTransactionFlag,
} from '@/lib/types/financial-controls';
import { ApprovalAction, ManualReviewType, ManualReviewStatus, ReviewPriority } from '@/lib/types/financial-controls';

export class FinancialControlService {
  private approvals: Map<string, ExecutionApprovalRequest> = new Map();
  private results: Map<string, ExecutionApprovalResult> = new Map();
  private reviews: Map<string, ManualReviewCase> = new Map();

  async createApprovalRequest(request: ExecutionApprovalRequest): Promise<ExecutionApprovalRequest> {
    this.approvals.set(request.id, request);
    return request;
  }

  async submitApprovalDecision(decision: ApprovalDecision): Promise<ExecutionApprovalResult> {
    const approval = this.approvals.get(decision.approvalRequestId);
    if (!approval) {
      throw new Error(`Approval ${decision.approvalRequestId} not found`);
    }

    let recommendedAction: ApprovalAction;
    if (decision.decision === 'APPROVED') {
      recommendedAction = ApprovalAction.EXECUTE;
    } else if (decision.decision === 'CONDITIONAL') {
      recommendedAction = ApprovalAction.REQUIRE_VERIFICATION;
    } else {
      recommendedAction = ApprovalAction.REJECT;
    }

    const result: ExecutionApprovalResult = {
      approvalRequestId: approval.id,
      executionId: approval.executionId,
      approved: decision.decision === 'APPROVED',
      approvalChainComplete: false,
      decisions: [decision],
      requiresManualReview: false,
      recommendedAction,
      timestamp: new Date(),
    };

    this.results.set(result.approvalRequestId, result);
    return result;
  }

  async getApprovalStatus(approvalId: string): Promise<ExecutionApprovalRequest> {
    const approval = this.approvals.get(approvalId);
    if (!approval) {
      throw new Error(`Approval ${approvalId} not found`);
    }
    return approval;
  }

  async listPendingApprovals(): Promise<ExecutionApprovalRequest[]> {
    return Array.from(this.approvals.values());
  }

  async createManualReviewCase(transactionId: string): Promise<ManualReviewCase> {
    const caseId = `review-${Date.now()}`;

    const reviewCase: ManualReviewCase = {
      id: caseId,
      caseType: ManualReviewType.FRAUD_REVIEW,
      status: ManualReviewStatus.PENDING,
      priority: ReviewPriority.MEDIUM,
      transactionId,
      customerId: '',
      reason: 'Manual review required',
      details: {},
      createdAt: new Date(),
      dueDate: new Date(Date.now() + 3600000),
      timeline: [],
    };

    this.reviews.set(caseId, reviewCase);
    return reviewCase;
  }

  async getReviewCase(caseId: string): Promise<ManualReviewCase> {
    const reviewCase = this.reviews.get(caseId);
    if (!reviewCase) {
      throw new Error(`Review case ${caseId} not found`);
    }
    return reviewCase;
  }

  async listOpenReviewCases(): Promise<ManualReviewCase[]> {
    return Array.from(this.reviews.values()).filter((c) => c.status !== ManualReviewStatus.COMPLETED && c.status !== ManualReviewStatus.CLOSED);
  }
}
