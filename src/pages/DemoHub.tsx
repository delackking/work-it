import React from 'react';
import {
  ArrowRight,
  Bike,
  Building2,
  CheckCircle2,
  LayoutDashboard,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Wrench,
} from 'lucide-react';
import { WorkitLogo } from '../components/common/WorkitLogo';
import { useWorkit } from '../context/WorkitContext';
import type { AppRole } from '../types/workit';
import { formatINR, formatStatusLabel } from '../utils/pricing';

interface RoleCardSpec {
  role: Exclude<AppRole, 'hub'>;
  name: string;
  audience: string;
  description: string;
  demoAccount: string;
  highlights: string[];
  Icon: React.FC<{ className?: string }>;
  ctaLabel: string;
  featured?: boolean;
}

const ROLE_CARDS: RoleCardSpec[] = [
  {
    role: 'customer',
    name: 'WORKIT Customer App',
    audience: 'Mobile-First Consumer Experience',
    description:
      'Discover 8 everyday service categories, bundle multiple tasks in one basket, schedule ASAP or recurring visits, pay and track live.',
    demoAccount: 'Ansh Raj · Rohini, Delhi',
    highlights: ['Multi-service ₹100 bundle savings', 'ASAP / Schedule / Repeat booking', 'Simulated live route tracking'],
    Icon: Smartphone,
    ctaLabel: 'Open Customer App',
    featured: true,
  },
  {
    role: 'pro',
    name: 'WORKIT Pro App',
    audience: 'Verified Service Professionals',
    description:
      'Accept incoming Delhi NCR job requests, toggle online availability, run on-site arrival-to-completion workflow, and track daily payouts.',
    demoAccount: 'Rohit Sharma · Electrician (4.9★)',
    highlights: ['Real-time job requests from Customer/Admin', 'On-site start & completion sync', 'Weekly earnings analytics'],
    Icon: Wrench,
    ctaLabel: 'Open WORKIT Pro',
  },
  {
    role: 'runner',
    name: 'WORKIT Runner App',
    audience: 'Local Pickup & Delivery Fleet',
    description:
      'Execute managed-service pickups and return drops with a full 9-step proof-of-handover workflow, route map, and daily incentives.',
    demoAccount: 'Rahul Kumar · Rohini & Pitampura Hub',
    highlights: ['9-step pickup & delivery proof flow', 'Auto-handoff to Local Partners', 'Return delivery dispatch'],
    Icon: Bike,
    ctaLabel: 'Open WORKIT Runner',
  },
  {
    role: 'partner',
    name: 'WORKIT Partner Portal',
    audience: 'Local Businesses & Service Studios',
    description:
      'Manage incoming laundry, garage, or agency bookings, assign verified staff, edit service catalog pricing, and monitor settlements.',
    demoAccount: 'Sharma Auto Care / FreshFold Studio',
    highlights: ['Booking & pro assignment console', 'Live service catalog CRUD', 'Net revenue & commission charts'],
    Icon: Building2,
    ctaLabel: 'Open Partner Portal',
  },
  {
    role: 'admin',
    name: 'WORKIT Admin Dashboard',
    audience: 'Central Command & Operations',
    description:
      'Monitor Delhi NCR bookings, verify professional KYC documents, dispatch pros and runners, manage commissions, and track city demand.',
    demoAccount: 'Operations Lead · Delhi NCR HQ',
    highlights: ['Live Dispatch & Capacity Planning', 'Pro & Partner KYC Approval Queue', 'Platform Revenue & Settlements'],
    Icon: LayoutDashboard,
    ctaLabel: 'Open Admin Dashboard',
  },
];

