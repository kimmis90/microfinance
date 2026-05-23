import { AnalyticsCard } from '@/components/dashboard/analytics-card';

export default function StaffDashboard() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <AnalyticsCard title="Assigned Customers" value="1,240" />
      <AnalyticsCard title="Pending Loans" value="120" />
      <section className="col-span-2">
        <div className="rounded-2xl border border-white/8 bg-white/3 p-6">Staff activity and task list placeholder</div>
      </section>
    </div>
  );
}
