import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Navigation,
  Plus,
  Search,
  ShieldCheck,
  Star,
  Tag,
  TrendingUp,
} from 'lucide-react';
import { CategoryIcon, ServiceVisual } from '../../components/common/ServiceVisual';
import { useWorkit } from '../../context/WorkitContext';
import { ASSET_IMAGES } from '../../data/seedData';
import type { ServiceCategoryId, ServiceItem } from '../../types/workit';
import { AVAILABLE_COUPONS, formatINR, formatStatusLabel } from '../../utils/pricing';

interface CustomerHomeProps {
  onSelectCategory: (categoryId: ServiceCategoryId) => void;
  onOpenService: (service: ServiceItem) => void;
  onSearchSubmit: (query: string) => void;
  onOpenBasket: () => void;
  onTrackBooking: (bookingId: string) => void;
}

const POPULAR_SEARCHES = ['Electrician', 'Laundry', 'Home Cleaning', 'AC Service', 'Car Wash'];

export const CustomerHome: React.FC<CustomerHomeProps> = ({
  onSelectCategory,
  onOpenService,
  onSearchSubmit,
  onOpenBasket,
  onTrackBooking,
}) => {
  const {
    categories,
    services,
    professionals,
    bookings,
    activeCustomer,
    addToBasket,
    basket,
    showToast,
  } = useWorkit();

  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return services
      .filter(
        (s) =>
          s.available &&
          (s.name.toLowerCase().includes(q) ||
            s.subcategory.toLowerCase().includes(q) ||
            s.tagline.toLowerCase().includes(q))
      )
      .slice(0, 5);
  }, [query, services]);

  const popularServices = useMemo(
    () => services.filter((s) => s.available && s.popular).slice(0, 4),
    [services]
  );

  const trendingServices = useMemo(
    () => services.filter((s) => s.available && s.trending).slice(0, 4),
    [services]
  );

  const customerBookings = useMemo(
    () => bookings.filter((b) => b.customerId === activeCustomer.id),
    [bookings, activeCustomer.id]
  );

  const activeBooking = useMemo(
    () => customerBookings.find((b) => b.status !== 'completed' && b.status !== 'cancelled'),
    [customerBookings]
  );

  const recentCompleted = useMemo(
    () => customerBookings.filter((b) => b.status === 'completed').slice(0, 2),
    [customerBookings]
  );

  const topPros = useMemo(
    () => professionals.filter((p) => p.verificationStatus === 'verified').slice(0, 3),
    [professionals]
  );

  return (
    <div className="space-y-6 sm:space-y-8 pb-6">
      {/* Search Bar with instant suggestions */}
      <div className="relative">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSearchSubmit(query);
            setSearchFocused(false);
          }}
          className="flex items-center gap-2 bg-white border border-[#E2E8E3] focus-within:border-[#064C32] rounded-2xl px-3.5 py-2 shadow-xs"
        >
          <Search className="w-4 h-4 text-[#69756E] shrink-0" />
          <input
            type="search"
            value={query}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="What do you need done?"
            aria-label="What do you need done?"
            className="flex-1 bg-transparent text-sm text-[#17251E] placeholder:text-[#69756E] outline-none min-h-[36px]"
          />
          {query && (
            <button
              type="submit"
              className="px-3 py-1.5 rounded-xl bg-[#064C32] text-white text-xs font-semibold shrink-0"
            >
              Search
            </button>
          )}
        </form>

        {/* Popular searches row */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-2.5">
          <span className="text-[11px] font-medium text-[#69756E] shrink-0">Popular:</span>
          {POPULAR_SEARCHES.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => onSearchSubmit(term)}
              className="min-h-[32px] px-3 py-1 rounded-lg bg-white border border-[#E8ECE8] hover:border-[#064C32]/40 text-xs font-medium text-[#17251E] whitespace-nowrap shrink-0 transition-colors"
            >
              {term}
            </button>
          ))}
        </div>

        {/* Instant Search Dropdown */}
        {searchFocused && suggestions.length > 0 && (
          <div className="absolute left-0 right-0 top-[54px] z-30 bg-white rounded-2xl border border-[#E8ECE8] shadow-lg overflow-hidden">
            {suggestions.map((srv) => (
              <button
                key={srv.id}
                type="button"
                onMouseDown={() => onOpenService(srv)}
                className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 hover:bg-[#F6F8F6] border-b last:border-b-0 border-[#E8ECE8]"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#17251E] truncate">{srv.name}</p>
                  <p className="text-xs text-[#69756E] truncate">{srv.subcategory} · {srv.duration}</p>
                </div>
                <span className="text-xs font-bold text-[#064C32] tabular-nums shrink-0">
                  {formatINR(srv.price)}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Hero Section matching WORKIT brand mockup */}
      <section className="rounded-3xl bg-[#064C32] text-white overflow-hidden relative shadow-sm">
        {/* Diagonal Orange Brand Accent */}
        <div
          className="absolute right-0 top-0 bottom-0 w-[44%] sm:w-[40%] bg-[#F47721]"
          style={{ clipPath: 'polygon(26% 0, 100% 0, 100% 100%, 4% 100%)' }}
          aria-hidden="true"
        />

        <div className="relative z-10 grid grid-cols-12 items-stretch min-h-[168px] sm:min-h-[228px]">
          <div className="col-span-7 sm:col-span-7 p-4 sm:p-8 flex flex-col justify-between gap-2.5 sm:gap-3">
            <div className="space-y-1 sm:space-y-2">
              <p className="text-[11px] sm:text-xs font-medium text-[#E8F3E9]/90">
                Delhi NCR · 30-min dispatch
              </p>
              <h1 className="text-[21px] sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-[1.12]">
                Your <span className="whitespace-nowrap">To&#8209;Do,</span>{' '}
                <span className="text-[#FFF9EF]">Done.</span>
              </h1>
              <p className="text-[11px] sm:text-sm text-[#E8F3E9]/90 leading-snug max-w-md">
                From Daily Tasks to a Smoother Life. Bundle errands, laundry &amp; repairs in one tap.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={() => onSearchSubmit('')}
                className="min-h-[42px] sm:min-h-[44px] px-4 sm:px-6 py-2 rounded-xl bg-[#F47721] hover:bg-[#E06614] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors whitespace-nowrap"
              >
                Book a Service
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="col-span-5 sm:col-span-5 relative flex items-center justify-center p-2.5 sm:p-5 overflow-hidden">
            <div className="w-full max-w-[196px] rounded-2xl bg-white/95 text-[#17251E] p-2.5 sm:p-4 shadow-md space-y-2">
              <div className="flex items-center justify-between gap-1.5">
                <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#064C32] text-white flex items-center justify-center text-[11px] font-extrabold shrink-0">
                  RS
                </span>
                <span className="text-[10px] font-bold text-[#087A48] tabular-nums whitespace-nowrap">
                  4.9 ★ Verified
                </span>
              </div>
              <div>
                <p className="text-xs font-extrabold text-[#17251E] leading-tight truncate">
                  Rohit Sharma
                </p>
                <p className="text-[10px] text-[#69756E] mt-0.5 truncate">
                  Electrician · Rohini
                </p>
              </div>
              <div className="pt-1.5 border-t border-[#E8ECE8] flex items-center justify-between text-[10px] tabular-nums">
                <span className="font-semibold text-[#69756E]">ETA</span>
                <span className="font-extrabold text-[#F47721]">~22 mins</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8 Service Categories Grid (immediately below hero for above-the-fold thumb access) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-bold text-[#17251E]">Service Categories</h2>
          <button
            type="button"
            onClick={() => onSearchSubmit('')}
            className="text-xs font-semibold text-[#087A48] hover:text-[#064C32] min-h-[36px] px-1"
          >
            View all
          </button>
        </div>

        <div className="grid grid-cols-4 lg:grid-cols-8 gap-2.5 sm:gap-3.5">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className="group flex flex-col items-center text-center gap-1.5 min-h-[84px] focus-visible:outline-2 focus-visible:outline-[#064C32] rounded-2xl"
            >
              <div
                className="w-full aspect-square max-w-[70px] rounded-2xl border border-black/5 flex items-center justify-center transition-transform group-hover:-translate-y-0.5 group-active:scale-95"
                style={{ backgroundColor: cat.tintBg, color: cat.iconColor }}
              >
                <CategoryIcon categoryId={cat.id} className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
              <span className="text-[11px] sm:text-xs font-semibold text-[#17251E] leading-tight line-clamp-2">
                {cat.shortName}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Active Booking Live Strip OR Continue Basket Strip */}
      {(activeBooking || basket.length > 0) && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {activeBooking && (
            <button
              type="button"
              onClick={() => onTrackBooking(activeBooking.id)}
              className="w-full text-left rounded-2xl bg-white border border-[#087A48]/30 p-3.5 flex items-center justify-between gap-3 hover:border-[#064C32] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-xl bg-[#E8F3E9] text-[#064C32] flex items-center justify-center shrink-0">
                  <Navigation className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#087A48]">
                    Live Booking · {formatStatusLabel(activeBooking.status)}
                  </p>
                  <p className="text-sm font-bold text-[#17251E] truncate">
                    {activeBooking.items[0]?.name}
                  </p>
                  <p className="text-xs text-[#69756E] truncate">
                    {activeBooking.reference} · {activeBooking.assignedProName ?? activeBooking.assignedRunnerName ?? 'Dispatching now'}
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-[#064C32] shrink-0 inline-flex items-center gap-1">
                Track
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          )}

          {basket.length > 0 && (
            <button
              type="button"
              onClick={onOpenBasket}
              className="w-full text-left rounded-2xl bg-[#FFF9EF] border border-[#F47721]/30 p-3.5 flex items-center justify-between gap-3 hover:border-[#F47721] transition-colors"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#F47721]">Continue where you left off</p>
                <p className="text-sm font-bold text-[#17251E] truncate">
                  {basket.length} {basket.length === 1 ? 'service' : 'services'} in your basket
                </p>
                <p className="text-xs text-[#69756E]">
                  {basket.length >= 2
                    ? '₹100 multi-service bundle discount unlocked'
                    : 'Add 1 more service to unlock ₹100 bundle off'}
                </p>
              </div>
              <span className="text-xs font-bold text-[#F47721] shrink-0 inline-flex items-center gap-1">
                Review
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          )}
        </section>
      )}

      {/* Popular Near You */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#17251E]">
              Popular near {activeCustomer.activeArea.split(',')[0]}
            </h2>
            <p className="text-xs text-[#69756E]">Most booked everyday tasks this week</p>
          </div>
          <button
            type="button"
            onClick={() => onSearchSubmit('')}
            className="text-xs font-semibold text-[#087A48] hover:text-[#064C32] min-h-[36px]"
          >
            See all
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {popularServices.map((srv) => (
            <article
              key={srv.id}
              className="rounded-2xl bg-white border border-[#E8ECE8] overflow-hidden flex flex-col justify-between hover:border-[#064C32]/35 transition-colors"
            >
              <button
                type="button"
                onClick={() => onOpenService(srv)}
                className="text-left block w-full"
              >
                <ServiceVisual
                  imageUrl={srv.imageUrl}
                  categoryId={srv.categoryId}
                  alt={srv.name}
                  className="w-full h-36"
                />
                <div className="p-3.5 pb-2">
                  <div className="flex items-center gap-1.5 text-xs text-[#69756E]">
                    <Star className="w-3.5 h-3.5 text-[#F47721] fill-[#F47721]" />
                    <span className="font-bold text-[#17251E] tabular-nums">{srv.rating}</span>
                    <span>({srv.reviewCount})</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{srv.duration}</span>
                  </div>
                  <h3 className="text-sm font-bold text-[#17251E] mt-1 line-clamp-1">{srv.name}</h3>
                  <p className="text-xs text-[#69756E] mt-0.5 line-clamp-1">{srv.tagline}</p>
                </div>
              </button>

              <div className="px-3.5 pb-3.5 pt-2 flex items-center justify-between gap-2 border-t border-[#F0F3F0]">
                <div className="tabular-nums">
                  <span className="text-sm font-extrabold text-[#064C32]">{formatINR(srv.price)}</span>
                  {srv.originalPrice && (
                    <span className="text-xs text-[#69756E] line-through ml-1.5">
                      {formatINR(srv.originalPrice)}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => addToBasket(srv.id)}
                  aria-label={`Add ${srv.name} to basket`}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#E8F3E9] hover:bg-[#064C32] text-[#064C32] hover:text-white text-xs font-bold inline-flex items-center gap-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Recommended Professionals & Trending Services */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#17251E]">Recommended Professionals</h2>
            <span className="text-xs text-[#69756E]">KYC Verified</span>
          </div>
          <div className="space-y-2.5">
            {topPros.map((pro) => (
              <div
                key={pro.id}
                className="rounded-2xl bg-white border border-[#E8ECE8] p-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-[#064C32] text-white font-bold text-sm flex items-center justify-center shrink-0">
                    {pro.avatarInitials}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-bold text-[#17251E] truncate">{pro.name}</p>
                      <ShieldCheck className="w-4 h-4 text-[#087A48] shrink-0" />
                    </div>
                    <p className="text-xs text-[#69756E] truncate">{pro.primarySkill}</p>
                    <p className="text-[11px] text-[#69756E] tabular-nums mt-0.5">
                      {pro.rating}★ · {pro.jobsCompleted} jobs · {pro.area}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectCategory(pro.categoryIds[0])}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#064C32] text-[#064C32] hover:bg-[#E8F3E9] text-xs font-bold shrink-0 transition-colors"
                >
                  Book
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#17251E] inline-flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-[#F47721]" />
              Trending in Delhi NCR
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {trendingServices.map((srv) => (
              <button
                key={srv.id}
                type="button"
                onClick={() => onOpenService(srv)}
                className="text-left rounded-2xl bg-white border border-[#E8ECE8] hover:border-[#064C32]/40 p-3.5 flex flex-col justify-between gap-2 transition-colors"
              >
                <div>
                  <p className="text-[11px] font-medium text-[#087A48]">{srv.subcategory}</p>
                  <p className="text-sm font-bold text-[#17251E] mt-0.5 line-clamp-1">{srv.name}</p>
                  <p className="text-xs text-[#69756E] mt-0.5 line-clamp-1">{srv.tagline}</p>
                </div>
                <div className="flex items-center justify-between text-xs pt-1 border-t border-[#F2F4F2]">
                  <span className="font-bold text-[#064C32] tabular-nums">{formatINR(srv.price)}</span>
                  <span className="text-[#69756E] inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {srv.duration}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Special Offers & Recently Booked */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-[#17251E]">Special Offers</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {AVAILABLE_COUPONS.map((coupon) => (
            <div
              key={coupon.code}
              className="rounded-2xl bg-[#FFF9EF] border border-[#E8ECE8] p-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-mono font-bold text-[#F47721] inline-flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5" />
                  {coupon.code}
                </p>
                <p className="text-sm font-bold text-[#17251E] mt-0.5">{coupon.title}</p>
                <p className="text-xs text-[#69756E] mt-0.5">{coupon.description}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(coupon.code).catch(() => {});
                  showToast(`Code ${coupon.code} ready — apply in Basket`);
                }}
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#E8ECE8] hover:border-[#064C32] text-xs font-bold text-[#064C32] shrink-0"
              >
                Copy
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Recently Booked & WORKIT Benefits */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {recentCompleted.length > 0 && (
          <div className="lg:col-span-5 rounded-2xl bg-white border border-[#E8ECE8] p-4 space-y-3">
            <h2 className="text-sm font-bold text-[#17251E]">Recently Booked</h2>
            {recentCompleted.map((bk) => (
              <div
                key={bk.id}
                className="flex items-center justify-between gap-3 py-2 border-t border-[#F0F3F0] first:border-t-0"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#17251E] truncate">
                    {bk.items[0]?.name}
                  </p>
                  <p className="text-xs text-[#69756E]">
                    {bk.scheduledDate} · {formatINR(bk.total)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (bk.items[0]) {
                      addToBasket(bk.items[0].serviceId);
                      onOpenBasket();
                    }
                  }}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#E8F3E9] text-[#064C32] text-xs font-bold shrink-0"
                >
                  Rebook
                </button>
              </div>
            ))}
          </div>
        )}

        <div
          className={`${
            recentCompleted.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'
          } rounded-2xl bg-[#E8F3E9]/70 border border-[#D8E7DA] p-4 sm:p-5`}
        >
          <h2 className="text-sm font-bold text-[#064C32]">Why Delhi NCR Trusts WORKIT</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
            <div>
              <p className="text-xs font-bold text-[#17251E]">KYC Verified</p>
              <p className="text-[11px] text-[#69756E] mt-0.5">Police & trade-checked pros</p>
            </div>
            <div>
              <p className="text-xs font-bold text-[#17251E]">Upfront ₹ Rates</p>
              <p className="text-[11px] text-[#69756E] mt-0.5">Zero hidden visit fees</p>
            </div>
            <div>
              <p className="text-xs font-bold text-[#17251E]">Bundle Savings</p>
              <p className="text-[11px] text-[#69756E] mt-0.5">Save ₹100 on 2+ tasks</p>
            </div>
            <div>
              <p className="text-xs font-bold text-[#17251E]">30-Day Cover</p>
              <p className="text-[11px] text-[#69756E] mt-0.5">WORKIT workmanship guarantee</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
