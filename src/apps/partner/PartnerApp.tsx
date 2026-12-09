import React, { useMemo, useState } from 'react';
import {
  Building2,
  CalendarCheck,
  CheckCircle2,
  Edit3,
  IndianRupee,
  Layers,
  LayoutDashboard,
  Menu,
  Package,
  Plus,
  ShieldCheck,
  Star,
  Trash2,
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
import { useWorkit } from '../../context/WorkitContext';
import type { ServiceCategoryId, ServiceItem } from '../../types/workit';
import {
  calculateCommissionSplit,
  formatINR,
  formatStatusLabel,
} from '../../utils/pricing';

type PartnerSection = 'overview' | 'bookings' | 'services' | 'earnings' | 'profile';

interface PartnerAppProps {
  onOpenRoleSwitcher: () => void;
}

const PARTNER_REVENUE_SERIES = [
  { week: 'W1', revenue: 31200, bookings: 54 },
  { week: 'W2', revenue: 36800, bookings: 62 },
  { week: 'W3', revenue: 42100, bookings: 71 },
  { week: 'W4', revenue: 48900, bookings: 83 },
];

export const PartnerApp: React.FC<PartnerAppProps> = ({ onOpenRoleSwitcher }) => {
  const {
    activePartner,
    partners,
    setActivePartnerId,
    bookings,
    services,
    professionals,
    reviews,
    payments,
    partnerAcceptBooking,
    partnerRejectBooking,
    partnerAssignPro,
    partnerAdvanceStage,
    addPartnerService,
    updatePartnerService,
    deletePartnerService,
    updatePartnerProfile,
  } = useWorkit();

  const [section, setSection] = useState<PartnerSection>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);

  const [srvName, setSrvName] = useState('');
  const [srvSubcat, setSrvSubcat] = useState('');
  const [srvPrice, setSrvPrice] = useState('399');
  const [srvDuration, setSrvDuration] = useState('60 min');
  const [srvDesc, setSrvDesc] = useState('');

  const partnerBookings = useMemo(
    () =>
      bookings.filter(
        (b) =>
          b.assignedPartnerId === activePartner.id ||
          b.items.some((i) => activePartner.categoryIds.includes(i.categoryId))
      ),
    [bookings, activePartner]
  );

  const partnerServices = useMemo(
    () =>
      services.filter(
        (s) =>
          s.partnerId === activePartner.id ||
          activePartner.categoryIds.includes(s.categoryId)
      ),
    [services, activePartner]
  );

  const partnerReviews = useMemo(
    () => reviews.filter((r) => r.partnerId === activePartner.id),
    [reviews, activePartner.id]
  );

  const partnerPayouts = useMemo(
    () => payments.filter((p) => p.partyName === activePartner.name),
    [payments, activePartner.name]
  );

  const activeBookingsCount = partnerBookings.filter(
    (b) => b.status !== 'completed' && b.status !== 'cancelled'
  ).length;
  const completedBookingsCount = partnerBookings.filter((b) => b.status === 'completed').length;

  const commissionSplit = calculateCommissionSplit(
    activePartner.totalRevenue,
    activePartner.commissionRate
  );

  const openCreateService = () => {
    setEditingService(null);
    setSrvName('');
    setSrvSubcat('Custom Service');
    setSrvPrice('349');
    setSrvDuration('60 min');
    setSrvDesc('');
    setShowServiceModal(true);
  };

  const openEditService = (srv: ServiceItem) => {
    setEditingService(srv);
    setSrvName(srv.name);
    setSrvSubcat(srv.subcategory);
    setSrvPrice(String(srv.price));
    setSrvDuration(srv.duration);
    setSrvDesc(srv.description);
    setShowServiceModal(true);
  };

  const handleSaveService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!srvName.trim()) return;
    const priceNum = Math.max(49, Number(srvPrice) || 299);
    if (editingService) {
      updatePartnerService(editingService.id, {
        name: srvName.trim(),
        subcategory: srvSubcat.trim() || editingService.subcategory,
        price: priceNum,
        duration: srvDuration.trim() || editingService.duration,
        description: srvDesc.trim() || editingService.description,
      });
    } else {
      const catId: ServiceCategoryId = activePartner.categoryIds[0] ?? 'home-services';
      addPartnerService({
        categoryId: catId,
        subcategory: srvSubcat.trim() || activePartner.businessType,
        name: srvName.trim(),
        tagline: srvDesc.trim().slice(0, 60) || `Fulfilled by ${activePartner.name}`,
        description: srvDesc.trim() || `Verified studio service by ${activePartner.name}.`,
        price: priceNum,
        unitLabel: 'per service',
        duration: srvDuration.trim() || '60 min',
        fulfilmentModel: catId === 'laundry-alteration' ? 'managed-service' : 'managed-asset',
        whatsIncluded: [
          `Verified fulfilment by ${activePartner.name}`,
          'Quality inspection before handover',
        ],
        additionalCharges: ['Extra consumables quoted transparently if needed'],
        cancellationPolicy: 'Free cancellation up to 1 hour before pickup.',
        faqs: [],
        available: true,
        partnerId: activePartner.id,
        commissionRate: activePartner.commissionRate,
        areas: activePartner.serviceAreas,
      });
    }
    setShowServiceModal(false);
  };

  const sidebarItems: {
    id: PartnerSection;
    label: string;
    Icon: React.FC<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'overview', label: 'Dashboard', Icon: LayoutDashboard },
    { id: 'bookings', label: 'Bookings', Icon: CalendarCheck, badge: activeBookingsCount },
    { id: 'services', label: 'Services Catalog', Icon: Package },
    { id: 'earnings', label: 'Earnings & Payouts', Icon: IndianRupee },
    { id: 'profile', label: 'Reviews & Profile', Icon: Building2 },
  ];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-[#E8ECE8]">
        <WorkitLogo size="sm" suffix="PARTNER" />
        <div className="mt-4">
          <label htmlFor="partner-switcher" className="block text-[11px] font-semibold text-[#69756E] mb-1">
            Active Partner Account
          </label>
          <select
            id="partner-switcher"
            value={activePartner.id}
            onChange={(e) => setActivePartnerId(e.target.value)}
            className="w-full min-h-[40px] rounded-xl border border-[#DCE3DD] bg-[#FAFBF9] px-2.5 text-xs font-bold text-[#17251E] outline-none"
          >
            {partners.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1" aria-label="Partner portal navigation">
        {sidebarItems.map(({ id, label, Icon, badge }) => {
          const active = section === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                setSection(id);
                setMobileNavOpen(false);
              }}
              className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center justify-between text-xs font-bold transition-colors ${
                active
                  ? 'bg-[#064C32] text-white'
                  : 'text-[#17251E] hover:bg-[#F3F6F4]'
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </span>
              {badge !== undefined && badge > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] tabular-nums ${
                    active ? 'bg-[#F47721] text-white' : 'bg-[#E8F3E9] text-[#064C32]'
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#E8ECE8] space-y-2 text-xs">
        <div className="rounded-xl bg-[#E8F3E9]/70 p-3">
          <p className="font-bold text-[#064C32] inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            {activePartner.verificationStatus === 'verified' ? 'Verified Partner' : 'Pending KYC'}
          </p>
          <p className="text-[11px] text-[#69756E] mt-0.5">{activePartner.area}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F8F6] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 bg-white border-r border-[#E8ECE8] shrink-0 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileNavOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/45 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Partner portal menu"
          onClick={() => setMobileNavOpen(false)}
        >
          <div
            className="w-72 max-w-[85vw] bg-white h-full shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end p-2 border-b border-[#E8ECE8]">
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E8ECE8] h-14 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open partner menu"
              className="lg:hidden min-h-[40px] min-w-[40px] -ml-1.5 flex items-center justify-center rounded-xl hover:bg-[#F3F6F4]"
            >
              <Menu className="w-5 h-5 text-[#17251E]" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-[#69756E] truncate">
                Partner Portal / <strong className="text-[#17251E] capitalize">{section}</strong>
              </p>
              <p className="text-xs font-bold text-[#064C32] truncate">{activePartner.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openCreateService}
              className="hidden sm:inline-flex min-h-[38px] px-3 py-1.5 rounded-xl bg-[#E8F3E9] hover:bg-[#d8ebd9] text-[#064C32] text-xs font-bold items-center gap-1 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Service
            </button>
            <button
              type="button"
              onClick={onOpenRoleSwitcher}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#064C32] hover:bg-[#087A48] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Layers className="w-3.5 h-3.5" />
              Switch Login
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto space-y-6">
          {/* OVERVIEW */}
          {section === 'overview' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                  <p className="text-xs text-[#69756E]">Total Gross Revenue</p>
                  <p className="text-xl sm:text-2xl font-extrabold text-[#064C32] tabular-nums mt-1">
                    {formatINR(activePartner.totalRevenue)}
                  </p>
                  <p className="text-[11px] text-[#087A48] mt-1">
                    Net: {formatINR(commissionSplit.netPayout)}
                  </p>
                </div>
                <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                  <p className="text-xs text-[#69756E]">Active / Completed Bookings</p>
                  <p className="text-xl sm:text-2xl font-extrabold text-[#17251E] tabular-nums mt-1">
                    {activeBookingsCount} / {completedBookingsCount}
                  </p>
                  <p className="text-[11px] text-[#69756E] mt-1">{partnerBookings.length} total tracked</p>
                </div>
                <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                  <p className="text-xs text-[#69756E]">Pending Settlement</p>
                  <p className="text-xl sm:text-2xl font-extrabold text-[#F47721] tabular-nums mt-1">
                    {formatINR(activePartner.pendingSettlement)}
                  </p>
                  <p className="text-[11px] text-[#69756E] mt-1">
                    Commission: {activePartner.commissionRate}%
                  </p>
                </div>
                <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                  <p className="text-xs text-[#69756E]">Customer Rating</p>
                  <p className="text-xl sm:text-2xl font-extrabold text-[#17251E] tabular-nums mt-1 inline-flex items-center gap-1">
                    {activePartner.rating}
                    <Star className="w-5 h-5 text-[#F47721] fill-[#F47721]" />
                  </p>
                  <p className="text-[11px] text-[#69756E] mt-1">
                    {activePartner.reviewCount} verified reviews
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-[#17251E]">Monthly Revenue Trend (₹)</h2>
                    <span className="text-xs text-[#69756E]">Delhi NCR Orders</span>
                  </div>
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={PARTNER_REVENUE_SERIES}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E8ECE8" vertical={false} />
                        <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#69756E' }} />
                        <YAxis tick={{ fontSize: 11, fill: '#69756E' }} />
                        <Tooltip
                          formatter={(val) => [formatINR(Number(val ?? 0)), 'Gross Revenue']}
                          contentStyle={{ borderRadius: 12, border: '1px solid #E8ECE8', fontSize: 12 }}
                        />
                        <Bar dataKey="revenue" fill="#064C32" radius={[8, 8, 0, 0]} isAnimationActive={false} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-[#17251E]">Actionable Bookings Queue</h2>
                    <button
                      type="button"
                      onClick={() => setSection('bookings')}
                      className="text-xs font-bold text-[#087A48]"
                    >
                      Manage all
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {partnerBookings.slice(0, 4).map((bk) => (
                      <div
                        key={bk.id}
                        className="rounded-xl bg-[#F6F8F6] p-3 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-[#17251E] truncate">
                            {bk.items[0]?.name} · {bk.customerName}
                          </p>
                          <p className="text-[#69756E] font-mono">
                            {bk.reference} · {formatStatusLabel(bk.status)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSection('bookings')}
                          className="min-h-[34px] px-2.5 rounded-lg bg-white border border-[#E8ECE8] text-[#064C32] font-bold shrink-0"
                        >
                          Open
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* BOOKINGS MANAGEMENT */}
          {section === 'bookings' && (
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h1 className="text-lg font-extrabold text-[#17251E]">
                    Partner Booking & Workflow Queue ({partnerBookings.length})
                  </h1>
                  <p className="text-xs text-[#69756E]">
                    Accept requests, assign technicians, or mark managed orders Ready for Runner Return.
                  </p>
                </div>
              </div>

              {partnerBookings.length === 0 ? (
                <div className="rounded-2xl bg-white border border-[#E8ECE8] p-8 text-center text-xs text-[#69756E]">
                  No bookings routed to {activePartner.name} yet. Switch partner account in the sidebar or book from Customer App.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {partnerBookings.map((bk) => (
                    <article
                      key={bk.id}
                      className="rounded-2xl bg-white border border-[#E8ECE8] p-4 sm:p-5 space-y-3.5"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-mono font-bold text-[#087A48]">
                            {bk.reference} · {bk.fulfilmentModel.replace('-', ' ')} ·{' '}
                            {formatStatusLabel(bk.status)}
                          </p>
                          <h2 className="text-base font-bold text-[#17251E] mt-0.5">
                            {bk.items.map((i) => i.name).join(' + ')}
                          </h2>
                          <p className="text-xs text-[#69756E] mt-0.5">
                            Customer: <strong className="text-[#17251E]">{bk.customerName}</strong> ({bk.customerPhone}) · {bk.address}
                          </p>
                          <p className="text-xs text-[#69756E]">
                            Slot: {bk.scheduledDate} · {bk.scheduledSlot}
                          </p>
                        </div>
                        <div className="text-left sm:text-right tabular-nums shrink-0">
                          <p className="text-base font-extrabold text-[#064C32]">
                            {formatINR(bk.subtotal)}
                          </p>
                          <p className="text-[11px] text-[#69756E]">
                            Stage: {(bk.partnerStage ?? 'pending_accept').replace(/_/g, ' ')}
                          </p>
                        </div>
                      </div>

                      {/* Workflow Actions */}
                      {bk.status !== 'completed' && bk.status !== 'cancelled' && (
                        <div className="pt-3 border-t border-[#F0F3F0] flex flex-wrap items-center gap-2">
                          {bk.partnerStage === 'pending_accept' && (
                            <>
                              <button
                                type="button"
                                onClick={() => partnerAcceptBooking(bk.id)}
                                className="min-h-[42px] px-4 rounded-xl bg-[#064C32] hover:bg-[#087A48] text-white text-xs font-bold"
                              >
                                Accept Booking
                              </button>
                              <button
                                type="button"
                                onClick={() => partnerRejectBooking(bk.id)}
                                className="min-h-[42px] px-4 rounded-xl border border-red-200 text-red-600 text-xs font-bold"
                              >
                                Reject
                              </button>
                            </>
                          )}

                          {/* Assign Professional dropdown */}
                          <div className="inline-flex items-center gap-1.5">
                            <select
                              aria-label={`Assign professional to ${bk.reference}`}
                              value={bk.assignedProId ?? ''}
                              onChange={(e) => {
                                if (e.target.value) partnerAssignPro(bk.id, e.target.value);
                              }}
                              className="min-h-[42px] px-3 rounded-xl border border-[#DCE3DD] text-xs font-semibold bg-white"
                            >
                              <option value="">Assign Verified Pro...</option>
                              {professionals
                                .filter((p) => p.verificationStatus === 'verified')
                                .map((p) => (
                                  <option key={p.id} value={p.id}>
                                    {p.name} ({p.primarySkill})
                                  </option>
                                ))}
                            </select>
                          </div>

                          {/* Studio / Bay Progress Actions */}
                          <button
                            type="button"
                            onClick={() => partnerAdvanceStage(bk.id, 'processing')}
                            className="min-h-[42px] px-3.5 rounded-xl bg-[#E8F3E9] text-[#064C32] text-xs font-bold"
                          >
                            Mark In Service
                          </button>
                          <button
                            type="button"
                            onClick={() => partnerAdvanceStage(bk.id, 'quality_check')}
                            className="min-h-[42px] px-3.5 rounded-xl border border-[#E8ECE8] text-[#17251E] text-xs font-bold"
                          >
                            QA Passed
                          </button>
                          <button
                            type="button"
                            onClick={() => partnerAdvanceStage(bk.id, 'ready_for_return')}
                            className="min-h-[42px] px-3.5 rounded-xl bg-[#F47721] hover:bg-[#E06614] text-white text-xs font-bold"
                          >
                            Ready → Dispatch Return Runner
                          </button>
                          <button
                            type="button"
                            onClick={() => partnerAdvanceStage(bk.id, 'completed')}
                            className="min-h-[42px] px-3.5 rounded-xl bg-[#087A48] text-white text-xs font-bold"
                          >
                            Mark Completed
                          </button>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* SERVICES CATALOG CRUD */}
          {section === 'services' && (
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h1 className="text-lg font-extrabold text-[#17251E]">
                    Service Catalog Management ({partnerServices.length})
                  </h1>
                  <p className="text-xs text-[#69756E]">
                    Changes sync live to the WORKIT Customer App catalog.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openCreateService}
                  className="min-h-[44px] px-4 rounded-xl bg-[#064C32] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  New Service
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {partnerServices.map((srv) => (
                  <div
                    key={srv.id}
                    className="rounded-2xl bg-white border border-[#E8ECE8] p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-[#087A48]">{srv.subcategory}</p>
                          <h2 className="text-sm font-bold text-[#17251E]">{srv.name}</h2>
                        </div>
                        <span className="text-base font-extrabold text-[#064C32] tabular-nums">
                          {formatINR(srv.price)}
                        </span>
                      </div>
                      <p className="text-xs text-[#69756E] mt-1 line-clamp-2">{srv.description}</p>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-[#F0F3F0]">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={srv.available}
                          onChange={(e) =>
                            updatePartnerService(srv.id, { available: e.target.checked })
                          }
                          className="w-4 h-4 accent-[#064C32]"
                        />
                        <span>{srv.available ? 'Active' : 'Paused'}</span>
                      </label>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditService(srv)}
                          aria-label={`Edit ${srv.name}`}
                          className="min-h-[38px] px-3 rounded-xl border border-[#E8ECE8] text-xs font-bold text-[#17251E] inline-flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deletePartnerService(srv.id)}
                          aria-label={`Remove ${srv.name}`}
                          className="min-h-[38px] px-2.5 rounded-xl border border-red-200 text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* EARNINGS & SETTLEMENTS */}
          {section === 'earnings' && (
            <section className="space-y-5">
              <h1 className="text-lg font-extrabold text-[#17251E]">Earnings & Settlements</h1>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                  <p className="text-xs text-[#69756E]">Total Revenue</p>
                  <p className="text-xl font-extrabold text-[#17251E] tabular-nums mt-1">
                    {formatINR(activePartner.totalRevenue)}
                  </p>
                </div>
                <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                  <p className="text-xs text-[#69756E]">
                    WORKIT Commission ({activePartner.commissionRate}%)
                  </p>
                  <p className="text-xl font-extrabold text-[#69756E] tabular-nums mt-1">
                    -{formatINR(commissionSplit.commissionAmount)}
                  </p>
                </div>
                <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                  <p className="text-xs text-[#69756E]">Net Partner Earnings</p>
                  <p className="text-xl font-extrabold text-[#064C32] tabular-nums mt-1">
                    {formatINR(commissionSplit.netPayout)}
                  </p>
                </div>
                <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                  <p className="text-xs text-[#69756E]">Pending Payout</p>
                  <p className="text-xl font-extrabold text-[#F47721] tabular-nums mt-1">
                    {formatINR(activePartner.pendingSettlement)}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3">
                <h2 className="text-sm font-bold text-[#17251E]">Settlement Ledger</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E8ECE8] text-[#69756E]">
                        <th className="py-2.5 pr-4">Booking Ref</th>
                        <th className="py-2.5 pr-4">Date</th>
                        <th className="py-2.5 pr-4 text-right">Gross</th>
                        <th className="py-2.5 pr-4 text-right">Commission</th>
                        <th className="py-2.5 pr-4 text-right">Net Payout</th>
                        <th className="py-2.5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0F3F0] tabular-nums">
                      {partnerPayouts.map((pay) => (
                        <tr key={pay.id}>
                          <td className="py-3 pr-4 font-mono font-bold">{pay.bookingRef}</td>
                          <td className="py-3 pr-4 text-[#69756E]">{pay.date}</td>
                          <td className="py-3 pr-4 text-right">{formatINR(pay.grossAmount)}</td>
                          <td className="py-3 pr-4 text-right text-[#69756E]">
                            -{formatINR(pay.commissionAmount)}
                          </td>
                          <td className="py-3 pr-4 text-right font-bold text-[#064C32]">
                            {formatINR(pay.netAmount)}
                          </td>
                          <td className="py-3 text-right capitalize font-semibold">{pay.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* REVIEWS & PROFILE */}
          {section === 'profile' && (
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  updatePartnerProfile({
                    operatingHours: String(fd.get('hours') || activePartner.operatingHours),
                    address: String(fd.get('address') || activePartner.address),
                    phone: String(fd.get('phone') || activePartner.phone),
                  });
                }}
                className="lg:col-span-7 rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3.5 text-xs"
              >
                <h1 className="text-base font-extrabold text-[#17251E]">Business Profile & Hours</h1>
                <div>
                  <label className="block font-semibold mb-1">Business Name</label>
                  <input
                    disabled
                    value={activePartner.name}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#E8ECE8] bg-[#F6F8F6] text-[#69756E]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Operating Hours</label>
                  <input
                    name="hours"
                    defaultValue={activePartner.operatingHours}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#DCE3DD]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Workshop / Studio Address</label>
                  <input
                    name="address"
                    defaultValue={activePartner.address}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#DCE3DD]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Operations Contact</label>
                  <input
                    name="phone"
                    defaultValue={activePartner.phone}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#DCE3DD]"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-xl bg-[#064C32] text-white font-bold"
                >
                  Save Business Details
                </button>
              </form>

              <div className="lg:col-span-5 space-y-4">
                <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-2.5 text-xs">
                  <h2 className="text-sm font-bold text-[#17251E]">Compliance Documents</h2>
                  {activePartner.documents.map((doc) => (
                    <div
                      key={doc.name}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-[#F6F8F6]"
                    >
                      <span className="font-semibold">{doc.name}</span>
                      <span className="text-[#087A48] font-bold inline-flex items-center gap-1 capitalize">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {doc.status}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3 text-xs">
                  <h2 className="text-sm font-bold text-[#17251E]">
                    Customer Reviews ({partnerReviews.length})
                  </h2>
                  {partnerReviews.length === 0 ? (
                    <p className="text-[#69756E]">
                      Rated {activePartner.rating}★ across {activePartner.reviewCount} Delhi NCR customers.
                    </p>
                  ) : (
                    partnerReviews.map((rev) => (
                      <div key={rev.id} className="p-3 rounded-xl bg-[#F6F8F6] space-y-1">
                        <div className="flex justify-between font-bold">
                          <span>{rev.customerName}</span>
                          <span className="text-[#F47721]">{rev.rating}.0 ★</span>
                        </div>
                        <p className="text-[#69756E]">{rev.comment}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Add/Edit Service Modal */}
      {showServiceModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingService ? 'Edit partner service' : 'Add partner service'}
          onClick={() => setShowServiceModal(false)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#17251E]">
                {editingService ? 'Edit Service' : 'Add New Catalog Service'}
              </h2>
              <button type="button" onClick={() => setShowServiceModal(false)} aria-label="Close">
                <X className="w-5 h-5 text-[#69756E]" />
              </button>
            </div>
            <form onSubmit={handleSaveService} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Service Name</label>
                <input
                  required
                  value={srvName}
                  onChange={(e) => setSrvName(e.target.value)}
                  placeholder="e.g., Ceramic Wax Polish"
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#DCE3DD]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold mb-1">Price (₹)</label>
                  <input
                    type="number"
                    required
                    min={49}
                    value={srvPrice}
                    onChange={(e) => setSrvPrice(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#DCE3DD] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Duration</label>
                  <input
                    value={srvDuration}
                    onChange={(e) => setSrvDuration(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#DCE3DD]"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">Subcategory</label>
                <input
                  value={srvSubcat}
                  onChange={(e) => setSrvSubcat(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#DCE3DD]"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={srvDesc}
                  onChange={(e) => setSrvDesc(e.target.value)}
                  className="w-full p-3 rounded-xl border border-[#DCE3DD]"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-[46px] rounded-xl bg-[#064C32] text-white text-sm font-bold"
              >
                {editingService ? 'Update Service' : 'Publish to WORKIT'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
