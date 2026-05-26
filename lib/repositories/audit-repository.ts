import { AuditEvent, ComplianceAuditRecord } from '@/lib/types/audit';
import { InMemoryAuditPersistenceRepository } from '@/lib/persistence/audit-persistence';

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
export class AuditRepository extends InMemoryAuditPersistenceRepository implements IAuditRepository {}
