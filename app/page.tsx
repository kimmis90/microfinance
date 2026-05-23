import { ArrowRight, ShieldCheck, Sparkles, Users2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SectionTitle } from '@/components/ui/section-title';

const stats = [
  { label: 'Members onboarded', value: '24,000+' },
  { label: 'Loans supported', value: '₦18B' },
  { label: 'Branches', value: '7' },
  { label: 'Savings growth', value: '35%' }
];

const loanServices = [
  { title: 'Rent Loans', description: 'Flexible repayment terms to keep shelter secure.' },
  { title: 'School Fees Loans', description: 'Support education for families and students.' },
  { title: 'Salary Advance', description: 'Instant advance for payroll-based workers.' },
  { title: 'Public Sector Loans', description: 'Designed for civil servants and institutional salary flows.' }
];

const investmentServices = [
  { title: 'Mutual Funds', description: 'Diversified portfolios for stable wealth accumulation.' },
  { title: 'Fixed Funds', description: 'Structured fixed-term deposits for predictable returns.' },
  { title: 'Government Bonds', description: 'Low-risk sovereign instruments for trusted growth.' }
];

const trustIndicators = [
  { title: 'Regulatory readiness', icon: ShieldCheck },
  { title: 'Audit-ready architecture', icon: Sparkles },
  { title: 'AI risk intelligence', icon: Users2 }
];

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(79,99,255,0.22),transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(79,99,255,0.12),transparent_35%)] px-6 py-16 sm:px-10 lg:px-16">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-400/25 bg-white/5 px-4 py-1 text-sm text-brand-100 shadow-glass backdrop-blur">
              Enterprise fintech for Nigerian microfinance
            </div>
            <div className="max-w-2xl space-y-6">
              <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                TradeGrowth Support and Investment MFI MPCS LTD
              </h1>
              <p className="text-lg leading-8 text-slate-200 sm:text-xl">
                A premium fintech foundation built for loan management, savings, investment, digital wallets, and future AI-powered financial intelligence.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Button intent="primary" href="#services">Explore services</Button>
                <Button intent="secondary" href="#about">Why choose us</Button>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {stats.map((stat) => (
                <Card key={stat.label} className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10 backdrop-blur">
                  <p className="text-2xl font-semibold text-white">{stat.value}</p>
                  <p className="mt-2 text-sm text-slate-300">{stat.label}</p>
                </Card>
              ))}
            </div>
          </div>
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-glass backdrop-blur">
            <div className="space-y-6">
              <div className="rounded-3xl bg-surface-muted p-6 shadow-inner">
                <p className="text-sm uppercase tracking-[0.24em] text-brand-200">Foundation ready</p>
                <h2 className="mt-3 text-2xl font-semibold text-white">Platform architecture built for scale.</h2>
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  Next.js App Router, Prisma, PostgreSQL, Supabase Auth, Tailwind, structured API routes, and secure enterprise middleware.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {trustIndicators.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Card key={item.title} className="rounded-3xl bg-surface-muted p-5 ring-1 ring-white/10">
                      <div className="flex items-center gap-3 text-brand-300">
                        <Icon className="h-5 w-5" />
                        <p className="font-medium text-white">{item.title}</p>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-slate-300">
                        {item.title} ready for audit and regulatory control.
                      </p>
                    </Card>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="px-6 py-16 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <SectionTitle eyebrow="Core capabilities" title="Modern finance products for every client journey." />
          <div className="mt-10 grid gap-6 xl:grid-cols-2">
            <Card className="rounded-[2rem] bg-white/5 p-8 ring-1 ring-white/10 backdrop-blur">
              <h3 className="text-xl font-semibold text-white">Loan solutions</h3>
              <p className="mt-3 text-slate-300">Flexible repayment options and strong underwriting architecture for Nigerian households, institutions, and public servants.</p>
              <div className="mt-6 space-y-4">
                {loanServices.map((service) => (
                  <div key={service.title} className="rounded-3xl border border-white/10 bg-surface-muted p-5">
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-lg font-semibold text-white">{service.title}</p>
                      <ArrowRight className="h-5 w-5 text-brand-200" />
                    </div>
                    <p className="mt-2 text-sm text-slate-300">{service.description}</p>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="rounded-[2rem] bg-white/5 p-8 ring-1 ring-white/10 backdrop-blur">
              <h3 className="text-xl font-semibold text-white">Investment offerings</h3>
              <p className="mt-3 text-slate-300">Institutional-grade savings and investment products designed for growth, security, and reporting compliance.</p>
              <div className="mt-6 space-y-4">
                {investmentServices.map((service) => (
                  <div key={service.title} className="rounded-3xl border border-white/10 bg-surface-muted p-5">
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-lg font-semibold text-white">{service.title}</p>
                      <ArrowRight className="h-5 w-5 text-brand-200" />
                    </div>
                    <p className="mt-2 text-sm text-slate-300">{service.description}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>

      <section id="about" className="bg-surface-muted/80 px-6 py-16 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-7xl grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-8">
            <SectionTitle eyebrow="Institutional vision" title="A trusted microfinance partner for inclusive economic growth." />
            <div className="space-y-4 text-slate-300">
              <p className="leading-8">
                TradeGrowth Support and Investment MFI MPCS LTD is built on a fintech foundation that supports savings, loans, investment, and cooperative contributions across multiple branches and agencies.
              </p>
              <p className="leading-8">
                The platform architecture is designed for audit readiness, regulatory compliance, and future expansion into nationwide digital banking, agent networks, and AI risk scoring.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Card className="rounded-3xl border border-white/10 bg-surface p-6">
                <p className="text-sm uppercase tracking-[0.22em] text-brand-200">Growth vision</p>
                <p className="mt-3 text-lg font-semibold text-white">Financial inclusion for underserved communities.</p>
              </Card>
              <Card className="rounded-3xl border border-white/10 bg-surface p-6">
                <p className="text-sm uppercase tracking-[0.22em] text-brand-200">Digital trust</p>
                <p className="mt-3 text-lg font-semibold text-white">Secure onboarding, access control, and audit logging.</p>
              </Card>
            </div>
          </div>
          <div className="grid gap-5">
            <Card className="rounded-[2rem] bg-white/5 p-8 ring-1 ring-white/10 shadow-glass backdrop-blur">
              <p className="text-sm uppercase tracking-[0.22em] text-brand-200">Community impact</p>
              <h3 className="mt-4 text-2xl font-semibold text-white">Empowering cooperative societies with modern financial tools.</h3>
              <ul className="mt-6 space-y-4 text-slate-300">
                <li>• Audit-ready transaction ledger system</li>
                <li>• KYC verification and BVN/NIN readiness</li>
                <li>• Multi-branch and agent banking support</li>
              </ul>
            </Card>
            <Card className="rounded-[2rem] bg-surface p-8">
              <p className="text-sm uppercase tracking-[0.22em] text-brand-200">Why choose us</p>
              <p className="mt-4 text-lg font-semibold text-white">Trusted financial architecture with institutional UX and scalable operations.</p>
              <div className="mt-6 grid gap-3 text-slate-300">
                <p>• Secure route protection and role guards</p>
                <p>• Modular API and middleware foundation</p>
                <p>• Responsive mobile-first experience</p>
              </div>
            </Card>
          </div>
        </div>
      </section>

      <section className="px-6 py-16 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[0.85fr_0.65fr] lg:items-center">
            <div>
              <SectionTitle eyebrow="Analytics & controls" title="Financial reporting and reconciliation built for enterprise teams." />
              <p className="mt-4 max-w-2xl text-slate-300">The platform supports transaction ledgers, audit logs, fintech-grade dashboards, and future AI score architecture for risk management.</p>
            </div>
            <Card className="rounded-[2rem] bg-white/5 p-8 ring-1 ring-white/10 backdrop-blur">
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-brand-300">
                  <ShieldCheck className="h-5 w-5" />
                  <span className="text-sm uppercase tracking-[0.22em]">Secure transaction ledger</span>
                </div>
                <p className="text-lg font-semibold text-white">Reconciliation-ready architecture across wallet, payment, and savings ledgers.</p>
                <p className="text-sm text-slate-300">Module-based API structure simplifies reporting, statement generation, and financial governance.</p>
              </div>
            </Card>
          </div>
        </div>
      </section>
    </>
  );
}
