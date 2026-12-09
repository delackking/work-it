import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileCheck,
  IndianRupee,
  Layers,
  MapPin,
  Navigation,
  Phone,
  Power,
  ShieldCheck,
  Star,
  User,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { WorkitLogo } from '../../components/common/WorkitLogo';
import { DelhiTrackingMap } from '../../components/maps/DelhiTrackingMap';
import { useWorkit } from '../../context/WorkitContext';
import type { Booking } from '../../types/workit';
import {
  calculateCommissionSplit,
  formatINR,
  formatStatusLabel,
} from '../../utils/pricing';

type ProTab = 'dashboard' | 'requests' | 'jobs' | 'earnings' | 'profile';

interface ProAppProps {
  onOpenRoleSwitcher: () => void;
}

const PRO_WEEKLY_EARNINGS = [
  { day: 'Mon', payout: 1180 },
  { day: 'Tue', payout: 1420 },
  { day: 'Wed', payout: 1290 },
  { day: 'Thu', payout: 1540 },
  { day: 'Fri', payout: 1380 },
  { day: 'Sat', payout: 1790 },
  { day: 'Sun', payout: 1240 },
];

export const ProApp: React.FC<ProAppProps> = ({ onOpenRoleSwitcher }) => {
  const {
    activePro,
    professionals,
    setActiveProId,
    bookings,
    reviews,
    payments,
    settings,
    toggleProAvailability,
    acceptProJob,
    declineProJob,
    advanceProJobStatus,
    updateProProfile,
    showToast,
  } = useWorkit();

  const [activeTab, setActiveTab] = useState<ProTab>('dashboard');
  const [jobSubTab, setJobSubTab] = useState<'active' | 'upcoming' | 'completed' | 'cancelled'>('active');
  const [selectedJob, setSelectedJob] = useState<Booking | null>(null);
  const [showOnboardingModal, setShowOnboardingModal] = useState(false);

  // Incoming job requests: assigned to this pro with pending acceptance, OR unassigned on-site jobs matching category
  const incomingRequests = useMemo(
    () =>
      bookings.filter(
        (b) =>
          b.status !== 'completed' &&
          b.status !== 'cancelled' &&
          ((b.assignedProId === activePro.id && b.proAcceptance !== 'accepted') ||
            (!b.assignedProId &&
              b.fulfilmentModel === 'on-site' &&
              b.items.some((i) => activePro.categoryIds.includes(i.categoryId))))
      ),
    [bookings, activePro]
  );

  const myAcceptedBookings = useMemo(
    () =>
      bookings.filter(
        (b) => b.assignedProId === activePro.id && b.proAcceptance === 'accepted'
      ),
    [bookings, activePro.id]
  );

  const activeJobs = useMemo(
    () =>
      myAcceptedBookings.filter(
        (b) => b.status === 'on_the_way' || b.status === 'arrived' || b.status === 'in_progress' || b.status === 'in_service'
      ),
    [myAcceptedBookings]
  );

  const upcomingJobs = useMemo(
    () =>
      myAcceptedBookings.filter(
        (b) => b.status === 'assigned' || b.status === 'confirmed'
      ),
    [myAcceptedBookings]
  );

  const completedJobs = useMemo(
    () => myAcceptedBookings.filter((b) => b.status === 'completed'),
    [myAcceptedBookings]
  );

  const cancelledJobs = useMemo(
    () => bookings.filter((b) => b.assignedProId === activePro.id && b.status === 'cancelled'),
    [bookings, activePro.id]
  );

  const myReviews = useMemo(
    () => reviews.filter((r) => r.proId === activePro.id),
    [reviews, activePro.id]
  );

  const myPayouts = useMemo(
    () => payments.filter((p) => p.partyName === activePro.name),
    [payments, activePro.name]
  );

  const navItems: {
    id: ProTab;
    label: string;
    Icon: React.FC<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'dashboard', label: 'Home', Icon: Briefcase },
    { id: 'requests', label: 'Requests', Icon: ClipboardList, badge: incomingRequests.length },
    { id: 'jobs', label: 'My Jobs', Icon: CheckCircle2, badge: activeJobs.length },
    { id: 'earnings', label: 'Earnings', Icon: IndianRupee },
    { id: 'profile', label: 'Profile', Icon: User },
  ];

  const getNextAction = (booking: Booking) => {
    if (booking.status === 'on_the_way' || booking.status === 'assigned') {
      return { label: 'Mark Arrived at Location', next: 'arrived' as const };
    }
    if (booking.status === 'arrived') {
      return { label: 'Start On-Site Service', next: 'in_progress' as const };
    }
    if (booking.status === 'in_progress' || booking.status === 'in_service') {
      return { label: 'Mark Service Completed', next: 'completed' as const };
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-[#F6F8F6] flex flex-col">
      {/* Compact Sticky Header */}
      <header className="sticky top-0 z-30 bg-[#064C32] text-white">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 h-14 flex items-center justify-between gap-3">
          <WorkitLogo size="sm" inverted suffix="PRO" />

          <nav className="hidden md:flex items-center gap-1" aria-label="Pro navigation">
            {navItems.map(({ id, label, badge }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  activeTab === id
                    ? 'bg-white text-[#064C32]'
                    : 'text-[#E8F3E9] hover:bg-white/10'
                }`}
              >
                <span>{label}</span>
                {badge !== undefined && badge > 0 && (
                  <span className="px-1.5 py-0.5 rounded-md bg-[#F47721] text-white text-[10px] tabular-nums">
                    {badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <select
              aria-label="Switch demo professional account"
              value={activePro.id}
              onChange={(e) => setActiveProId(e.target.value)}
              className="hidden sm:block min-h-[36px] rounded-xl bg-white/15 border border-white/20 text-white text-xs font-semibold px-2.5 outline-none"
            >
              {professionals
                .filter((p) => p.verificationStatus === 'verified')
                .map((p) => (
                  <option key={p.id} value={p.id} className="text-[#17251E]">
                    {p.name}
                  </option>
                ))}
            </select>
            <button
              type="button"
              onClick={onOpenRoleSwitcher}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#F47721] hover:bg-[#E06614] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Layers className="w-3.5 h-3.5" />
              Switch Login
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-3.5 sm:px-6 pt-4 pb-20 md:pb-10 space-y-5">
        {/* DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <>
            {/* Welcome + Prominent Availability Toggle */}
            <section className="rounded-2xl bg-white border border-[#E8ECE8] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#064C32] text-white font-extrabold text-base flex items-center justify-center shrink-0">
                  {activePro.avatarInitials}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h1 className="text-base sm:text-lg font-extrabold text-[#17251E]">
                      Namaste, {activePro.name}
                    </h1>
                    <ShieldCheck className="w-4 h-4 text-[#087A48]" />
                  </div>
                  <p className="text-xs text-[#69756E]">
                    {activePro.primarySkill} · {activePro.area} · {activePro.rating}★
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  toggleProAvailability();
                  showToast(
                    activePro.isOnline ? 'Status set to Offline' : 'You are now Online for Delhi NCR jobs',
                    'info'
                  );
                }}
                className={`min-h-[46px] px-4 py-2.5 rounded-xl font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors ${
                  activePro.isOnline
                    ? 'bg-[#E8F3E9] text-[#064C32] border border-[#087A48]/30'
                    : 'bg-[#F3F4F3] text-[#69756E] border border-[#DCE3DD]'
                }`}
              >
                <Power className="w-4 h-4" />
                {activePro.isOnline ? 'Online · Accepting Jobs' : 'Offline · Tap to Go Online'}
              </button>
            </section>

            {/* KPI Grid */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                <p className="text-xs text-[#69756E]">Today's Earnings</p>
                <p className="text-xl sm:text-2xl font-extrabold text-[#064C32] tabular-nums mt-1">
                  {formatINR(activePro.todayEarnings)}
                </p>
                <p className="text-[11px] text-[#087A48] mt-1">Net after {settings.defaultCommissionRate}% fee</p>
              </div>
              <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                <p className="text-xs text-[#69756E]">Weekly / Monthly</p>
                <p className="text-xl sm:text-2xl font-extrabold text-[#17251E] tabular-nums mt-1">
                  {formatINR(activePro.weeklyEarnings)}
                </p>
                <p className="text-[11px] text-[#69756E] tabular-nums mt-1">
                  Month: {formatINR(activePro.monthlyEarnings)}
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                <p className="text-xs text-[#69756E]">Jobs Completed</p>
                <p className="text-xl sm:text-2xl font-extrabold text-[#17251E] tabular-nums mt-1">
                  {activePro.jobsCompleted}
                </p>
                <p className="text-[11px] text-[#69756E] mt-1">
                  {activeJobs.length} active · {incomingRequests.length} incoming
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                <p className="text-xs text-[#69756E]">Performance Rating</p>
                <p className="text-xl sm:text-2xl font-extrabold text-[#F47721] tabular-nums mt-1 inline-flex items-center gap-1">
                  {activePro.rating}
                  <Star className="w-5 h-5 fill-[#F47721]" />
                </p>
                <p className="text-[11px] text-[#69756E] mt-1">
                  {activePro.reviewCount} verified reviews
                </p>
              </div>
            </section>

            {/* Quick Priority Queue: Incoming Requests */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#17251E]">
                  New Job Requests ({incomingRequests.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('requests')}
                  className="text-xs font-bold text-[#087A48]"
                >
                  View all
                </button>
              </div>

              {incomingRequests.length === 0 ? (
                <div className="rounded-2xl bg-white border border-[#E8ECE8] p-6 text-center text-xs text-[#69756E]">
                  No pending requests right now. Book an electrician in Customer App or dispatch from Admin to test live sync!
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {incomingRequests.map((bk) => {
                    const payout = calculateCommissionSplit(
                      bk.subtotal,
                      settings.defaultCommissionRate
                    ).netPayout;
                    return (
                      <article
                        key={bk.id}
                        className="rounded-2xl bg-white border border-[#F47721]/40 p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xs font-mono font-bold text-[#F47721]">
                              {bk.reference} · {bk.scheduledSlot}
                            </p>
                            <h3 className="text-sm font-bold text-[#17251E] mt-0.5">
                              {bk.items.map((i) => i.name).join(' + ')}
                            </h3>
                            <p className="text-xs text-[#69756E] mt-0.5">
                              {bk.customerName} · {bk.area} ({bk.distanceKm ?? 2.3} km)
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-xs text-[#69756E]">Est. Payout</p>
                            <p className="text-base font-extrabold text-[#064C32] tabular-nums">
                              {formatINR(payout)}
                            </p>
                          </div>
                        </div>
                        <p className="text-xs text-[#69756E] bg-[#F6F8F6] rounded-xl p-2.5">
                          Note: {bk.instructions}
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => declineProJob(bk.id)}
                            className="min-h-[44px] rounded-xl border border-[#DCE3DD] text-[#69756E] hover:text-red-600 text-xs font-bold"
                          >
                            Decline
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              acceptProJob(bk.id);
                              setActiveTab('jobs');
                            }}
                            className="min-h-[44px] rounded-xl bg-[#064C32] hover:bg-[#087A48] text-white text-xs font-bold"
                          >
                            Accept Job
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Active Jobs Snapshot */}
            {activeJobs.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-base font-bold text-[#17251E]">
                  Active Jobs In Progress ({activeJobs.length})
                </h2>
                <div className="space-y-3">
                  {activeJobs.map((bk) => {
                    const nextAct = getNextAction(bk);
                    return (
                      <div
                        key={bk.id}
                        className="rounded-2xl bg-white border border-[#087A48]/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-xs font-bold text-[#087A48]">
                            {formatStatusLabel(bk.status)} · {bk.reference}
                          </p>
                          <p className="text-sm font-bold text-[#17251E]">
                            {bk.items[0]?.name} for {bk.customerName}
                          </p>
                          <p className="text-xs text-[#69756E]">{bk.address}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedJob(bk);
                              setActiveTab('jobs');
                            }}
                            className="min-h-[42px] px-3 rounded-xl border border-[#E8ECE8] text-xs font-bold text-[#17251E]"
                          >
                            Details
                          </button>
                          {nextAct && (
                            <button
                              type="button"
                              onClick={() => advanceProJobStatus(bk.id, nextAct.next)}
                              className="min-h-[42px] px-4 rounded-xl bg-[#F47721] hover:bg-[#E06614] text-white text-xs font-bold"
                            >
                              {nextAct.label}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}

        {/* REQUESTS TAB */}
        {activeTab === 'requests' && (
          <section className="space-y-4">
            <h1 className="text-lg font-extrabold text-[#17251E]">
              Incoming Service Requests ({incomingRequests.length})
            </h1>
            {incomingRequests.length === 0 ? (
              <div className="rounded-2xl bg-white border border-[#E8ECE8] p-8 text-center space-y-2">
                <p className="text-sm font-bold text-[#17251E]">All caught up!</p>
                <p className="text-xs text-[#69756E]">
                  Switch to Customer App to place a new on-site booking, or assign one in Admin Dispatch.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {incomingRequests.map((bk) => {
                  const split = calculateCommissionSplit(
                    bk.subtotal,
                    settings.defaultCommissionRate
                  );
                  return (
                    <article
                      key={bk.id}
                      className="rounded-2xl bg-white border border-[#E8ECE8] p-4 sm:p-5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-mono font-bold text-[#087A48]">
                            {bk.reference} · {bk.scheduledDate} · {bk.scheduledSlot}
                          </p>
                          <h2 className="text-base font-bold text-[#17251E] mt-0.5">
                            {bk.items.map((i) => i.name).join(' + ')}
                          </h2>
                          <p className="text-xs text-[#69756E] mt-1 flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#F47721]" />
                            {bk.address} ({bk.distanceKm ?? 2.3} km away)
                          </p>
                        </div>
                        <div className="text-right tabular-nums shrink-0">
                          <p className="text-xs text-[#69756E]">Expected Earnings</p>
                          <p className="text-lg font-extrabold text-[#064C32]">
                            {formatINR(split.netPayout)}
                          </p>
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#F6F8F6] p-3 text-xs space-y-1">
                        <p className="font-bold text-[#17251E]">Customer: {bk.customerName}</p>
                        <p className="text-[#69756E]">Instructions: {bk.instructions}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            acceptProJob(bk.id);
                            setActiveTab('jobs');
                          }}
                          className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#064C32] hover:bg-[#087A48] text-white text-xs font-bold"
                        >
                          Accept Request
                        </button>
                        <button
                          type="button"
                          onClick={() => declineProJob(bk.id)}
                          className="min-h-[44px] px-4 rounded-xl border border-[#DCE3DD] text-[#69756E] hover:text-red-600 text-xs font-bold"
                        >
                          Decline
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedJob(bk)}
                          className="min-h-[44px] px-4 rounded-xl border border-[#E8ECE8] text-[#17251E] text-xs font-bold"
                        >
                          View Details
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* JOBS MANAGEMENT TAB */}
        {activeTab === 'jobs' && (
          <section className="space-y-4">
            <h1 className="text-lg font-extrabold text-[#17251E]">Job Management</h1>
            <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#EAF0EB]">
              {(['active', 'upcoming', 'completed', 'cancelled'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setJobSubTab(t)}
                  className={`min-h-[40px] rounded-lg text-xs font-bold capitalize transition-colors ${
                    jobSubTab === t ? 'bg-white text-[#064C32] shadow-xs' : 'text-[#69756E]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {(() => {
              const list =
                jobSubTab === 'active'
                  ? activeJobs
                  : jobSubTab === 'upcoming'
                    ? upcomingJobs
                    : jobSubTab === 'completed'
                      ? completedJobs
                      : cancelledJobs;

              if (list.length === 0) {
                return (
                  <div className="rounded-2xl bg-white border border-[#E8ECE8] p-8 text-center text-xs text-[#69756E]">
                    No {jobSubTab} jobs for {activePro.name}.
                  </div>
                );
              }

              return (
                <div className="space-y-4">
                  {list.map((bk) => {
                    const nextAct = getNextAction(bk);
                    const progress =
                      bk.status === 'on_the_way'
                        ? 0.45
                        : bk.status === 'arrived'
                          ? 0.88
                          : bk.status === 'in_progress'
                            ? 0.95
                            : 1;
                    return (
                      <article
                        key={bk.id}
                        className="rounded-2xl bg-white border border-[#E8ECE8] p-4 sm:p-5 space-y-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-bold text-[#087A48]">
                              {formatStatusLabel(bk.status)} · {bk.reference}
                            </p>
                            <h2 className="text-base font-bold text-[#17251E] mt-0.5">
                              {bk.items.map((i) => i.name).join(' + ')}
                            </h2>
                            <p className="text-xs text-[#69756E] mt-0.5">
                              {bk.customerName} · {bk.address}
                            </p>
                          </div>
                          <span className="text-sm font-extrabold text-[#064C32] tabular-nums shrink-0">
                            {formatINR(
                              calculateCommissionSplit(bk.subtotal, settings.defaultCommissionRate)
                                .netPayout
                            )}
                          </span>
                        </div>

                        {jobSubTab === 'active' && (
                          <DelhiTrackingMap
                            compact
                            area={bk.area}
                            originLabel={activePro.area}
                            destinationLabel={bk.customerName}
                            actorName={`${activePro.name} (You)`}
                            progressRatio={progress}
                            etaMinutes={bk.status === 'on_the_way' ? 12 : 0}
                            distanceKm={bk.distanceKm ?? 2.1}
                          />
                        )}

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              showToast(`Simulated masked call to ${bk.customerName}`, 'info')
                            }
                            className="min-h-[42px] px-3.5 rounded-xl bg-[#E8F3E9] text-[#064C32] text-xs font-bold inline-flex items-center gap-1.5"
                          >
                            <Phone className="w-4 h-4" />
                            Call Customer
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              showToast(`Simulated turn-by-turn route opened for ${bk.area}`, 'info')
                            }
                            className="min-h-[42px] px-3.5 rounded-xl border border-[#E8ECE8] text-[#17251E] text-xs font-bold inline-flex items-center gap-1.5"
                          >
                            <Navigation className="w-4 h-4" />
                            Navigate
                          </button>
                          {nextAct && (
                            <button
                              type="button"
                              onClick={() => advanceProJobStatus(bk.id, nextAct.next)}
                              className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#F47721] hover:bg-[#E06614] text-white text-xs font-bold"
                            >
                              {nextAct.label}
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              );
            })()}
          </section>
        )}

        {/* EARNINGS TAB */}
        {activeTab === 'earnings' && (
          <section className="space-y-5">
            <h1 className="text-lg font-extrabold text-[#17251E]">Earnings & Payouts</h1>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                <p className="text-xs text-[#69756E]">Today's Net</p>
                <p className="text-xl font-extrabold text-[#064C32] tabular-nums mt-1">
                  {formatINR(activePro.todayEarnings)}
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                <p className="text-xs text-[#69756E]">Weekly Net</p>
                <p className="text-xl font-extrabold text-[#17251E] tabular-nums mt-1">
                  {formatINR(activePro.weeklyEarnings)}
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                <p className="text-xs text-[#69756E]">Pending Settlement</p>
                <p className="text-xl font-extrabold text-[#F47721] tabular-nums mt-1">
                  {formatINR(activePro.pendingPayout)}
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                <p className="text-xs text-[#69756E]">Platform Fee Rate</p>
                <p className="text-xl font-extrabold text-[#17251E] tabular-nums mt-1">
                  {settings.defaultCommissionRate}%
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#17251E]">Weekly Payout Trend (₹)</h2>
                <span className="text-xs text-[#69756E]">Bank: {activePro.bankAccount}</span>
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={PRO_WEEKLY_EARNINGS}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8ECE8" vertical={false} />
                    <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#69756E' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#69756E' }} />
                    <Tooltip
                      formatter={(val) => [formatINR(Number(val ?? 0)), 'Net Payout']}
                      contentStyle={{ borderRadius: 12, border: '1px solid #E8ECE8', fontSize: 12 }}
                    />
                    <Bar dataKey="payout" fill="#064C32" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#17251E]">Recent Settlements & Transactions</h2>
              <div className="divide-y divide-[#F0F3F0]">
                {myPayouts.length === 0 ? (
                  <p className="text-xs text-[#69756E] py-3">
                    Complete a job in the My Jobs tab to see live payouts appear here.
                  </p>
                ) : (
                  myPayouts.map((pay) => (
                    <div key={pay.id} className="py-3 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <p className="font-bold text-[#17251E] font-mono">{pay.bookingRef}</p>
                        <p className="text-[#69756E]">
                          {pay.date} · Fee {formatINR(pay.commissionAmount)}
                        </p>
                      </div>
                      <div className="text-right tabular-nums">
                        <p className="font-extrabold text-[#064C32]">{formatINR(pay.netAmount)}</p>
                        <p className="text-[11px] capitalize text-[#69756E]">{pay.status}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        )}

        {/* PROFILE TAB */}
        {activeTab === 'profile' && (
          <section className="space-y-4 max-w-2xl">
            <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-lg font-extrabold text-[#17251E]">{activePro.name}</h1>
                  <p className="text-xs text-[#69756E]">
                    {activePro.primarySkill} · {activePro.experienceYears} yrs experience
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowOnboardingModal(true)}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#E8F3E9] text-[#064C32] text-xs font-bold"
                >
                  Pro Registration Demo
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-2">
                {activePro.skills.map((sk) => (
                  <span
                    key={sk}
                    className="px-2.5 py-1 rounded-lg bg-[#F6F8F6] text-xs font-semibold text-[#17251E]"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#17251E] inline-flex items-center gap-1.5">
                <FileCheck className="w-4 h-4 text-[#087A48]" />
                KYC Documents & Bank Settlement
              </h2>
              <div className="space-y-2 text-xs">
                {activePro.documents.map((doc) => (
                  <div
                    key={doc.name}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#F6F8F6]"
                  >
                    <span className="font-semibold text-[#17251E]">{doc.name}</span>
                    <span className="font-bold text-[#087A48] capitalize">{doc.status}</span>
                  </div>
                ))}
                <div className="p-3 rounded-xl bg-[#FFF9EF] border border-[#E8ECE8]">
                  <p className="font-bold text-[#17251E]">Settlement Bank Account</p>
                  <p className="text-[#69756E] mt-0.5 font-mono">
                    {activePro.bankAccount} · IFSC {activePro.ifsc}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#17251E]">Customer Reviews ({myReviews.length})</h2>
              {myReviews.length === 0 ? (
                <p className="text-xs text-[#69756E]">Verified reviews from completed jobs will display here.</p>
              ) : (
                <div className="space-y-2.5">
                  {myReviews.map((rev) => (
                    <div key={rev.id} className="p-3 rounded-xl bg-[#F6F8F6] text-xs space-y-1">
                      <div className="flex justify-between">
                        <span className="font-bold text-[#17251E]">{rev.customerName}</span>
                        <span className="text-[#F47721] font-bold">{rev.rating}.0 ★</span>
                      </div>
                      <p className="text-[#69756E]">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Mobile professional navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E8ECE8] pb-safe"
      >
        <div className="grid grid-cols-5 h-[58px]">
          {navItems.map(({ id, label, Icon, badge }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[48px] ${
                  active ? 'text-[#064C32]' : 'text-[#69756E]'
                }`}
              >
                <span className="relative">
                  <Icon className="w-5 h-5" />
                  {badge !== undefined && badge > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#F47721] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {badge}
                    </span>
                  )}
                </span>
                <span className={`text-[10px] leading-none ${active ? 'font-bold' : 'font-medium'}`}>
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Job Details Modal */}
      {selectedJob && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Job request details"
          onClick={() => setSelectedJob(null)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#17251E]">{selectedJob.reference}</h2>
              <button type="button" onClick={() => setSelectedJob(null)} aria-label="Close">
                <X className="w-5 h-5 text-[#69756E]" />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <p className="font-bold text-[#17251E]">
                {selectedJob.items.map((i) => i.name).join(' + ')}
              </p>
              <p className="text-[#69756E]">Customer: {selectedJob.customerName} ({selectedJob.customerPhone})</p>
              <p className="text-[#69756E]">Address: {selectedJob.address}</p>
              <p className="text-[#69756E]">Slot: {selectedJob.scheduledDate} · {selectedJob.scheduledSlot}</p>
              <p className="text-[#17251E] bg-[#F6F8F6] p-3 rounded-xl">
                Instructions: {selectedJob.instructions}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedJob(null)}
              className="w-full min-h-[44px] rounded-xl bg-[#064C32] text-white text-xs font-bold"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Pro Registration / KYC Simulation Modal */}
      {showOnboardingModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Professional onboarding simulation"
          onClick={() => setShowOnboardingModal(false)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-5 space-y-4 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#17251E]">WORKIT Pro KYC & Onboarding</h2>
              <button type="button" onClick={() => setShowOnboardingModal(false)} aria-label="Close">
                <X className="w-5 h-5 text-[#69756E]" />
              </button>
            </div>
            <p className="text-xs text-[#69756E]">
              Simulated professional onboarding: update your Delhi NCR hub or skills below.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                updateProProfile({
                  area: String(fd.get('area') || activePro.area),
                  experienceYears: Number(fd.get('exp') || activePro.experienceYears),
                });
                setShowOnboardingModal(false);
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="block font-semibold mb-1">Primary Delhi NCR Hub</label>
                <input
                  name="area"
                  defaultValue={activePro.area}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#DCE3DD]"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Years of Experience</label>
                <input
                  name="exp"
                  type="number"
                  defaultValue={activePro.experienceYears}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#DCE3DD]"
                />
              </div>
              <div className="rounded-xl bg-[#E8F3E9] p-3 text-[#064C32] flex items-center gap-2">
                <Clock className="w-4 h-4 shrink-0" />
                <span>Aadhaar KYC, Trade Certificate & Bank Mandate verified by WORKIT Admin.</span>
              </div>
              <button
                type="submit"
                className="w-full min-h-[46px] rounded-xl bg-[#064C32] text-white font-bold text-sm"
              >
                Save Pro Profile
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
