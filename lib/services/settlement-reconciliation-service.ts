/**
 * Stage 9: Settlement & Reconciliation Service
 * Handles settlement batch operations and reconciliation
 * NO REAL SETTLEMENT EXECUTION - Structure and tracking only
 */

import type {
  SettlementBatch,
  SettlementTransaction,
  SettlementStatus,
  ReconciliationReport,
  Discrepancy,
  ProviderTransaction,
  IReconciliationService,
  ReconciliationFilter,
} from '@/lib/types/settlement-reconciliation';
import { ReconciliationStatus, SettlementCycle, DiscrepancyType } from '@/lib/types/settlement-reconciliation';

export class SettlementReconciliationService implements IReconciliationService {
  private settlements: Map<string, SettlementBatch> = new Map();
  private reports: Map<string, ReconciliationReport> = new Map();

  async createReport(batchId: string, cycle: SettlementCycle): Promise<ReconciliationReport> {
    const reportId = `rec-${Date.now()}`;

    const report: ReconciliationReport = {
      id: reportId,
      reportDate: new Date(),
      cycle,
      status: ReconciliationStatus.PENDING,
      totalTransactions: 0,
      matchedTransactions: 0,
      unmatchedTransactions: 0,
      discrepancies: [],
      summary: {
        internalTotal: 0,
        providerTotal: 0,
        difference: 0,
        percentageMatch: 0,
        matchStatus: 'UNMATCHED',
        resolutionStatus: 'UNRESOLVED',
      },
      createdAt: new Date(),
      metadata: { batchId },
    };

    this.reports.set(reportId, report);
    return report;
  }

  async compareTransactions(
    internalTxns: SettlementTransaction[],
    providerTxns: ProviderTransaction[]
  ): Promise<ReconciliationReport> {
    const reportId = `rec-${Date.now()}`;

    const matched = internalTxns.filter((txn) =>
      providerTxns.some(
        (ptxn) => {
          const txnDate = txn.metadata && typeof txn.metadata === 'object' && 'date' in txn.metadata 
            ? new Date(txn.metadata.date as unknown as string | number | Date).getTime()
            : 0;
          const ptxnTime = new Date(ptxn.date).getTime();
          return (
            txn.amount === ptxn.amount &&
            txn.currency === ptxn.currency &&
            Math.abs(txnDate - ptxnTime) < 3600000
          );
        }
      )
    ).length;

    const report: ReconciliationReport = {
      id: reportId,
      reportDate: new Date(),
      cycle: SettlementCycle.DAILY,
      status: matched === internalTxns.length ? ReconciliationStatus.MATCHED : ReconciliationStatus.PARTIAL_MATCH,
      totalTransactions: internalTxns.length,
      matchedTransactions: matched,
      unmatchedTransactions: internalTxns.length - matched,
      discrepancies: [],
      summary: {
        internalTotal: internalTxns.reduce((sum, t) => sum + t.amount, 0),
        providerTotal: providerTxns.reduce((sum, t) => sum + t.amount, 0),
        difference: Math.abs(internalTxns.reduce((sum, t) => sum + t.amount, 0) - providerTxns.reduce((sum, t) => sum + t.amount, 0)),
        percentageMatch: (matched / internalTxns.length) * 100,
        matchStatus: matched === internalTxns.length ? 'FULLY_MATCHED' : 'PARTIAL_MATCH',
        resolutionStatus: 'UNRESOLVED',
      },
      createdAt: new Date(),
      metadata: { comparedAt: new Date().toISOString() },
    };

    this.reports.set(reportId, report);
    return report;
  }

