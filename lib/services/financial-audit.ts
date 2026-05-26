import { IAuditRepository } from '@/lib/repositories/audit-repository';
import { auditRepository } from '@/lib/services/persistence-context';
import { AuditEvent, AuditEventType, ComplianceAuditRecord, generateTraceId, generateAuditEventId } from '@/lib/types/audit';
import { logProviderEvent } from '@/lib/logger';

export class FinancialAuditTrail {
  private repository: IAuditRepository;

  constructor(repository?: IAuditRepository) {
    this.repository = repository ?? auditRepository;
  }

  async recordEvent(
    eventType: AuditEventType,
    aggregateId: string,
    aggregateType: string,
    source: string,
    previousState?: Record<string, unknown>,
    newState?: Record<string, unknown>,
    actor?: string,
    metadata?: Record<string, unknown>,
  ): Promise<AuditEvent> {
    const traceId = generateTraceId('audit');
    const event: AuditEvent = {
      id: generateAuditEventId(),
      eventType,
      aggregateId,
      aggregateType,
      previousState,
      newState,
      actor,
      source,
      traceId,
      timestamp: new Date(),
      metadata,
    };

    logProviderEvent('AUDIT', eventType, {
      aggregateId,
      aggregateType,
      traceId,
      actor,
      source,
    });

    return this.repository.recordEvent(event);
  }

  async recordComplianceAudit(record: ComplianceAuditRecord): Promise<void> {
    logProviderEvent('AUDIT', 'compliance.recorded', {
      transactionId: record.transactionId,
      customerId: record.customerId,
      provider: record.provider,
      amount: record.amount,
      currency: record.currency,
      traceId: record.traceId,
    });

    return this.repository.recordComplianceAudit(record);
  }

  async getAuditTrail(transactionId: string): Promise<AuditEvent[]> {
    return this.repository.findEventsByTransactionId(transactionId);
  }

  async getComplianceHistory(customerId: string): Promise<ComplianceAuditRecord[]> {
    return this.repository.getComplianceRecordsByCustomer(customerId);
  }
}

export default FinancialAuditTrail;
