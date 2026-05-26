import { AuditEvent, ComplianceAuditRecord } from '@/lib/types/audit';
import { persistenceEnvironment } from './persistence-environment';

export class InMemoryAuditPersistenceRepository {
  private readonly events: AuditEvent[] = [];
  private readonly complianceRecords: ComplianceAuditRecord[] = [];

  async recordEvent(event: AuditEvent): Promise<AuditEvent> {
    persistenceEnvironment.assertSandboxPersistence();
    this.events.push(event);
    return event;
  }

  async findEventsByTransactionId(transactionId: string): Promise<AuditEvent[]> {
    persistenceEnvironment.assertSandboxPersistence();
    return this.events.filter((event) => event.aggregateId === transactionId);
  }

  async findEventsByActor(actor: string, limit?: number): Promise<AuditEvent[]> {
    persistenceEnvironment.assertSandboxPersistence();
    return this.events.filter((event) => event.actor === actor).slice(0, limit ?? 50);
  }

  async findEventsSince(timestamp: Date): Promise<AuditEvent[]> {
    persistenceEnvironment.assertSandboxPersistence();
    return this.events.filter((event) => event.timestamp >= timestamp).sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }

  async recordComplianceAudit(record: ComplianceAuditRecord): Promise<void> {
    persistenceEnvironment.assertSandboxPersistence();
    this.complianceRecords.push(record);
  }

  async getComplianceRecordsByCustomer(customerId: string): Promise<ComplianceAuditRecord[]> {
    persistenceEnvironment.assertSandboxPersistence();
    return this.complianceRecords.filter((record) => record.customerId === customerId);
  }

  async getComplianceRecordsByProvider(provider: string): Promise<ComplianceAuditRecord[]> {
    persistenceEnvironment.assertSandboxPersistence();
    return this.complianceRecords.filter((record) => record.provider === provider);
  }
}
