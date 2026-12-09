import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Building2,
  CalendarCheck,
  CheckCircle2,
  IndianRupee,
  Layers,
  LayoutDashboard,
  MapPin,
  Menu,
  Package,
  Radio,
  Search,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { WorkitLogo } from '../../components/common/WorkitLogo';
import { useWorkit } from '../../context/WorkitContext';
import { AREA_DEMAND_DATA, WEEKLY_TRENDS_DATA } from '../../data/seedData';
import { formatINR, formatStatusLabel } from '../../utils/pricing';

type AdminSection =
  | 'overview'
  | 'users'
  | 'verification'
  | 'bookings'
  | 'partners'
  | 'services'
  | 'dispatch'
  | 'payments'
  | 'analytics'
  | 'settings';

interface AdminAppProps {
  onOpenRoleSwitcher: () => void;
}

const PIE_COLORS = ['#064C32', '#087A48', '#F47721', '#3E7A5E', '#D9822B', '#69756E'];

export const AdminApp: React.FC<AdminAppProps> = ({ onOpenRoleSwitcher }) => {
  const {
    customers,
    professionals,
    runners,
    partners,
    bookings,
    categories,
    services,
    payments,
    runnerTasks,
    settings,
    adminAssignPro,
    adminAssignRunner,
    cancelBooking,
    adminVerifyPro,
    adminVerifyPartner,
    adminToggleUserStatus,
    adminUpdateCategoryCommission,
    adminUpdateSettings,
    adminSettlePayment,
  } = useWorkit();

  const [section, setSection] = useState<AdminSection>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [userTab, setUserTab] = useState<'customers' | 'pros' | 'runners'>('customers');
  const [bookingFilter, setBookingFilter] = useState<'all' | 'active' | 'completed' | 'cancelled'>('all');

  const completedCount = bookings.filter((b) => b.status === 'completed').length;
  const cancelledCount = bookings.filter((b) => b.status === 'cancelled').length;
  const pendingCount = bookings.length - completedCount - cancelledCount;
  const cancellationRate = bookings.length
    ? ((cancelledCount / bookings.length) * 100).toFixed(1)
    : '0.0';

  const grossDemoRevenue =
    593400 +
    bookings
      .filter((b) => b.status !== 'cancelled')
      .reduce((acc, b) => acc + b.total, 0);

  const pendingVerifications =
    professionals.filter((p) => p.verificationStatus === 'pending').length +
    partners.filter((pt) => pt.verificationStatus === 'pending').length;

  const categoryChartData = useMemo(
    () =>
      categories.slice(0, 6).map((cat) => ({
        name: cat.shortName,
        value:
          services.filter((s) => s.categoryId === cat.id).length * 24 +
          bookings.filter((b) => b.items.some((i) => i.categoryId === cat.id)).length * 18,
      })),
    [categories, services, bookings]
  );

  const filteredBookings = useMemo(() => {
    if (bookingFilter === 'active') {
      return bookings.filter((b) => b.status !== 'completed' && b.status !== 'cancelled');
    }
    if (bookingFilter === 'completed') return bookings.filter((b) => b.status === 'completed');
    if (bookingFilter === 'cancelled') return bookings.filter((b) => b.status === 'cancelled');
    return bookings;
  }, [bookings, bookingFilter]);

  const navItems: {
    id: AdminSection;
    label: string;
    Icon: React.FC<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
    { id: 'dispatch', label: 'Dispatch & Capacity', Icon: Radio, badge: pendingCount },
    { id: 'bookings', label: 'Bookings', Icon: CalendarCheck },
    { id: 'verification', label: 'KYC Verification', Icon: ShieldCheck, badge: pendingVerifications },
    { id: 'users', label: 'Users & Pros', Icon: Users },
    { id: 'partners', label: 'Partners', Icon: Building2 },
    { id: 'services', label: 'Services & Fees', Icon: Package },
    { id: 'payments', label: 'Payments & Ledger', Icon: IndianRupee },
    { id: 'analytics', label: 'Analytics', Icon: BarChart3 },
    { id: 'settings', label: 'Platform Settings', Icon: Settings },
  ];

  const renderSidebar = () => (
    <div className="flex flex-col h-full bg-[#0E1E17] text-[#E8F3E9]">
      <div className="p-5 border-b border-white/10">
        <WorkitLogo size="sm" inverted suffix="ADMIN" />
        <p className="text-[11px] text-[#9EB5A8] mt-2">Delhi NCR Command Centre</p>
      </div>
      <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Admin navigation">
        {navItems.map(({ id, label, Icon, badge }) => {
          const active = section === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                setSection(id);
                setMobileNavOpen(false);
              }}
              className={`w-full min-h-[42px] px-3 py-2 rounded-xl flex items-center justify-between text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#087A48] text-white'
                  : 'text-[#C8D8CE] hover:bg-white/8 hover:text-white'
              }`}
            >
              <span className="inline-flex items-center gap-2.5 truncate">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{label}</span>
              </span>
              {badge !== undefined && badge > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-[#F47721] text-white text-[10px] font-bold tabular-nums shrink-0">
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
      <div className="p-4 border-t border-white/10 text-[11px] text-[#9EB5A8]">
        WORKIT Ops · Backed by RAYS
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F8F6] flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen">
        {renderSidebar()}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Admin dashboard menu"
          onClick={() => setMobileNavOpen(false)}
        >
          <div className="w-68 max-w-[85vw] h-full" onClick={(e) => e.stopPropagation()}>
            {renderSidebar()}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E8ECE8] h-14 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden min-h-[40px] min-w-[40px] -ml-1.5 flex items-center justify-center rounded-xl hover:bg-[#F3F6F4]"
            >
              <Menu className="w-5 h-5 text-[#17251E]" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-[#69756E] truncate">
                WORKIT Command /{' '}
                <strong className="text-[#17251E] capitalize">{section}</strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenRoleSwitcher}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#064C32] hover:bg-[#087A48] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Layers className="w-3.5 h-3.5" />
            Switch Login
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6">
          {/* 1. OVERVIEW */}
          {section === 'overview' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                  <p className="text-xs text-[#69756E]">Total Platform GMV</p>
                  <p className="text-xl sm:text-2xl font-extrabold text-[#064C32] tabular-nums mt-1">
                    {formatINR(grossDemoRevenue)}
                  </p>
                  <p className="text-[11px] text-[#087A48] mt-1">+24% WoW · Delhi NCR</p>
                </div>
                <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                  <p className="text-xs text-[#69756E]">Live / Total Bookings</p>
                  <p className="text-xl sm:text-2xl font-extrabold text-[#17251E] tabular-nums mt-1">
                    {pendingCount} / {bookings.length + 1208}
                  </p>
                  <p className="text-[11px] text-[#69756E] mt-1">
                    Completed: {completedCount + 1140} · Cancel: {cancellationRate}%
                  </p>
                </div>
                <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                  <p className="text-xs text-[#69756E]">Active Supply Network</p>
                  <p className="text-xl sm:text-2xl font-extrabold text-[#17251E] tabular-nums mt-1">
                    {professionals.length} Pros · {partners.length} Partners
                  </p>
                  <p className="text-[11px] text-[#69756E] mt-1">
                    {runners.filter((r) => r.isOnline).length} runners online now
                  </p>
                </div>
                <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                  <p className="text-xs text-[#69756E]">Registered Customers</p>
                  <p className="text-xl sm:text-2xl font-extrabold text-[#F47721] tabular-nums mt-1">
                    {(3420 + customers.length).toLocaleString('en-IN')}
                  </p>
                  <p className="text-[11px] text-[#69756E] mt-1">
                    {pendingVerifications} KYC reviews awaiting action
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-8 rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3">
                  <h2 className="text-sm font-bold text-[#17251E]">
                    Weekly Revenue & Booking Momentum (Delhi NCR)
                  </h2>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={WEEKLY_TRENDS_DATA}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E8ECE8" vertical={false} />
                        <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#69756E' }} />
                        <YAxis tick={{ fontSize: 11, fill: '#69756E' }} />
                        <Tooltip
                          formatter={(val, name) => [
                            name === 'revenue' ? formatINR(Number(val ?? 0)) : String(val ?? 0),
                            name === 'revenue' ? 'Revenue' : 'Bookings',
                          ]}
                          contentStyle={{ borderRadius: 12, border: '1px solid #E8ECE8', fontSize: 12 }}
                        />
                        <Area
                          type="monotone"
                          dataKey="revenue"
                          stroke="#064C32"
                          fill="#E8F3E9"
                          strokeWidth={2.5}
                          isAnimationActive={false}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-4 rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3">
                  <h2 className="text-sm font-bold text-[#17251E]">Category Demand Share</h2>
                  <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryChartData}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={44}
                          outerRadius={76}
                          paddingAngle={2}
                          isAnimationActive={false}
                        >
                          {categoryChartData.map((_, idx) => (
                            <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                    {categoryChartData.map((d, i) => (
                      <div key={d.name} className="flex items-center gap-1.5 truncate">
                        <span
                          className="w-2.5 h-2.5 rounded-xs shrink-0"
                          style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                        />
                        <span className="truncate text-[#17251E]">{d.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Live Cross-Role Operations Table */}
              <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#17251E]">
                    Live Ecosystem Bookings Feed
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSection('bookings')}
                    className="text-xs font-bold text-[#087A48]"
                  >
                    Open Booking Manager
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E8ECE8] text-[#69756E]">
                        <th className="py-2.5 pr-4">Ref</th>
                        <th className="py-2.5 pr-4">Customer</th>
                        <th className="py-2.5 pr-4">Service & Model</th>
                        <th className="py-2.5 pr-4">Assigned</th>
                        <th className="py-2.5 pr-4">Status</th>
                        <th className="py-2.5 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0F3F0]">
                      {bookings.slice(0, 6).map((bk) => (
                        <tr key={bk.id}>
                          <td className="py-3 pr-4 font-mono font-bold text-[#064C32]">
                            {bk.reference}
                          </td>
                          <td className="py-3 pr-4 font-semibold">{bk.customerName}</td>
                          <td className="py-3 pr-4">
                            <p className="font-semibold text-[#17251E]">{bk.items[0]?.name}</p>
                            <p className="text-[11px] text-[#69756E]">{bk.fulfilmentModel}</p>
                          </td>
                          <td className="py-3 pr-4 text-[#69756E]">
                            {bk.assignedProName ?? bk.assignedPartnerName ?? bk.assignedRunnerName ?? 'Unassigned'}
                          </td>
                          <td className="py-3 pr-4 font-bold text-[#087A48]">
                            {formatStatusLabel(bk.status)}
                          </td>
                          <td className="py-3 text-right font-bold tabular-nums">
                            {formatINR(bk.total)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* 2. DISPATCH & CAPACITY PLANNING */}
          {section === 'dispatch' && (
            <section className="space-y-5">
              <div>
                <h1 className="text-lg font-extrabold text-[#17251E]">
                  Dispatch & Delhi NCR Capacity Planning
                </h1>
                <p className="text-xs text-[#69756E]">
                  Assign professionals or runners directly to active bookings and monitor zone utilisation.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Area Demand & Map Visualization */}
                <div className="lg:col-span-5 rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-4">
                  <h2 className="text-sm font-bold text-[#17251E] inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#F47721]" />
                    Delhi NCR Hub Utilisation (Simulated)
                  </h2>
                  <div className="space-y-3">
                    {AREA_DEMAND_DATA.map((zone) => (
                      <div key={zone.area} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[#17251E]">{zone.area}</span>
                          <span className="text-[#69756E] tabular-nums">
                            {zone.activeOrders} orders · {zone.prosOnline} pros · {zone.runnersOnline} runners
                          </span>
                        </div>
                        <div className="h-2.5 rounded-full bg-[#EAF0EB] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              zone.capacityPct > 80 ? 'bg-[#F47721]' : 'bg-[#087A48]'
                            }`}
                            style={{ width: `${zone.capacityPct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Live Dispatch Queue */}
                <div className="lg:col-span-7 rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3">
                  <h2 className="text-sm font-bold text-[#17251E]">
                    Active Dispatch Queue ({bookings.filter((b) => b.status !== 'completed' && b.status !== 'cancelled').length})
                  </h2>
                  <div className="space-y-3">
                    {bookings
                      .filter((b) => b.status !== 'completed' && b.status !== 'cancelled')
                      .map((bk) => (
                        <div
                          key={bk.id}
                          className="rounded-xl border border-[#E8ECE8] p-3.5 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2 text-xs">
                            <div>
                              <p className="font-mono font-bold text-[#064C32]">
                                {bk.reference} · {bk.area}
                              </p>
                              <p className="font-bold text-[#17251E] text-sm">
                                {bk.items[0]?.name} ({bk.customerName})
                              </p>
                              <p className="text-[#69756E]">
                                Status: <strong>{formatStatusLabel(bk.status)}</strong> · Slot: {bk.scheduledSlot}
                              </p>
                            </div>
                            <span className="font-extrabold text-[#064C32] tabular-nums">
                              {formatINR(bk.total)}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <select
                              aria-label={`Assign professional for ${bk.reference}`}
                              value={bk.assignedProId ?? ''}
                              onChange={(e) => {
                                if (e.target.value) adminAssignPro(bk.id, e.target.value);
                              }}
                              className="min-h-[40px] px-3 rounded-xl border border-[#DCE3DD] text-xs font-semibold bg-white"
                            >
                              <option value="">Assign / Reassign Pro...</option>
                              {professionals
                                .filter((p) => p.verificationStatus === 'verified')
                                .map((p) => (
                                  <option key={p.id} value={p.id}>
                                    {p.name} ({p.area})
                                  </option>
                                ))}
                            </select>

                            <select
                              aria-label={`Assign runner for ${bk.reference}`}
                              value={bk.assignedRunnerId ?? ''}
                              onChange={(e) => {
                                if (e.target.value) adminAssignRunner(bk.id, e.target.value);
                              }}
                              className="min-h-[40px] px-3 rounded-xl border border-[#DCE3DD] text-xs font-semibold bg-white"
                            >
                              <option value="">Assign Runner...</option>
                              {runners.map((r) => (
                                <option key={r.id} value={r.id}>
                                  {r.name} ({r.area})
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      ))}
                  </div>
                  <p className="text-[11px] text-[#69756E]">
                    Active Runner Tasks in Field: <strong className="tabular-nums">{runnerTasks.length}</strong>
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* 3. BOOKINGS MANAGEMENT */}
          {section === 'bookings' && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-lg font-extrabold text-[#17251E]">All Platform Bookings</h1>
                <div className="flex gap-1 p-1 rounded-xl bg-[#EAF0EB]">
                  {(['all', 'active', 'completed', 'cancelled'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setBookingFilter(f)}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-bold capitalize ${
                        bookingFilter === f ? 'bg-white text-[#064C32] shadow-xs' : 'text-[#69756E]'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {filteredBookings.map((bk) => (
                  <div
                    key={bk.id}
                    className="rounded-2xl bg-white border border-[#E8ECE8] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <p className="font-mono font-bold text-[#087A48]">
                        {bk.reference} · {bk.fulfilmentModel} · {formatStatusLabel(bk.status)}
                      </p>
                      <p className="text-sm font-bold text-[#17251E]">
                        {bk.items.map((i) => i.name).join(' + ')} — {bk.customerName}
                      </p>
                      <p className="text-[#69756E]">
                        {bk.address} · Assigned: {bk.assignedProName ?? bk.assignedPartnerName ?? 'Unassigned'}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <span className="font-extrabold text-sm text-[#064C32] tabular-nums mr-2">
                        {formatINR(bk.total)}
                      </span>
                      {bk.status !== 'completed' && bk.status !== 'cancelled' && (
                        <>
                          <select
                            aria-label={`Dispatch pro to ${bk.reference}`}
                            value={bk.assignedProId ?? ''}
                            onChange={(e) => {
                              if (e.target.value) adminAssignPro(bk.id, e.target.value);
                            }}
                            className="min-h-[38px] px-2.5 rounded-xl border border-[#DCE3DD] bg-white font-semibold"
                          >
                            <option value="">Assign Pro...</option>
                            {professionals
                              .filter((p) => p.verificationStatus === 'verified')
                              .map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.name}
                                </option>
                              ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => cancelBooking(bk.id, 'WORKIT Admin')}
                            className="min-h-[38px] px-3 rounded-xl border border-red-200 text-red-600 font-bold"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 4. PROFESSIONAL VERIFICATION */}
          {section === 'verification' && (
            <section className="space-y-4">
              <h1 className="text-lg font-extrabold text-[#17251E]">
                Professional KYC & Skill Verification Queue
              </h1>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {professionals.map((pro) => (
                  <article
                    key={pro.id}
                    className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-sm font-bold text-[#17251E]">{pro.name}</h2>
                        <p className="text-[#69756E]">
                          {pro.primarySkill} · {pro.experienceYears} yrs · {pro.area}
                        </p>
                      </div>
                      <span
                        className={`font-bold capitalize ${
                          pro.verificationStatus === 'verified'
                            ? 'text-[#087A48]'
                            : pro.verificationStatus === 'rejected'
                              ? 'text-red-600'
                              : 'text-[#F47721]'
                        }`}
                      >
                        {pro.verificationStatus.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {pro.documents.map((doc) => (
                        <div
                          key={doc.name}
                          className="flex items-center justify-between rounded-xl bg-[#F6F8F6] px-3 py-2"
                        >
                          <span className="font-medium text-[#17251E]">{doc.name}</span>
                          <span className="capitalize font-semibold text-[#69756E]">
                            {doc.status}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => adminVerifyPro(pro.id, 'verified')}
                        className="min-h-[40px] px-3.5 rounded-xl bg-[#064C32] text-white font-bold"
                      >
                        Approve KYC
                      </button>
                      <button
                        type="button"
                        onClick={() => adminVerifyPro(pro.id, 'info_requested')}
                        className="min-h-[40px] px-3.5 rounded-xl border border-[#DCE3DD] text-[#17251E] font-bold"
                      >
                        Request Info
                      </button>
                      <button
                        type="button"
                        onClick={() => adminVerifyPro(pro.id, 'rejected')}
                        className="min-h-[40px] px-3.5 rounded-xl border border-red-200 text-red-600 font-bold"
                      >
                        Reject
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* 5. USER MANAGEMENT */}
          {section === 'users' && (
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h1 className="text-lg font-extrabold text-[#17251E]">User Directory</h1>
                <div className="flex items-center gap-2 bg-white border border-[#DCE3DD] rounded-xl px-3 py-1.5">
                  <Search className="w-4 h-4 text-[#69756E]" />
                  <input
                    type="search"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Filter by name or area..."
                    className="text-xs outline-none min-h-[32px] w-48"
                  />
                </div>
              </div>

              <div className="flex gap-1 p-1 rounded-xl bg-[#EAF0EB] max-w-md">
                {(['customers', 'pros', 'runners'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setUserTab(t)}
                    className={`flex-1 min-h-[38px] rounded-lg text-xs font-bold capitalize ${
                      userTab === t ? 'bg-white text-[#064C32] shadow-xs' : 'text-[#69756E]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className="rounded-2xl bg-white border border-[#E8ECE8] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E8ECE8] bg-[#FAFBF9] text-[#69756E]">
                        <th className="py-3 px-4">Name</th>
                        <th className="py-3 px-4">Contact</th>
                        <th className="py-3 px-4">Delhi NCR Area</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0F3F0]">
                      {userTab === 'customers' &&
                        customers
                          .filter((c) =>
                            `${c.name} ${c.activeArea}`
                              .toLowerCase()
                              .includes(userSearch.toLowerCase())
                          )
                          .map((c) => (
                            <tr key={c.id}>
                              <td className="py-3 px-4 font-bold">{c.name}</td>
                              <td className="py-3 px-4 text-[#69756E]">{c.phone}</td>
                              <td className="py-3 px-4">{c.activeArea}</td>
                              <td className="py-3 px-4 capitalize font-semibold">{c.status}</td>
                              <td className="py-3 px-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => adminToggleUserStatus('customer', c.id)}
                                  className="min-h-[34px] px-3 rounded-lg border border-[#DCE3DD] font-bold hover:border-[#064C32]"
                                >
                                  {c.status === 'active' ? 'Suspend' : 'Activate'}
                                </button>
                              </td>
                            </tr>
                          ))}

                      {userTab === 'pros' &&
                        professionals
                          .filter((p) =>
                            `${p.name} ${p.area}`
                              .toLowerCase()
                              .includes(userSearch.toLowerCase())
                          )
                          .map((p) => (
                            <tr key={p.id}>
                              <td className="py-3 px-4 font-bold">
                                {p.name} <span className="text-[#69756E] font-normal">({p.primarySkill})</span>
                              </td>
                              <td className="py-3 px-4 text-[#69756E]">{p.phone}</td>
                              <td className="py-3 px-4">{p.area}</td>
                              <td className="py-3 px-4 capitalize font-semibold">
                                {p.accountStatus} · {p.verificationStatus}
                              </td>
                              <td className="py-3 px-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => adminToggleUserStatus('pro', p.id)}
                                  className="min-h-[34px] px-3 rounded-lg border border-[#DCE3DD] font-bold"
                                >
                                  {p.accountStatus === 'active' ? 'Suspend' : 'Activate'}
                                </button>
                              </td>
                            </tr>
                          ))}

                      {userTab === 'runners' &&
                        runners
                          .filter((r) =>
                            `${r.name} ${r.area}`
                              .toLowerCase()
                              .includes(userSearch.toLowerCase())
                          )
                          .map((r) => (
                            <tr key={r.id}>
                              <td className="py-3 px-4 font-bold">{r.name}</td>
                              <td className="py-3 px-4 text-[#69756E]">{r.phone}</td>
                              <td className="py-3 px-4">{r.area}</td>
                              <td className="py-3 px-4 capitalize font-semibold">{r.accountStatus}</td>
                              <td className="py-3 px-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => adminToggleUserStatus('runner', r.id)}
                                  className="min-h-[34px] px-3 rounded-lg border border-[#DCE3DD] font-bold"
                                >
                                  {r.accountStatus === 'active' ? 'Suspend' : 'Activate'}
                                </button>
                              </td>
                            </tr>
                          ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* 6. PARTNER MANAGEMENT */}
          {section === 'partners' && (
            <section className="space-y-4">
              <h1 className="text-lg font-extrabold text-[#17251E]">
                Business Partners & Applications ({partners.length})
              </h1>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {partners.map((pt) => (
                  <article
                    key={pt.id}
                    className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-sm font-bold text-[#17251E]">{pt.name}</h2>
                        <p className="text-[#69756E]">
                          {pt.businessType} · Owner: {pt.ownerName}
                        </p>
                        <p className="text-[#69756E] mt-0.5">{pt.address}</p>
                      </div>
                      <span
                        className={`font-bold capitalize ${
                          pt.verificationStatus === 'verified' ? 'text-[#087A48]' : 'text-[#F47721]'
                        }`}
                      >
                        {pt.verificationStatus}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#F6F8F6] p-3 tabular-nums">
                      <div>
                        <p className="text-[11px] text-[#69756E]">Revenue</p>
                        <p className="font-bold text-[#064C32]">{formatINR(pt.totalRevenue)}</p>
                      </div>
                      <div>
                        <p className="text-[11px] text-[#69756E]">Rating</p>
                        <p className="font-bold">{pt.rating} ★</p>
                      </div>
                      <div>
                        <p className="text-[11px] text-[#69756E]">Fee</p>
                        <p className="font-bold">{pt.commissionRate}%</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {pt.verificationStatus !== 'verified' && (
                        <button
                          type="button"
                          onClick={() => adminVerifyPartner(pt.id, 'verified')}
                          className="min-h-[38px] px-3.5 rounded-xl bg-[#064C32] text-white font-bold"
                        >
                          Approve Partner
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => adminToggleUserStatus('partner', pt.id)}
                        className="min-h-[38px] px-3.5 rounded-xl border border-[#DCE3DD] font-bold"
                      >
                        {pt.accountStatus === 'active' ? 'Suspend' : 'Reactivate'}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* 7. SERVICE & COMMISSION MANAGEMENT */}
          {section === 'services' && (
            <section className="space-y-4">
              <h1 className="text-lg font-extrabold text-[#17251E]">
                Categories & Platform Commissions
              </h1>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="rounded-2xl bg-white border border-[#E8ECE8] p-4 flex items-center justify-between gap-4 text-xs"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#17251E]">{cat.name}</p>
                      <p className="text-[#69756E]">
                        Model: {cat.fulfilmentModel} ·{' '}
                        {services.filter((s) => s.categoryId === cat.id).length} active services
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <label htmlFor={`comm-${cat.id}`} className="text-[#69756E] font-semibold">
                        Fee %
                      </label>
                      <input
                        id={`comm-${cat.id}`}
                        type="number"
                        min={5}
                        max={30}
                        value={cat.commissionRate}
                        onChange={(e) =>
                          adminUpdateCategoryCommission(cat.id, Number(e.target.value) || 15)
                        }
                        className="w-16 min-h-[38px] px-2 rounded-xl border border-[#DCE3DD] text-center font-bold tabular-nums"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 8. PAYMENTS & SETTLEMENTS */}
          {section === 'payments' && (
            <section className="space-y-4">
              <h1 className="text-lg font-extrabold text-[#17251E]">
                Payments, Payouts & Platform Settlements
              </h1>
              <div className="rounded-2xl bg-white border border-[#E8ECE8] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E8ECE8] bg-[#FAFBF9] text-[#69756E]">
                        <th className="py-3 px-4">Booking</th>
                        <th className="py-3 px-4">Type</th>
                        <th className="py-3 px-4">Party</th>
                        <th className="py-3 px-4 text-right">Gross</th>
                        <th className="py-3 px-4 text-right">Commission</th>
                        <th className="py-3 px-4 text-right">Net</th>
                        <th className="py-3 px-4 text-right">Status / Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0F3F0] tabular-nums">
                      {payments.map((pay) => (
                        <tr key={pay.id}>
                          <td className="py-3 px-4 font-mono font-bold">{pay.bookingRef}</td>
                          <td className="py-3 px-4 capitalize text-[#69756E]">
                            {pay.type.replace('_', ' ')}
                          </td>
                          <td className="py-3 px-4 font-semibold">{pay.partyName}</td>
                          <td className="py-3 px-4 text-right">{formatINR(pay.grossAmount)}</td>
                          <td className="py-3 px-4 text-right text-[#69756E]">
                            {formatINR(pay.commissionAmount)}
                          </td>
                          <td className="py-3 px-4 text-right font-bold text-[#064C32]">
                            {formatINR(pay.netAmount)}
                          </td>
                          <td className="py-3 px-4 text-right">
                            {pay.status === 'pending' ? (
                              <button
                                type="button"
                                onClick={() => adminSettlePayment(pay.id)}
                                className="min-h-[34px] px-3 rounded-lg bg-[#064C32] text-white font-bold"
                              >
                                Settle Now
                              </button>
                            ) : (
                              <span className="capitalize font-semibold text-[#087A48] inline-flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                {pay.status}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* 9. ANALYTICS */}
          {section === 'analytics' && (
            <section className="space-y-5">
              <h1 className="text-lg font-extrabold text-[#17251E]">
                Delhi NCR Growth & Performance Analytics
              </h1>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3">
                  <h2 className="text-sm font-bold text-[#17251E]">Daily Bookings & New Users</h2>
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={WEEKLY_TRENDS_DATA}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E8ECE8" vertical={false} />
                        <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#69756E' }} />
                        <YAxis tick={{ fontSize: 11, fill: '#69756E' }} />
                        <Tooltip />
                        <Bar dataKey="bookings" name="Bookings" fill="#064C32" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="users" name="New Users" fill="#F47721" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3">
                  <h2 className="text-sm font-bold text-[#17251E]">Top Performing Supply</h2>
                  <div className="space-y-2.5 text-xs">
                    {professionals.slice(0, 3).map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between p-3 rounded-xl bg-[#F6F8F6]"
                      >
                        <div>
                          <p className="font-bold text-[#17251E]">{p.name}</p>
                          <p className="text-[#69756E]">
                            {p.primarySkill} · {p.jobsCompleted} jobs
                          </p>
                        </div>
                        <span className="font-extrabold text-[#064C32] tabular-nums">
                          {p.rating}★ · {formatINR(p.monthlyEarnings)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* 10. PLATFORM SETTINGS */}
          {section === 'settings' && (
            <section className="max-w-2xl">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  adminUpdateSettings({
                    defaultCommissionRate: Number(fd.get('commission')) || 15,
                    bundleDiscountAmount: Number(fd.get('bundle')) || 100,
                    convenienceFee: Number(fd.get('fee')) || 29,
                    asapSlaMinutes: Number(fd.get('sla')) || 30,
                    supportPhone: String(fd.get('support') || settings.supportPhone),
                  });
                }}
                className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-4 text-xs"
              >
                <h1 className="text-base font-extrabold text-[#17251E]">
                  Platform Configuration (Live Sync)
                </h1>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-semibold mb-1">Default Commission (%)</label>
                    <input
                      name="commission"
                      type="number"
                      defaultValue={settings.defaultCommissionRate}
                      className="w-full min-h-[42px] px-3 rounded-xl border border-[#DCE3DD] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Multi-Service Bundle Discount (₹)</label>
                    <input
                      name="bundle"
                      type="number"
                      defaultValue={settings.bundleDiscountAmount}
                      className="w-full min-h-[42px] px-3 rounded-xl border border-[#DCE3DD] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Convenience Fee (₹)</label>
                    <input
                      name="fee"
                      type="number"
                      defaultValue={settings.convenienceFee}
                      className="w-full min-h-[42px] px-3 rounded-xl border border-[#DCE3DD] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">ASAP Dispatch SLA (mins)</label>
                    <input
                      name="sla"
                      type="number"
                      defaultValue={settings.asapSlaMinutes}
                      className="w-full min-h-[42px] px-3 rounded-xl border border-[#DCE3DD] tabular-nums"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-semibold mb-1">Delhi NCR Support Helpline</label>
                    <input
                      name="support"
                      defaultValue={settings.supportPhone}
                      className="w-full min-h-[42px] px-3 rounded-xl border border-[#DCE3DD]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="min-h-[46px] px-5 rounded-xl bg-[#064C32] text-white text-sm font-bold"
                >
                  Save Platform Configuration
                </button>
              </form>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};
