import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Clock,
  Info,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import { ServiceVisual } from '../../components/common/ServiceVisual';
import { useWorkit } from '../../context/WorkitContext';
import type { FulfilmentModel, ServiceCategoryId, ServiceItem } from '../../types/workit';
import { formatINR } from '../../utils/pricing';

interface CustomerDiscoveryProps {
  initialCategory: ServiceCategoryId | 'all';
  initialQuery: string;
  selectedService: ServiceItem | null;
  onSelectService: (service: ServiceItem | null) => void;
  onBookNow: (service: ServiceItem) => void;
}

const FULFILMENT_LABEL: Record<FulfilmentModel, string> = {
  'on-site': 'On-Site Pro Visit',
  'managed-service': 'Managed Pickup & Return',
  'managed-asset': 'Managed Asset Care',
};

export const CustomerDiscovery: React.FC<CustomerDiscoveryProps> = ({
  initialCategory,
  initialQuery,
  selectedService,
  onSelectService,
  onBookNow,
}) => {
  const { categories, services, reviews, addToBasket, activeCustomer } = useWorkit();

  const [categoryFilter, setCategoryFilter] = useState<ServiceCategoryId | 'all'>(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<'recommended' | 'price-asc' | 'price-desc' | 'rating'>('recommended');
  const [maxPrice, setMaxPrice] = useState<number>(1500);
  const [minRating, setMinRating] = useState<number>(0);
  const [modelFilter, setModelFilter] = useState<FulfilmentModel | 'all'>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Sync external initial filters when changed
  React.useEffect(() => {
    setCategoryFilter(initialCategory);
  }, [initialCategory]);

  React.useEffect(() => {
    setSearchQuery(initialQuery);
  }, [initialQuery]);

  const subcategories = useMemo(() => {
    const relevant =
      categoryFilter === 'all'
        ? services
        : services.filter((s) => s.categoryId === categoryFilter);
    return Array.from(new Set(relevant.map((s) => s.subcategory)));
  }, [services, categoryFilter]);

  const [subcatFilter, setSubcatFilter] = useState<string>('all');

  React.useEffect(() => {
    setSubcatFilter('all');
  }, [categoryFilter]);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = services.filter((s) => {
      if (!s.available) return false;
      if (categoryFilter !== 'all' && s.categoryId !== categoryFilter) return false;
      if (subcatFilter !== 'all' && s.subcategory !== subcatFilter) return false;
      if (modelFilter !== 'all' && s.fulfilmentModel !== modelFilter) return false;
      if (s.price > maxPrice) return false;
      if (s.rating < minRating) return false;
      if (
        q &&
        !s.name.toLowerCase().includes(q) &&
        !s.subcategory.toLowerCase().includes(q) &&
        !s.description.toLowerCase().includes(q) &&
        !s.tagline.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    return [...list].sort((a, b) => Number(Boolean(b.popular)) - Number(Boolean(a.popular)));
  }, [services, categoryFilter, subcatFilter, modelFilter, maxPrice, minRating, searchQuery, sortBy]);

  // SERVICE DETAIL VIEW
  if (selectedService) {
    const serviceReviews = reviews.filter((r) => r.serviceId === selectedService.id);
    return (
      <div className="space-y-5 pb-8">
        <button
          type="button"
          onClick={() => onSelectService(null)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#064C32] hover:text-[#087A48] min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Services
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-3xl overflow-hidden border border-[#E8ECE8] bg-white">
              <ServiceVisual
                imageUrl={selectedService.imageUrl}
                categoryId={selectedService.categoryId}
                alt={selectedService.name}
                className="w-full h-56 sm:h-72"
              />
              <div className="p-5 space-y-3">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#69756E]">
                  <span className="font-semibold text-[#087A48] inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    WORKIT Verified
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{FULFILMENT_LABEL[selectedService.fulfilmentModel]}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[#17251E] font-semibold tabular-nums">
                    <Star className="w-3.5 h-3.5 text-[#F47721] fill-[#F47721]" />
                    {selectedService.rating} ({selectedService.reviewCount} reviews)
                  </span>
                </div>

                <h1 className="text-xl sm:text-2xl font-extrabold text-[#17251E]">
                  {selectedService.name}
                </h1>
                <p className="text-sm text-[#69756E] leading-relaxed">
                  {selectedService.description}
                </p>

                <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-[#E8ECE8]">
                  <div className="rounded-xl bg-[#F6F8F6] p-3">
                    <p className="text-[11px] text-[#69756E]">Duration</p>
                    <p className="text-xs font-bold text-[#17251E] mt-0.5 inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#087A48]" />
                      {selectedService.duration}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F6F8F6] p-3">
                    <p className="text-[11px] text-[#69756E]">Coverage</p>
                    <p className="text-xs font-bold text-[#17251E] mt-0.5 inline-flex items-center gap-1 truncate">
                      <MapPin className="w-3.5 h-3.5 text-[#F47721] shrink-0" />
                      {activeCustomer.activeArea.split(',')[0]}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F6F8F6] p-3">
                    <p className="text-[11px] text-[#69756E]">Assurance</p>
                    <p className="text-xs font-bold text-[#17251E] mt-0.5">30-Day Cover</p>
                  </div>
                </div>
              </div>
            </div>

            {/* What's Included & Additional Charges */}
            <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-4">
              <div>
                <h2 className="text-base font-bold text-[#17251E]">What's included</h2>
                <ul className="mt-2.5 space-y-2">
                  {selectedService.whatsIncluded.map((item) => (
                    <li key={item} className="text-sm text-[#17251E] flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#087A48] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {selectedService.additionalCharges.length > 0 && (
                <div className="pt-3.5 border-t border-[#E8ECE8]">
                  <h3 className="text-sm font-bold text-[#17251E]">Additional charges (if applicable)</h3>
                  <ul className="mt-2 space-y-1.5">
                    {selectedService.additionalCharges.map((item) => (
                      <li key={item} className="text-xs text-[#69756E] flex items-start gap-2">
                        <Info className="w-3.5 h-3.5 text-[#69756E] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-3.5 border-t border-[#E8ECE8]">
                <h3 className="text-sm font-bold text-[#17251E]">Cancellation policy</h3>
                <p className="text-xs text-[#69756E] mt-1 leading-relaxed">
                  {selectedService.cancellationPolicy}
                </p>
              </div>
            </div>

            {/* FAQs */}
            {selectedService.faqs.length > 0 && (
              <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3">
                <h2 className="text-base font-bold text-[#17251E]">Frequently Asked Questions</h2>
                <div className="divide-y divide-[#E8ECE8]">
                  {selectedService.faqs.map((faq, idx) => {
                    const isOpen = openFaqIdx === idx;
                    return (
                      <div key={faq.question} className="py-2.5">
                        <button
                          type="button"
                          onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                          aria-expanded={isOpen}
                          className="w-full flex items-center justify-between gap-3 text-left min-h-[40px]"
                        >
                          <span className="text-sm font-semibold text-[#17251E]">{faq.question}</span>
                          <ChevronDown
                            className={`w-4 h-4 text-[#69756E] shrink-0 transition-transform ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <p className="text-xs text-[#69756E] mt-1.5 leading-relaxed">{faq.answer}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right Booking Sticky Card + Reviews */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-4 lg:sticky lg:top-20">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs text-[#69756E]">Starting price ({selectedService.unitLabel})</p>
                  <div className="flex items-baseline gap-2 mt-0.5 tabular-nums">
                    <span className="text-2xl font-extrabold text-[#064C32]">
                      {formatINR(selectedService.price)}
                    </span>
                    {selectedService.originalPrice && (
                      <span className="text-sm text-[#69756E] line-through">
                        {formatINR(selectedService.originalPrice)}
                      </span>
                    )}
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#F47721]">
                  Bundle & save ₹100
                </span>
              </div>

              <div className="rounded-xl bg-[#FFF9EF] border border-[#E8ECE8] p-3 text-xs text-[#17251E] space-y-1">
                <p className="font-semibold text-[#064C32]">Available Booking Modes</p>
                <p className="text-[#69756E]">ASAP (~30 mins) · Scheduled Slot · Repeat Weekly/Monthly</p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => addToBasket(selectedService.id)}
                  className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[#064C32] text-[#064C32] hover:bg-[#E8F3E9] text-sm font-bold transition-colors"
                >
                  Add to Basket
                </button>
                <button
                  type="button"
                  onClick={() => onBookNow(selectedService)}
                  className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[#F47721] hover:bg-[#E06614] text-white text-sm font-bold transition-colors"
                >
                  Book Now
                </button>
              </div>
            </div>

            {/* Customer Reviews */}
            <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#17251E]">Verified Reviews</h2>
                <span className="text-xs font-bold text-[#064C32] tabular-nums">
                  {selectedService.rating}★ avg
                </span>
              </div>
              {serviceReviews.length === 0 ? (
                <p className="text-xs text-[#69756E]">
                  Rated {selectedService.rating}★ across {selectedService.reviewCount} Delhi NCR bookings.
                </p>
              ) : (
                <div className="space-y-3">
                  {serviceReviews.map((rev) => (
                    <div key={rev.id} className="pt-3 border-t border-[#F0F3F0] first:pt-0 first:border-t-0">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#17251E]">{rev.customerName}</span>
                        <span className="text-[#F47721] font-bold tabular-nums">{rev.rating}.0 ★</span>
                      </div>
                      <p className="text-xs text-[#69756E] mt-1 leading-relaxed">{rev.comment}</p>
                      <p className="text-[11px] text-[#69756E]/80 mt-1">{rev.createdAt}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // SERVICE CATALOG & FILTERS VIEW
  return (
    <div className="space-y-4 pb-8">
      {/* Search + Filter Trigger */}
      <div className="flex items-center gap-2">
        <div className="flex-1 flex items-center gap-2 bg-white border border-[#E2E8E3] focus-within:border-[#064C32] rounded-xl px-3 py-1.5">
          <Search className="w-4 h-4 text-[#69756E] shrink-0" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search electrician, laundry, car wash..."
            aria-label="Search services"
            className="flex-1 bg-transparent text-sm text-[#17251E] outline-none min-h-[38px]"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          aria-expanded={showFilters}
          className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors ${
            showFilters
              ? 'bg-[#064C32] text-white border-[#064C32]'
              : 'bg-white text-[#17251E] border-[#E2E8E3]'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
        </button>
      </div>

      {/* Category Horizontal Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        <button
          type="button"
          onClick={() => setCategoryFilter('all')}
          className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
            categoryFilter === 'all'
              ? 'bg-[#064C32] text-white'
              : 'bg-white border border-[#E8ECE8] text-[#17251E]'
          }`}
        >
          All Services
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategoryFilter(cat.id)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              categoryFilter === cat.id
                ? 'bg-[#064C32] text-white'
                : 'bg-white border border-[#E8ECE8] text-[#17251E]'
            }`}
          >
            {cat.shortName}
          </button>
        ))}
      </div>

      {/* Subcategories if a specific category is selected */}
      {categoryFilter !== 'all' && subcategories.length > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setSubcatFilter('all')}
            className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 ${
              subcatFilter === 'all' ? 'bg-[#E8F3E9] text-[#064C32] font-bold' : 'text-[#69756E] bg-white'
            }`}
          >
            All Subcategories
          </button>
          {subcategories.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSubcatFilter(sub)}
              className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 ${
                subcatFilter === sub ? 'bg-[#E8F3E9] text-[#064C32] font-bold' : 'text-[#69756E] bg-white'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      {/* Collapsible Filter Panel */}
      {showFilters && (
        <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4 grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label htmlFor="sort-select" className="block text-xs font-semibold text-[#17251E] mb-1">
              Sort By
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full min-h-[40px] rounded-xl border border-[#DCE3DD] px-2.5 text-xs bg-white"
            >
              <option value="recommended">Recommended</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
          <div>
            <label htmlFor="model-select" className="block text-xs font-semibold text-[#17251E] mb-1">
              Fulfilment Model
            </label>
            <select
              id="model-select"
              value={modelFilter}
              onChange={(e) => setModelFilter(e.target.value as FulfilmentModel | 'all')}
              className="w-full min-h-[40px] rounded-xl border border-[#DCE3DD] px-2.5 text-xs bg-white"
            >
              <option value="all">All Models</option>
              <option value="on-site">On-Site Pro</option>
              <option value="managed-service">Managed Pickup & Return</option>
              <option value="managed-asset">Managed Asset Care</option>
            </select>
          </div>
          <div>
            <label htmlFor="price-range" className="block text-xs font-semibold text-[#17251E] mb-1 tabular-nums">
              Max Price: {formatINR(maxPrice)}
            </label>
            <input
              id="price-range"
              type="range"
              min={100}
              max={1500}
              step={50}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#064C32] mt-2"
            />
          </div>
          <div>
            <label htmlFor="rating-select" className="block text-xs font-semibold text-[#17251E] mb-1">
              Minimum Rating
            </label>
            <select
              id="rating-select"
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="w-full min-h-[40px] rounded-xl border border-[#DCE3DD] px-2.5 text-xs bg-white"
            >
              <option value={0}>Any Rating</option>
              <option value={4.7}>4.7★ & above</option>
              <option value={4.8}>4.8★ & above</option>
              <option value={4.9}>4.9★ only</option>
            </select>
          </div>
        </div>
      )}

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-[#69756E]">
        <span>
          Showing <strong className="text-[#17251E] tabular-nums">{filteredServices.length}</strong> services in{' '}
          <strong className="text-[#17251E]">{activeCustomer.activeArea}</strong>
        </span>
        {(categoryFilter !== 'all' || searchQuery || modelFilter !== 'all' || maxPrice < 1500) && (
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('all');
              setSubcatFilter('all');
              setSearchQuery('');
              setModelFilter('all');
              setMaxPrice(1500);
              setMinRating(0);
            }}
            className="font-semibold text-[#F47721] hover:underline"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Empty State */}
      {filteredServices.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E8ECE8] p-8 text-center space-y-2">
          <p className="text-base font-bold text-[#17251E]">No matching services found</p>
          <p className="text-xs text-[#69756E]">
            Try broadening your price ceiling or clearing your search query.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('all');
              setSearchQuery('');
              setMaxPrice(1500);
              setMinRating(0);
              setModelFilter('all');
            }}
            className="mt-2 min-h-[40px] px-4 py-2 rounded-xl bg-[#064C32] text-white text-xs font-bold"
          >
            Show All Services
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredServices.map((srv) => (
            <article
              key={srv.id}
              className="rounded-2xl bg-white border border-[#E8ECE8] overflow-hidden flex flex-col justify-between hover:border-[#064C32]/40 transition-colors"
            >
              <button
                type="button"
                onClick={() => onSelectService(srv)}
                className="text-left block w-full"
              >
                <ServiceVisual
                  imageUrl={srv.imageUrl}
                  categoryId={srv.categoryId}
                  alt={srv.name}
                  className="w-full h-36"
                />
                <div className="p-4 pb-2 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#69756E]">
                    <span className="truncate font-medium text-[#087A48]">{srv.subcategory}</span>
                    <span className="inline-flex items-center gap-1 font-bold text-[#17251E] tabular-nums shrink-0">
                      <Star className="w-3.5 h-3.5 text-[#F47721] fill-[#F47721]" />
                      {srv.rating}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#17251E] line-clamp-1">{srv.name}</h3>
                  <p className="text-xs text-[#69756E] line-clamp-2 leading-relaxed">{srv.tagline}</p>
                  <p className="text-[11px] text-[#69756E] pt-1">
                    {FULFILMENT_LABEL[srv.fulfilmentModel]} · {srv.duration}
                  </p>
                </div>
              </button>

              <div className="px-4 pb-4 pt-2.5 flex items-center justify-between gap-2 border-t border-[#F0F3F0]">
                <div className="tabular-nums">
                  <span className="text-base font-extrabold text-[#064C32]">
                    {formatINR(srv.price)}
                  </span>
                  <span className="text-[11px] text-[#69756E] ml-1">/{srv.unitLabel}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => addToBasket(srv.id)}
                    aria-label={`Add ${srv.name} to basket`}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#E8F3E9] hover:bg-[#064C32] text-[#064C32] hover:text-white text-xs font-bold inline-flex items-center gap-1 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => onBookNow(srv)}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#F47721] hover:bg-[#E06614] text-white text-xs font-bold transition-colors"
                  >
                    Book
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
