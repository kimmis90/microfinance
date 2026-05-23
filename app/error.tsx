"use client";

import Link from 'next/link';

export default function ErrorPage({ error }: { error: Error }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-6 py-24 text-center text-white">
      <div className="max-w-xl rounded-[2rem] border border-white/10 bg-surface-muted p-10 shadow-glass backdrop-blur">
        <h1 className="text-4xl font-semibold">Something went wrong</h1>
        <p className="mt-4 text-slate-300">We encountered an unexpected error while loading this page.</p>
        <p className="mt-4 text-sm text-slate-500">{error.message}</p>
        <Link href="/" className="mt-8 inline-flex items-center justify-center rounded-full bg-brand-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-400">
          Return home
        </Link>
      </div>
    </div>
  );
}