  async detectDiscrepancies(internalTxns: SettlementTransaction[], providerTxns: ProviderTransaction[]): Promise<Discrepancy[]> {
    const discrepancies: Discrepancy[] = [];

    // Check for missing transactions
    for (const txn of internalTxns) {
      const txnDate = txn.metadata && typeof txn.metadata === 'object' && 'date' in txn.metadata
        ? new Date(txn.metadata.date as unknown as string | number | Date).getTime()
        : 0;

      const found = providerTxns.some(
        (ptxn) => {
          const ptxnTime = new Date(ptxn.date).getTime();
          return (
            txn.amount === ptxn.amount &&
            txn.currency === ptxn.currency &&
            Math.abs(txnDate - ptxnTime) < 3600000
          );
        }
      );

      if (!found) {
        const internalDate = txnDate !== 0 ? new Date(txnDate) : new Date();
        discrepancies.push({
          id: `disc-${Date.now()}`,
          type: DiscrepancyType.MISSING_TRANSACTION,
          severity: 'HIGH',
          internalRecord: {
            id: txn.id,
            transactionId: txn.transactionId,
            amount: txn.amount,
            currency: txn.currency,
            date: internalDate,
            status: txn.status,
            metadata: txn.metadata,
          },
          externalRecord: {
            id: '',
            transactionId: '',
            amount: 0,
            currency: '',
            date: new Date(),
            status: '',
            metadata: {},
          },
          difference: txn.amount,
          resolutionAttempts: [],
          resolved: false,
          metadata: {},
        });
      }
    }

    return discrepancies;
  }

  async resolveMismatch(discrepancy: Discrepancy, method: string): Promise<boolean> {
    // Mark discrepancy as resolved
    discrepancy.resolved = true;
    discrepancy.resolvedAt = new Date();
    return true;
  }

  async generateReport(batchId: string): Promise<ReconciliationReport> {
    const batch = this.settlements.get(batchId);
    if (!batch) {
      throw new Error(`Settlement batch ${batchId} not found`);
    }

    const reportId = `rec-${Date.now()}`;
    const report: ReconciliationReport = {
      id: reportId,
      reportDate: new Date(),
      cycle: batch.cycle,
      status: ReconciliationStatus.MATCHED,
      totalTransactions: batch.transactionCount,
      matchedTransactions: batch.transactionCount,
      unmatchedTransactions: 0,
      discrepancies: [],
      summary: {
        internalTotal: batch.totalAmount,
        providerTotal: batch.totalAmount,
        difference: 0,
        percentageMatch: 100,
        matchStatus: 'FULLY_MATCHED',
        resolutionStatus: 'RESOLVED',
      },
      createdAt: new Date(),
      completedAt: new Date(),
      metadata: { batchId },
    };

    this.reports.set(reportId, report);
    return report;
  }

  async exportReconciliation(reportId: string): Promise<string> {
    const report = this.reports.get(reportId);
    if (!report) {
      throw new Error(`Report ${reportId} not found`);
    }

    return JSON.stringify(report, null, 2);
  }

  async getReport(reportId: string): Promise<ReconciliationReport> {
    const report = this.reports.get(reportId);
    if (!report) {
      throw new Error(`Report ${reportId} not found`);
    }
    return report;
  }

  async listReports(filter?: ReconciliationFilter): Promise<ReconciliationReport[]> {
    let reports = Array.from(this.reports.values());

    if (filter?.status) {
      reports = reports.filter((r) => r.status === filter.status);
    }
    if (filter?.cycle) {
      reports = reports.filter((r) => r.cycle === filter.cycle);
    }
    if (filter?.startDate) {
      reports = reports.filter((r) => r.reportDate >= filter.startDate!);
    }
    if (filter?.endDate) {
      reports = reports.filter((r) => r.reportDate <= filter.endDate!);
    }

    const offset = filter?.offset || 0;
    const limit = filter?.limit || 100;
    return reports.slice(offset, offset + limit);
  }

  createSettlementBatch(cycle: SettlementCycle): SettlementBatch {
    const batch: SettlementBatch = {
      id: `batch-${Date.now()}`,
      batchNumber: `BATCH-${Date.now()}`,
      status: 'PENDING' as SettlementStatus,
      cycle,
      createdAt: new Date(),
      transactionCount: 0,
      totalAmount: 0,
      currency: 'USD',
      metadata: {},
    };

    this.settlements.set(batch.id, batch);
    return batch;
  }

  async addTransaction(batchId: string, transaction: SettlementTransaction): Promise<void> {
    const batch = this.settlements.get(batchId);
    if (!batch) {
      throw new Error(`Settlement batch ${batchId} not found`);
    }

    batch.transactionCount += 1;
    batch.totalAmount += transaction.amount;
  }
}