export const DemoHub: React.FC = () => {
  const {
    setActiveRole,
    bookings,
    professionals,
    partners,
    runnerTasks,
    launchScenario,
    resetDemoData,
  } = useWorkit();

  const totalRevenue = bookings
    .filter((b) => b.status !== 'cancelled')
    .reduce((acc, b) => acc + b.total, 0);

  const scenarioABooking = bookings.find((b) => b.id === 'bk-101');
  const scenarioBBooking = bookings.find((b) => b.id === 'bk-102');
  const scenarioCBooking = bookings.find((b) => b.id === 'bk-103');

  return (
    <div className="min-h-screen bg-[#F6F8F6] text-[#17251E]">
      {/* Clean 3-zone top bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E8ECE8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          <WorkitLogo size="md" />
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#69756E]">
            <a href="#applications" className="hover:text-[#064C32] transition-colors whitespace-nowrap shrink-0">
              Applications
            </a>
            <a href="#models" className="hover:text-[#064C32] transition-colors whitespace-nowrap shrink-0">
              Fulfilment Models
            </a>
            <a href="#scenarios" className="hover:text-[#064C32] transition-colors whitespace-nowrap shrink-0">
              Live Scenarios
            </a>
          </nav>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveRole('customer')}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#064C32] hover:bg-[#087A48] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Launch Customer App
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-10 sm:space-y-14">
        {/* Hero Section */}
        <section className="rounded-3xl bg-[#064C32] text-white overflow-hidden relative">
          <div
            className="absolute right-0 top-0 bottom-0 w-1/3 bg-[#F47721]/15 pointer-events-none hidden lg:block"
            style={{ clipPath: 'polygon(28% 0, 100% 0, 100% 100%, 0 100%)' }}
          />
          <div className="relative z-10 p-6 sm:p-10 lg:p-12 grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#E8F3E9]">
                <span>Backed by RAYS</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#F47721]" />
                  Launch Focus: Delhi NCR, India
                </span>
                <span aria-hidden="true">·</span>
                <span>Interactive 5-App Ecosystem Prototype</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.12] [text-wrap:balance]">
                Your To-Do, <span className="text-[#F47721]">Done.</span>
              </h1>

              <p className="text-sm sm:text-base text-[#E8F3E9]/90 max-w-2xl leading-relaxed">
                From Daily Tasks to a Smoother Life. Experience WORKIT as one interconnected local
                services platform linking Customers, Verified Professionals, Delivery Runners,
                Local Business Partners, and Central Dispatch with live shared state.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveRole('customer')}
                  className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#F47721] hover:bg-[#E06614] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  Start Customer Demo
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveRole('admin')}
                  className="min-h-[46px] px-5 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 text-white border border-white/20 text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  Open Admin Command Centre
                </button>
                <button
                  type="button"
                  onClick={resetDemoData}
                  className="min-h-[46px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-[#E8F3E9] hover:text-white inline-flex items-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset Demo State
                </button>
              </div>
            </div>

            {/* Live Ecosystem Pulse Metrics */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
                <p className="text-xs text-[#E8F3E9]/80">Active Ecosystem Bookings</p>
                <p className="text-2xl sm:text-3xl font-extrabold tabular-nums mt-1">
                  {bookings.length}
                </p>
                <p className="text-[11px] text-[#E8F3E9]/70 mt-1">Synced across 5 apps</p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
                <p className="text-xs text-[#E8F3E9]/80">Demo Gross Order Value</p>
                <p className="text-2xl sm:text-3xl font-extrabold tabular-nums mt-1">
                  {formatINR(totalRevenue)}
                </p>
                <p className="text-[11px] text-[#E8F3E9]/70 mt-1">Live updating ledger</p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
                <p className="text-xs text-[#E8F3E9]/80">Verified Pros & Partners</p>
                <p className="text-2xl sm:text-3xl font-extrabold tabular-nums mt-1">
                  {professionals.filter((p) => p.verificationStatus === 'verified').length} +{' '}
                  {partners.filter((p) => p.verificationStatus === 'verified').length}
                </p>
                <p className="text-[11px] text-[#E8F3E9]/70 mt-1">Rohini, Pitampura, Dwarka</p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
                <p className="text-xs text-[#E8F3E9]/80">Runner Dispatch Queue</p>
                <p className="text-2xl sm:text-3xl font-extrabold tabular-nums mt-1">
                  {runnerTasks.filter((t) => t.step !== 'completed').length}
                </p>
                <p className="text-[11px] text-[#E8F3E9]/70 mt-1">Pickup & return tasks</p>
              </div>
            </div>
          </div>
        </section>

        {/* Five Access Cards */}
        <section id="applications" className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#17251E]">
                Five Connected Applications, One Platform
              </h2>
              <p className="text-sm text-[#69756E] mt-1">
                One-click demo login into any role. Changes made in one app reflect immediately in the other four.
              </p>
            </div>
            <span className="text-xs text-[#69756E] inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#087A48]" />
              Simulated Delhi NCR data · No external backend required
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {ROLE_CARDS.map((card) => {
              const Icon = card.Icon;
              return (
                <article
                  key={card.role}
                  className={`rounded-2xl bg-white border p-5 sm:p-6 flex flex-col justify-between transition-colors ${
                    card.featured
                      ? 'border-[#064C32] ring-1 ring-[#064C32]/15'
                      : 'border-[#E8ECE8] hover:border-[#064C32]/40'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                          card.featured
                            ? 'bg-[#064C32] text-white'
                            : 'bg-[#E8F3E9] text-[#064C32]'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </span>
                      <span className="text-xs font-medium text-[#69756E] text-right">
                        {card.audience}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-[#17251E] mt-4">{card.name}</h3>
                    <p className="text-sm text-[#69756E] mt-1.5 leading-relaxed">
                      {card.description}
                    </p>

                    <div className="mt-4 pt-3.5 border-t border-[#E8ECE8] space-y-1.5">
                      {card.highlights.map((item) => (
                        <p key={item} className="text-xs text-[#17251E] flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#087A48] shrink-0" />
                          <span>{item}</span>
                        </p>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-[#E8ECE8] space-y-3">
                    <p className="text-xs text-[#69756E]">
                      Sample account: <span className="font-semibold text-[#17251E]">{card.demoAccount}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveRole(card.role)}
                      className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
                        card.featured
                          ? 'bg-[#F47721] hover:bg-[#E06614] text-white'
                          : 'bg-[#064C32] hover:bg-[#087A48] text-white'
                      }`}
                    >
                      {card.ctaLabel}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Cross-Role Demonstration Scenarios */}
        <section id="scenarios" className="space-y-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#17251E]">
              Interactive Cross-Role Investor Scenarios
            </h2>
            <p className="text-sm text-[#69756E] mt-1">
              Test end-to-end orchestration across roles. Each live booking below updates across Customer, Pro, Runner, Partner, and Admin.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
            <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#69756E]">
                  <span className="font-bold text-[#064C32]">Scenario A · On-Site Model</span>
                  <span className="font-mono tabular-nums">{scenarioABooking?.reference ?? 'WKT-845102'}</span>
                </div>
                <h3 className="text-base font-bold text-[#17251E] mt-2">
                  On-Site Electrician Dispatch
                </h3>
                <p className="text-xs text-[#69756E] mt-1.5 leading-relaxed">
                  Ansh Raj books Electrician → Admin dispatches Rohit Sharma → Rohit accepts, arrives, starts & completes → Ansh rates 5★ → Admin ledger updates.
                </p>
                {scenarioABooking && (
                  <p className="mt-3 text-xs font-semibold text-[#087A48]">
                    Live Status: {formatStatusLabel(scenarioABooking.status)}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => launchScenario('A')}
                className="mt-4 w-full min-h-[44px] px-4 py-2 rounded-xl border border-[#064C32] text-[#064C32] hover:bg-[#E8F3E9] text-xs font-bold transition-colors"
              >
                Walk Through Scenario A
              </button>
            </div>

            <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#69756E]">
                  <span className="font-bold text-[#087A48]">Scenario B · Managed Service</span>
                  <span className="font-mono tabular-nums">{scenarioBBooking?.reference ?? 'WKT-845109'}</span>
                </div>
                <h3 className="text-base font-bold text-[#17251E] mt-2">
                  Laundry Pickup → Studio → Return
                </h3>
                <p className="text-xs text-[#69756E] mt-1.5 leading-relaxed">
                  Ansh books Laundry → Runner Rahul collects with photo proof → FreshFold Studio processes & triggers return → Rahul delivers back → Admin sees full chain.
                </p>
                {scenarioBBooking && (
                  <p className="mt-3 text-xs font-semibold text-[#087A48]">
                    Live Status: {formatStatusLabel(scenarioBBooking.status)}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => launchScenario('B')}
                className="mt-4 w-full min-h-[44px] px-4 py-2 rounded-xl border border-[#064C32] text-[#064C32] hover:bg-[#E8F3E9] text-xs font-bold transition-colors"
              >
                Walk Through Scenario B
              </button>
            </div>

            <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#69756E]">
                  <span className="font-bold text-[#F47721]">Scenario C · Managed Asset</span>
                  <span className="font-mono tabular-nums">{scenarioCBooking?.reference ?? 'WKT-845118'}</span>
                </div>
                <h3 className="text-base font-bold text-[#17251E] mt-2">
                  Business Partner Vehicle Care
                </h3>
                <p className="text-xs text-[#69756E] mt-1.5 leading-relaxed">
                  Sharma Auto Care receives Meera's detailing booking → Accepts & assigns Aman Verma → Aman completes care → Partner settlement & Admin financials update.
                </p>
                {scenarioCBooking && (
                  <p className="mt-3 text-xs font-semibold text-[#087A48]">
                    Live Status: {formatStatusLabel(scenarioCBooking.status)}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => launchScenario('C')}
                className="mt-4 w-full min-h-[44px] px-4 py-2 rounded-xl border border-[#064C32] text-[#064C32] hover:bg-[#E8F3E9] text-xs font-bold transition-colors"
              >
                Walk Through Scenario C
              </button>
            </div>
          </div>
        </section>

        {/* Three Operational Fulfilment Models */}
        <section id="models" className="rounded-3xl bg-[#FFF9EF] border border-[#E8ECE8] p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="text-xl font-bold text-[#17251E]">
              Three Unified Fulfilment Models
            </h2>
            <p className="text-sm text-[#69756E] mt-1">
              Every service category in WORKIT routes through the optimal operational backbone.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white rounded-2xl border border-[#E8ECE8] p-5">
              <p className="text-xs font-bold text-[#087A48]">01. Managed Services</p>
              <h3 className="text-base font-bold text-[#17251E] mt-1">Pickup → Studio → Return</h3>
              <p className="text-xs text-[#69756E] mt-2 leading-relaxed">
                Customer books → WORKIT Runner collects → Local partner studio performs service → Runner returns finished item. Built for Laundry, Alteration & Dry Clean.
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E8ECE8] p-5">
              <p className="text-xs font-bold text-[#064C32]">02. On-Site Services</p>
              <h3 className="text-base font-bold text-[#17251E] mt-1">Verified Pro at Doorstep</h3>
              <p className="text-xs text-[#69756E] mt-2 leading-relaxed">
                Customer books → Verified local pro assigned → Travels to customer location → Service completed with 30-day assurance. Built for Electrician, Plumber, AC & Cleaning.
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E8ECE8] p-5">
              <p className="text-xs font-bold text-[#F47721]">03. Managed Asset Care</p>
              <h3 className="text-base font-bold text-[#17251E] mt-1">Collect → Specialist Bay → QA</h3>
              <p className="text-xs text-[#69756E] mt-2 leading-relaxed">
                Customer requests asset care → Digital inspection & pickup → Specialist garage or repair lab services asset → Quality check → Returned home. Built for Vehicles & Electronics.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E8ECE8] bg-white py-6 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#69756E]">
          <span>WORKIT — Your To-Do, Done. Backed by RAYS.</span>
          <span>Delhi NCR Interactive Showcase Prototype · Fictional demonstration data</span>
        </div>
      </footer>
    </div>
  );
};
