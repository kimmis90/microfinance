import { getCurrentLocalUser } from '@/lib/rbac';
import SuperAdminDashboard from './super-admin/page';
import StaffDashboard from './staff/page';
import CustomerDashboard from './customer/page';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';

export default async function DashboardPage() {
  const result = await getCurrentLocalUser();
  const role = result?.localUser?.role ?? 'CUSTOMER';

  if (role === 'SUPER_ADMIN' || role === 'ADMIN') {
    return <SuperAdminDashboard />;
  }

  if (role === 'STAFF' || role === 'MANAGER' || role === 'AGENT') {
    return <StaffDashboard />;
  }

  if (role === 'CUSTOMER') {
    return <CustomerDashboard />;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <Card className="rounded-[2rem] bg-white/5 p-8">
        <div className="space-y-4">
          <p className="text-sm uppercase tracking-[0.28em] text-brand-200">Management console</p>
          <h2 className="text-2xl font-semibold text-white">Enterprise financial controls are coming soon.</h2>
          <p className="text-slate-300">This dashboard skeleton is the foundation for future modules including customer management, loans, investments, audit logs, and reconciliation workflows.</p>
        </div>
      </Card>
      <EmptyState title="No active modules" description="Stage 1 focuses on architecture. Business modules are ready for Stage 2 implementation." />
    </div>
  );
}
