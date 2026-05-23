import { prisma } from '@/lib/db';
import { Prisma } from '@prisma/client';

// ReportingService scaffold: generates report data structures and stores report metadata.

export class ReportingService {
  static async storeReport(key: string, type: string, periodFrom: Date, periodTo: Date, generatedById: string | null, data: any) {
    return prisma.financialReport.create({ data: { key, type, periodFrom, periodTo, generatedById, data: data as any } });
  }

  static async fetchReport(key: string) {
    return prisma.financialReport.findUnique({ where: { key } });
  }
}

export default ReportingService;
