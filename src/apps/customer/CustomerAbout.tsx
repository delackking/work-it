import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Bike,
  Building2,
  CheckCircle2,
  Clock,
  Layers,
  MapPin,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { DELHI_NCR_AREAS } from '../../data/seedData';
import type { AppRole } from '../../types/workit';

interface CustomerAboutProps {
  onBack: () => void;
  onBookService: () => void;
  onOpenPortalLogin: (portal?: AppRole) => void;
}

const FULFILMENT_MODELS = [
  {
    title: 'On-Site Professionals',
    tag: 'Doorstep Dispatch',
    description:
      'Electricians, plumbers, AC technicians, and home cleaning leads arrive directly at your address within transparent time slots.',
    Icon: Wrench,
  },
  {
    title: 'Managed Pickup & Return',
    tag: 'WORKIT Runners',
    description:
      'Dedicated runners pick up laundry, alterations, and electronics for repair with item tagging, photo proof, and tracked return delivery.',
    Icon: Bike,
  },
  {
    title: 'Local Partner Studios',
    tag: 'Verified Workshops',
    description:
      'Trusted Delhi NCR garages, dry-cleaning studios, and repair hubs operate on the WORKIT Partner Portal with clear SLAs and quality checks.',
    Icon: Building2,
  },
];

const CORE_PILLARS = [
  {
    title: 'KYC & Trade Verified',
    detail: 'Every professional and runner completes Aadhaar KYC, background verification, and skill checks before going live.',
    Icon: BadgeCheck,
  },
  {
    title: 'Upfront ₹ Pricing',
    detail: 'Transparent rate cards with zero surprise visit charges and instant ₹100 savings when you bundle 2+ services.',
    Icon: CheckCircle2,
  },
  {
    title: '30-Min Rapid Dispatch',
    detail: 'Hyperlocal routing across Delhi NCR neighbourhoods matches nearby pros and runners for faster arrival.',
    Icon: Clock,
  },
  {
    title: '30-Day Service Cover',
    detail: 'Every eligible repair and cleaning booking is backed by WORKIT workmanship assurance and dedicated support.',
    Icon: ShieldCheck,
  },
];

export const CustomerAbout: React.FC<CustomerAboutProps> = ({
  onBack,
  onBookService,
  onOpenPortalLogin,
}) => {
  return (
    <div className="space-y-6 pb-6 max-w-4xl mx-auto">
      {/* Back navigation */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#064C32] hover:text-[#087A48] min-h-[40px] px-2 -ml-2 rounded-xl transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>
        <span className="text-[11px] font-semibold text-[#69756E]">Backed by RAYS</span>
      </div>

      {/* Typographic Editorial Hero (Zero Photos) */}
      <section className="rounded-3xl bg-[#064C32] text-white p-6 sm:p-8 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-[#087A48]/50 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute right-8 -bottom-14 w-36 h-36 rounded-full bg-[#F47721]/25 pointer-events-none"
        />

        <div className="relative z-10 max-w-2xl space-y-3.5">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#FFF9EF]/90">
            <Sparkles className="w-3.5 h-3.5 text-[#F47721]" />
            <span>About WORKIT · Delhi NCR</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
            Your To&#8209;Do, Done.
          </h1>
          <p className="text-sm sm:text-base text-[#E8F3E9] leading-relaxed">
            From Daily Tasks to a Smoother Life. WORKIT is an all-in-one local services ecosystem
            built for Indian households — unifying errands, laundry, home repairs, vehicle care,
            electronics repair, and deep cleaning in one dependable platform.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onBookService}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F47721] hover:bg-[#e06614] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors"
            >
              Explore Services
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenPortalLogin()}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors"
            >
              <Layers className="w-4 h-4" />
              Partner &amp; Staff Portals
            </button>
          </div>
        </div>
      </section>

      {/* Mission & Problem We Solve */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#F47721]">
            Why We Built WORKIT
          </p>
          <h2 className="text-base font-extrabold text-[#17251E]">
            Ending fragmented everyday chores
          </h2>
          <p className="text-xs sm:text-sm text-[#69756E] leading-relaxed">
            Managing everyday tasks across Delhi NCR usually means juggling unverified phone
            numbers, inconsistent pricing, missed appointments, and zero accountability. WORKIT
            replaces that friction with one verified checkout, live status tracking, and unified
            customer support.
          </p>
        </div>

        <div className="rounded-2xl bg-[#FFF9EF] border border-[#F47721]/25 p-5 space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#064C32]">
            Backed by RAYS
          </p>
          <h2 className="text-base font-extrabold text-[#17251E]">
            Built for customers &amp; local businesses alike
          </h2>
          <p className="text-xs sm:text-sm text-[#69756E] leading-relaxed">
            Rather than replacing neighbourhood talent, WORKIT empowers skilled professionals,
            delivery runners, and established local studios with structured demand, digital tools,
            and timely payouts — raising service quality across every pin code.
          </p>
        </div>
      </section>

      {/* Three Fulfilment Models */}
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-extrabold text-[#17251E]">How WORKIT Delivers</h2>
          <p className="text-xs text-[#69756E] mt-0.5">
            Three purpose-built fulfilment models working seamlessly behind one basket
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {FULFILMENT_MODELS.map(({ title, tag, description, Icon }) => (
            <div
              key={title}
              className="rounded-2xl bg-white border border-[#E8ECE8] p-4 sm:p-5 space-y-2.5"
            >
              <div className="w-10 h-10 rounded-xl bg-[#E8F3E9] text-[#064C32] flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-[#087A48]">{tag}</p>
                <h3 className="text-sm font-extrabold text-[#17251E] mt-0.5">{title}</h3>
              </div>
              <p className="text-xs text-[#69756E] leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Trust Pillars */}
      <section className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-4">
        <h2 className="text-base font-extrabold text-[#17251E]">The WORKIT Standard</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {CORE_PILLARS.map(({ title, detail, Icon }) => (
            <div key={title} className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#F3F6F4] text-[#064C32] flex items-center justify-center shrink-0 mt-0.5">
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs sm:text-sm font-bold text-[#17251E]">{title}</h3>
                <p className="text-xs text-[#69756E] mt-0.5 leading-relaxed">{detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Service Coverage & Contact */}
      <section className="rounded-2xl bg-white border border-[#E8ECE8] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2 min-w-0">
          <h2 className="text-sm font-extrabold text-[#17251E] inline-flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#F47721]" />
            Active Delhi NCR Service Zones
          </h2>
          <p className="text-xs text-[#69756E] leading-relaxed">
            {DELHI_NCR_AREAS.join(' · ')}
          </p>
        </div>
        <div className="shrink-0 rounded-xl bg-[#F6F8F6] border border-[#E8ECE8] px-4 py-3 space-y-1">
          <p className="text-xs font-bold text-[#17251E] inline-flex items-center gap-1.5">
            <PhoneCall className="w-3.5 h-3.5 text-[#087A48]" />
            Delhi NCR Desk
          </p>
          <p className="text-xs text-[#69756E] tabular-nums">+91 11 4089 2400</p>
          <p className="text-[11px] text-[#087A48] font-medium">care@workit.in</p>
        </div>
      </section>
    </div>
  );
};
