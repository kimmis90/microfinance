import { AnalyticsCard } from '@/components/dashboard/analytics-card';

export default function CustomerDashboard() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <AnalyticsCard title="Savings Balance" value="₦45,200" />
      <AnalyticsCard title="Active Loans" value="1" />
      <section className="col-span-2">
        <div className="rounded-2xl border border-white/8 bg-white/3 p-6">Customer account overview placeholder</div>
      </section>
    </div>
  );
}
