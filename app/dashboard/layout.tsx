import { ReactNode } from 'react';
import Link from 'next/link';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-surface px-6 py-12 text-white sm:px-10 lg:px-16">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="rounded-[2rem] border border-white/10 bg-surface-muted p-6 shadow-glass backdrop-blur">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-brand-200">Dashboard</p>
              <h1 className="mt-3 text-3xl font-semibold">Protected enterprise control panel</h1>
            </div>
            <Link href="/" className="text-sm text-brand-200 underline-offset-4 hover:underline">
              Back to homepage
            </Link>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
