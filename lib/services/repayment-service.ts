import { prisma } from '@/lib/db';

// RepaymentService scaffold: will handle schedule processing and repayment allocation.

export class RepaymentService {
  static async getScheduleForLoan(loanId: string) {
    return prisma.repaymentSchedule.findMany({ where: { loanId }, orderBy: { dueDate: 'asc' } });
  }

  static async recordRepayment(scheduleId: string, amount: bigint, paidAt?: Date) {
    // placeholder: will implement allocation logic and ledger posting later.
    return prisma.repaymentSchedule.update({ where: { id: scheduleId }, data: { paidAmount: amount, paidAt } });
  }
}

export default RepaymentService;
