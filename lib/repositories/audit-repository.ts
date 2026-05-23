import { AuditEvent, ComplianceAuditRecord } from '@/lib/types/audit';

// Repository interface for audit trail
export interface IAuditRepository {
  recordEvent(event: AuditEvent): Promise<AuditEvent>;
  findEventsByTransactionId(transactionId: string): Promise<AuditEvent[]>;
  findEventsByActor(actor: string, limit?: number): Promise<AuditEvent[]>;
  findEventsSince(timestamp: Date): Promise<AuditEvent[]>;
  recordComplianceAudit(record: ComplianceAuditRecord): Promise<void>;
  getComplianceRecordsByCustomer(customerId: string): Promise<ComplianceAuditRecord[]>;
  getComplianceRecordsByProvider(provider: string): Promise<ComplianceAuditRecord[]>;
}

// Safe implementation scaffold
export class AuditRepository implements IAuditRepository {
  async recordEvent(_event: AuditEvent): Promise<AuditEvent> {
    // Persistence scaffold only. Implement in a future stage.
    throw new Error('Not implemented: AuditRepository.recordEvent');
  }

  async findEventsByTransactionId(_transactionId: string): Promise<AuditEvent[]> {
    // Persistence scaffold only.
    return [];
  }

  async findEventsByActor(_actor: string, _limit?: number): Promise<AuditEvent[]> {
    // Persistence scaffold only.
    return [];
  }

  async findEventsSince(_timestamp: Date): Promise<AuditEvent[]> {
    // Persistence scaffold only.
    return [];
  }

  async recordComplianceAudit(_record: ComplianceAuditRecord): Promise<void> {
    // Persistence scaffold only.
    return Promise.resolve();
  }

  async getComplianceRecordsByCustomer(_customerId: string): Promise<ComplianceAuditRecord[]> {
    // Persistence scaffold only.
    return [];
  }

  async getComplianceRecordsByProvider(_provider: string): Promise<ComplianceAuditRecord[]> {
    // Persistence scaffold only.
    return [];
  }
}
