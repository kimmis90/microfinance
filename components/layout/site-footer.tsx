import Link, { type LinkProps } from 'next/link';
import { siteConfig } from '@/lib/site-config';

const links = [
  { label: 'Terms', href: '/terms' },
  { label: 'Privacy', href: '/privacy' },
  { label: 'Support', href: '#footer' }
] as const;

export function SiteFooter() {
  return (
    <footer id="footer" className="border-t border-white/10 bg-surface px-6 py-10 sm:px-10 lg:px-16">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm text-slate-400">{siteConfig.name} © {new Date().getFullYear()}</p>
          <p className="mt-2 max-w-xl text-sm text-slate-500">Enterprise-ready fintech architecture for loans, savings, investments, wallets, and regulatory compliance.</p>
        </div>
        <div className="flex flex-wrap gap-4">
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href as LinkProps<string>['href']}
              className="text-sm text-slate-400 transition hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
