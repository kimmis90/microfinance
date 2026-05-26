import { TransactionRepository } from '@/lib/repositories/transaction-repository';
import { LedgerRepository } from '@/lib/repositories/ledger-repository';
import { AuditRepository } from '@/lib/repositories/audit-repository';
import { WebhookRepository } from '@/lib/services/webhook-repository';

export const transactionRepository = new TransactionRepository();
export const ledgerRepository = new LedgerRepository();
export const auditRepository = new AuditRepository();
export const webhookRepository = new WebhookRepository();
