/**
 * Stage 9: Business Rules Engine Service
 * Evaluates business rules without executing live actions
 * All rule evaluations are sandboxed and logged
 */

import type {
  BusinessRule,
  RuleEvaluationContext,
  RuleEvaluationResult,
  RuleActionResult,
  ActionType,
  RiskAssessment,
  IRuleEngine,
  RuleFilter,
  RiskAssessmentContext,
  RiskLevel,
  RiskFactor,
} from '@/lib/types/business-rules';
import { getRiskLevel, calculateRiskScore, evaluateCondition, RuleStatus } from '@/lib/types/business-rules';

export class BusinessRulesEngine implements IRuleEngine {
  private rules: Map<string, BusinessRule> = new Map();
  private riskAssessments: Map<string, RiskAssessment> = new Map();

  async evaluateRule(context: RuleEvaluationContext, rule: BusinessRule): Promise<RuleEvaluationResult> {
    const startTime = Date.now();
    const matchedConditions: string[] = [];
    const unmatchedConditions: string[] = [];

    try {
      // Evaluate all conditions
      for (const condition of rule.conditions) {
        const value = (context.data as Record<string, unknown>)[condition.field];
        const conditionMet = evaluateCondition(condition, value);

        if (conditionMet) {
          matchedConditions.push(condition.field);
        } else {
          unmatchedConditions.push(condition.field);
        }
      }

      const matched = unmatchedConditions.length === 0;
      const confidence = matched ? 1.0 : matchedConditions.length / rule.conditions.length;

      const actions: RuleActionResult[] = [];
      if (matched) {
        for (const action of rule.actions) {
          // ⚠️ SANDBOX ONLY - NO REAL EXECUTION
          actions.push({
            actionId: action.id,
            type: action.type,
            severity: action.severity,
            executed: false,
            result: { sandboxOnly: true },
          });
        }

        // Update rule statistics
        rule.executionCount += 1;
        rule.successCount += 1;
      } else {
        rule.executionCount += 1;
      }

      rule.lastExecutedAt = new Date();

      return {
        ruleId: rule.id,
        ruleName: rule.name,
        matched,
        confidence,
        matchedConditions,
        unmatchedConditions,
        actions,
        evaluationTime: Date.now() - startTime,
        errors: [],
        warnings: matched ? ['Actions marked for execution but not executed in sandbox'] : [],
        metadata: {
          sandbox: true,
          evaluatedAt: new Date().toISOString(),
        },
      };
    } catch (error) {
      rule.failureCount += 1;

      return {
        ruleId: rule.id,
        ruleName: rule.name,
        matched: false,
        confidence: 0,
        matchedConditions,
        unmatchedConditions,
        actions: [],
        evaluationTime: Date.now() - startTime,
        errors: [error instanceof Error ? error.message : 'Unknown error'],
        warnings: [],
        metadata: { sandbox: true },
      };
    }
  }

  async evaluateRules(context: RuleEvaluationContext, rules: BusinessRule[]): Promise<RuleEvaluationResult[]> {
    const results: RuleEvaluationResult[] = [];

    for (const rule of rules) {
      const result = await this.evaluateRule(context, rule);
      results.push(result);
    }

    return results;
  }

  async createRule(rule: BusinessRule): Promise<BusinessRule> {
    this.rules.set(rule.id, rule);
    return rule;
  }

  async updateRule(ruleId: string, updates: Partial<BusinessRule>): Promise<BusinessRule> {
    const rule = this.rules.get(ruleId);
    if (!rule) {
      throw new Error(`Rule ${ruleId} not found`);
    }

    const updated = { ...rule, ...updates, updatedAt: new Date() };
    this.rules.set(ruleId, updated);
    return updated;
  }

  async enableRule(ruleId: string): Promise<void> {
    const rule = this.rules.get(ruleId);
    if (rule) {
      rule.status = RuleStatus.ACTIVE;
      rule.updatedAt = new Date();
    }
  }

  async disableRule(ruleId: string): Promise<void> {
    const rule = this.rules.get(ruleId);
    if (rule) {
      rule.status = RuleStatus.INACTIVE;
      rule.updatedAt = new Date();
    }
  }

  async getRule(ruleId: string): Promise<BusinessRule> {
    const rule = this.rules.get(ruleId);
    if (!rule) {
      throw new Error(`Rule ${ruleId} not found`);
    }
    return rule;
  }

  async listRules(filter?: RuleFilter): Promise<BusinessRule[]> {
    let rules = Array.from(this.rules.values());

    if (filter?.type) {
      rules = rules.filter((r) => r.type === filter.type);
    }
    if (filter?.status) {
      rules = rules.filter((r) => r.status === filter.status);
    }
    if (filter?.priority !== undefined) {
      rules = rules.filter((r) => r.priority >= filter.priority!);
    }

    const offset = filter?.offset || 0;
    const limit = filter?.limit || 100;
    return rules.slice(offset, offset + limit);
  }

  async deleteRule(ruleId: string): Promise<void> {
    this.rules.delete(ruleId);
  }

  async assessRisk(context: RiskAssessmentContext): Promise<RiskAssessment> {
    const assessmentId = `risk-${Date.now()}`;
    const factors: RiskFactor[] = [];

    // Score transaction amount
    if (context.transactionAmount > 100000) {
      factors.push({
        name: 'HIGH_AMOUNT',
        weight: 0.2,
        score: 80,
        description: 'Transaction amount exceeds threshold',
      });
    }

    // Score device risk
    if (context.deviceInfo?.fingerprint) {
      factors.push({
        name: 'DEVICE_FINGERPRINT_NEW',
        weight: 0.15,
        score: 30,
        description: 'New device fingerprint detected',
      });
    }

    // Score location
    if (context.locationInfo?.country && context.locationInfo.country !== 'US') {
      factors.push({
        name: 'UNUSUAL_LOCATION',
        weight: 0.15,
        score: 40,
        description: 'Transaction from unusual location',
      });
    }

    // Score user history
    if (context.userHistory && context.userHistory.accountAge < 30) {
      factors.push({
        name: 'NEW_ACCOUNT',
        weight: 0.2,
        score: 60,
        description: 'Account less than 30 days old',
      });
    }

    if (context.userHistory && context.userHistory.failedTransactions > 3) {
      factors.push({
        name: 'MULTIPLE_FAILURES',
        weight: 0.15,
        score: 70,
        description: 'Multiple failed transactions detected',
      });
    }

    const riskScore = calculateRiskScore(factors);
    const riskLevel = getRiskLevel(riskScore);

    const assessment: RiskAssessment = {
      id: assessmentId,
      transactionId: context.transactionId,
      userId: context.userId,
      riskScore,
      riskLevel,
      factors,
      recommendations: this.getRecommendations(riskLevel),
      requiresManualReview: riskLevel === 'HIGH' || riskLevel === 'CRITICAL',
      timestamp: new Date(),
      validUntil: new Date(Date.now() + 3600000), // 1 hour
    };

    this.riskAssessments.set(assessmentId, assessment);
    return assessment;
  }

  private getRecommendations(riskLevel: RiskLevel): string[] {
    switch (riskLevel) {
      case 'CRITICAL':
        return ['Block transaction', 'Request manual review', 'Notify compliance team'];
      case 'HIGH':
        return ['Require approval', 'Request 2FA verification', 'Monitor transaction'];
      case 'MEDIUM':
        return ['Enable fraud monitoring', 'Log transaction details'];
      case 'LOW':
        return ['Process normally', 'Continue monitoring'];
      case 'MINIMAL':
        return ['Process immediately'];
      default:
        return [];
    }
  }
}
