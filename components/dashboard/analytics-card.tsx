interface AnalyticsCardProps {
  title: string;
  value: string;
  children?: React.ReactNode;
}

export function AnalyticsCard({ title, value, children }: AnalyticsCardProps) {
  return (
    <div className="rounded-2xl border border-white/6 bg-white/2 p-6">
      <p className="text-sm text-slate-400">{title}</p>
      <p className="mt-3 text-2xl font-semibold text-white">{value}</p>
      {children}
    </div>
  );
}
