import { AnalyticsCard } from '@/components/dashboard/analytics-card';

export default function SuperAdminDashboard() {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <AnalyticsCard title="Total Members" value="24,000+" />
      <AnalyticsCard title="Total Loans" value="₦18B" />
      <AnalyticsCard title="Savings Balance" value="₦2.1B" />
      <section className="col-span-3">
        <div className="rounded-2xl border border-white/8 bg-white/3 p-6">Recent activity and admin controls placeholder</div>
      </section>
    </div>
  );
}
