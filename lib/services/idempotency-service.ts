import { prisma } from '@/lib/db';

// IdempotencyService scaffold: record idempotency keys and ensure single execution.

export class IdempotencyService {
  static async createKey(key: string, meta?: any) {
    // For now store in SystemSettings as a simple approach; in production use a dedicated store/table.
    return prisma.systemSettings.create({ data: { key: `idempotency:${key}`, value: { meta } } });
  }

  static async exists(key: string) {
    const rec = await prisma.systemSettings.findUnique({ where: { key: `idempotency:${key}` } }).catch(() => null);
    return !!rec;
  }

  static generateRequestFingerprint(payload: unknown): string {
    try {
      return JSON.stringify(payload ?? {});
    } catch {
      return String(payload);
    }
  }

  static async isDuplicateRequest(key: string, fingerprint: string): Promise<boolean> {
    // Duplicate request detection scaffold only. Implement dedupe logic in later stages.
    return false;
  }

  static async registerRequest(key: string, fingerprint: string, meta?: any): Promise<void> {
    // Save the idempotency record in a future stage.
    return Promise.resolve();
  }
}

export default IdempotencyService;
