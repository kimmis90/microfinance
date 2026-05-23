import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { siteConfig } from '@/lib/site-config';

const navItems = [
  { label: 'Products', href: '#services' },
  { label: 'About', href: '#about' },
  { label: 'Reports', href: '#analytics' },
  { label: 'Contact', href: '#footer' }
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-surface/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 sm:px-10 lg:px-16">
        <Link href="/" className="flex items-center gap-3 text-white">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500 shadow-glass">
            <span className="text-lg font-semibold">TG</span>
          </span>
          <div className="hidden flex-col leading-tight sm:flex">
            <span className="text-sm font-semibold">TradeGrowth</span>
            <span className="text-xs text-slate-400">MFI MPCS LTD</span>
          </div>
        </Link>
        <nav className="hidden items-center gap-8 lg:flex">
          {navItems.map((item) => (
            <a key={item.href} href={item.href as string} className="text-sm text-slate-300 transition hover:text-white">
              {item.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Button intent="ghost" href="/dashboard">Dashboard</Button>
          <Button intent="primary" href="/api/auth/login">Login</Button>
        </div>
      </div>
    </header>
  );
}
