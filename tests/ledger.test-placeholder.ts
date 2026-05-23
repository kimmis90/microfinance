import LedgerService from '@/lib/services/ledger-service';
import { LedgerEntryType } from '@/lib/types/ledger';

export async function ledgerServiceTests() {
  const entry = {
    reference: `led_${Date.now()}`,
    type: LedgerEntryType.DEBIT,
    amount: BigInt(1000),
  };
  const res = await LedgerService.recordEntry(entry as any);
  console.log('ledger entry scaffold:', res?.id ?? 'none');
}

export default ledgerServiceTests;
