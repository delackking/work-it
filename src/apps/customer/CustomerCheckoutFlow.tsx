import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  CreditCard,
  Landmark,
  MapPin,
  Minus,
  Plus,
  Repeat,
  ShoppingBasket,
  Smartphone,
  Tag,
  Trash2,
  Wallet,
  Zap,
} from 'lucide-react';
import { ServiceVisual } from '../../components/common/ServiceVisual';
import { useWorkit } from '../../context/WorkitContext';
import type { Booking, BookingMode, PaymentMethod } from '../../types/workit';
import {
  AVAILABLE_COUPONS,
  calculateBasketPricing,
  formatINR,
} from '../../utils/pricing';

interface CustomerCheckoutFlowProps {
  onBrowseServices: () => void;
  onTrackBooking: (bookingId: string) => void;
  onViewBookings: () => void;
}

const DATE_OPTIONS = [
  { label: 'Today', sub: '05 Dec' },
  { label: 'Tomorrow', sub: '06 Dec' },
  { label: 'Mon', sub: '07 Dec' },
  { label: 'Tue', sub: '08 Dec' },
  { label: 'Wed', sub: '09 Dec' },
];

const TIME_SLOTS = [
  { label: '08:00 AM – 09:30 AM', period: 'Morning', available: false },
  { label: '10:00 AM – 11:30 AM', period: 'Morning', available: true },
  { label: '12:00 PM – 01:30 PM', period: 'Afternoon', available: true },
  { label: '02:30 PM – 04:00 PM', period: 'Afternoon', available: false },
  { label: '05:00 PM – 06:30 PM', period: 'Evening', available: true },
  { label: '07:00 PM – 08:30 PM', period: 'Evening', available: true },
];

export const CustomerCheckoutFlow: React.FC<CustomerCheckoutFlowProps> = ({
  onBrowseServices,
  onTrackBooking,
  onViewBookings,
}) => {
  const {
    basket,
    services,
    settings,
    activeCustomer,
    updateBasketQty,
    removeFromBasket,
    createBooking,
    addToBasket,
  } = useWorkit();

  const [step, setStep] = useState<'basket' | 'schedule' | 'payment' | 'confirmed'>('basket');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCode, setAppliedCode] = useState('');

  // Scheduling state
  const [mode, setMode] = useState<BookingMode>('asap');
  const [repeatFreq, setRepeatFreq] = useState<'Weekly' | 'Bi-Weekly' | 'Monthly'>('Weekly');
  const [selectedDate, setSelectedDate] = useState('Today (05 Dec)');
  const [selectedSlot, setSelectedSlot] = useState('10:00 AM – 11:30 AM');
  const [selectedAddressId, setSelectedAddressId] = useState(
    activeCustomer.addresses[0]?.id ?? 'addr-1'
  );
  const [instructions, setInstructions] = useState('');

  // Payment state
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [upiId, setUpiId] = useState('ansh.raj@okhdfcbank');
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const pricing = useMemo(
    () =>
      calculateBasketPricing(basket, services, appliedCode, {
        bundleDiscountAmount: settings.bundleDiscountAmount,
        bundleMinServices: settings.bundleMinItems,
        convenienceFee: settings.convenienceFee,
      }),
    [basket, services, appliedCode, settings]
  );

  const basketRows = useMemo(
    () =>
      basket
        .map((item) => {
          const service = services.find((s) => s.id === item.serviceId);
          return service ? { ...item, service } : null;
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    [basket, services]
  );

  const selectedAddress =
    activeCustomer.addresses.find((a) => a.id === selectedAddressId) ??
    activeCustomer.addresses[0];

  const handleApplyCoupon = (codeToApply?: string) => {
    const code = (codeToApply ?? couponInput).trim().toUpperCase();
    setCouponInput(code);
    setAppliedCode(code);
  };

  const handleConfirmPayment = () => {
    setPaymentError(null);
    setIsProcessing(true);
    window.setTimeout(() => {
      setIsProcessing(false);
      if (simulateFailure) {
        setPaymentError(
          'Simulated payment gateway decline (Bank timeout). Disable failure simulation or retry with UPI/COD.'
        );
        return;
      }
      const booking = createBooking({
        mode,
        repeatFrequency: mode === 'repeat' ? repeatFreq : undefined,
        scheduledDate: mode === 'asap' ? 'Today' : selectedDate,
        scheduledSlot: mode === 'asap' ? 'ASAP (~30 mins)' : selectedSlot,
        address: selectedAddress
          ? `${selectedAddress.line1}, ${selectedAddress.area}`
          : activeCustomer.activeArea,
        area: selectedAddress?.area ?? activeCustomer.activeArea,
        instructions,
        paymentMethod,
        couponCode: pricing.appliedCoupon?.code,
      });
      setConfirmedBooking(booking);
      setStep('confirmed');
    }, 550);
  };

  // STEP 4: BOOKING CONFIRMATION
  if (step === 'confirmed' && confirmedBooking) {
    return (
      <div className="max-w-lg mx-auto py-4 pb-8 space-y-5">
        <div className="rounded-3xl bg-white border border-[#E8ECE8] p-6 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#E8F3E9] text-[#087A48] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold text-[#087A48]">Booking Confirmed</p>
            <h1 className="text-2xl font-extrabold text-[#17251E]">You're all set!</h1>
            <p className="text-xs text-[#69756E]">
              Reference{' '}
              <span className="font-mono font-bold text-[#17251E]">
                {confirmedBooking.reference}
              </span>
            </p>
          </div>

          <div className="rounded-2xl bg-[#F6F8F6] border border-[#E8ECE8] p-4 text-left space-y-2.5 text-xs">
            <div className="flex justify-between gap-2">
              <span className="text-[#69756E]">Services</span>
              <span className="font-bold text-[#17251E] text-right">
                {confirmedBooking.items.map((i) => i.name).join(', ')}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#69756E]">Schedule</span>
              <span className="font-semibold text-[#17251E]">
                {confirmedBooking.scheduledDate} · {confirmedBooking.scheduledSlot}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#69756E]">Estimated Arrival</span>
              <span className="font-semibold text-[#087A48]">
                ~{confirmedBooking.etaMinutes ?? 30} mins (simulated)
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#69756E]">Dispatch Status</span>
              <span className="font-semibold text-[#17251E]">
                {confirmedBooking.assignedPartnerName
                  ? `Routed to ${confirmedBooking.assignedPartnerName}`
                  : 'Queued in Admin Dispatch'}
              </span>
            </div>
            <div className="flex justify-between gap-2 pt-2 border-t border-[#E4EAE5]">
              <span className="text-[#69756E]">Payment</span>
              <span className="font-bold text-[#064C32] tabular-nums">
                {formatINR(confirmedBooking.total)} ({confirmedBooking.paymentStatus === 'paid' ? 'Paid' : 'COD'})
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => onTrackBooking(confirmedBooking.id)}
              className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[#064C32] hover:bg-[#087A48] text-white text-sm font-bold transition-colors"
            >
              Track Service
            </button>
            <button
              type="button"
              onClick={onViewBookings}
              className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[#E8ECE8] hover:border-[#064C32] text-[#17251E] text-sm font-bold transition-colors"
            >
              View All Bookings
            </button>
          </div>
        </div>
      </div>
    );
  }

  // EMPTY BASKET STATE
  if (basketRows.length === 0) {
    return (
      <div className="max-w-md mx-auto py-10 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-[#E8F3E9] text-[#064C32] flex items-center justify-center mx-auto">
          <ShoppingBasket className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-[#17251E]">Your Basket is Empty</h1>
          <p className="text-xs text-[#69756E] max-w-xs mx-auto">
            Add 2 or more everyday services together to unlock an instant ₹100 WORKIT bundle discount.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={onBrowseServices}
            className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#064C32] text-white text-sm font-bold"
          >
            Browse Services
          </button>
          <button
            type="button"
            onClick={() => {
              addToBasket('srv-laundry');
              addToBasket('srv-home-cleaning');
              addToBasket('srv-electrician');
            }}
            className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#FFF9EF] border border-[#F47721]/40 text-[#17251E] text-sm font-semibold"
          >
            Load Sample 3-Service Bundle
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-8">
      {/* Stepper Indicator */}
      <div className="flex items-center justify-between bg-white border border-[#E8ECE8] rounded-2xl px-4 py-3 text-xs font-semibold">
        {(['basket', 'schedule', 'payment'] as const).map((st, index) => {
          const labels = { basket: '1. Basket', schedule: '2. Schedule', payment: '3. Payment' };
          const active = step === st;
          const passed =
            (step === 'schedule' && index === 0) || (step === 'payment' && index < 2);
          return (
            <button
              key={st}
              type="button"
              onClick={() => {
                if (passed || active) setStep(st);
              }}
              className={`min-h-[34px] px-2 rounded-lg transition-colors ${
                active
                  ? 'text-[#064C32] font-bold bg-[#E8F3E9]'
                  : passed
                    ? 'text-[#087A48]'
                    : 'text-[#69756E]'
              }`}
            >
              {labels[st]}
            </button>
          );
        })}
      </div>

      {/* STEP 1: MULTI-SERVICE BASKET */}
      {step === 'basket' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-extrabold text-[#17251E]">
                Multi-Service Basket ({pricing.itemCount})
              </h1>
              <button
                type="button"
                onClick={onBrowseServices}
                className="text-xs font-bold text-[#087A48] hover:underline"
              >
                + Add another service
              </button>
            </div>

            {basketRows.map(({ service, quantity }) => (
              <div
                key={service.id}
                className="rounded-2xl bg-white border border-[#E8ECE8] p-3.5 flex items-center gap-3.5"
              >
                <ServiceVisual
                  imageUrl={service.imageUrl}
                  categoryId={service.categoryId}
                  alt={service.name}
                  className="w-16 h-16 rounded-xl shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-[#17251E] truncate">{service.name}</p>
                  <p className="text-xs text-[#69756E]">
                    {service.duration} · {formatINR(service.price)} / {service.unitLabel}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <div className="inline-flex items-center rounded-xl border border-[#DCE3DD] bg-[#FAFBF9]">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${service.name}`}
                        onClick={() => updateBasketQty(service.id, quantity - 1)}
                        className="w-9 h-9 flex items-center justify-center text-[#17251E] hover:bg-[#E8F3E9] rounded-l-xl"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-bold tabular-nums">{quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${service.name}`}
                        onClick={() => updateBasketQty(service.id, quantity + 1)}
                        className="w-9 h-9 flex items-center justify-center text-[#17251E] hover:bg-[#E8F3E9] rounded-r-xl"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-extrabold text-[#064C32] tabular-nums">
                        {formatINR(service.price * quantity)}
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove ${service.name}`}
                        onClick={() => removeFromBasket(service.id)}
                        className="w-9 h-9 flex items-center justify-center rounded-xl text-[#69756E] hover:text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Bundle Nudge */}
            <div
              className={`rounded-2xl p-4 text-xs border ${
                pricing.bundleDiscount > 0
                  ? 'bg-[#E8F3E9] border-[#087A48]/30 text-[#064C32]'
                  : 'bg-[#FFF9EF] border-[#F47721]/30 text-[#17251E]'
              }`}
            >
              {pricing.bundleDiscount > 0 ? (
                <p className="font-bold">
                  Multi-Service Bundle Applied: You saved {formatINR(pricing.bundleDiscount)} by
                  combining {pricing.distinctServices} services in one booking!
                </p>
              ) : (
                <p>
                  Add <strong>1 more distinct service</strong> (like Laundry or Electrical Visit) to
                  automatically unlock <strong>{formatINR(settings.bundleDiscountAmount)} bundle savings</strong>.
                </p>
              )}
            </div>
          </div>

          {/* Bill Summary & Coupon */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4 space-y-3">
              <p className="text-xs font-bold text-[#17251E] inline-flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-[#F47721]" />
                Apply Promo Coupon
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Enter SAVE100 or WORKIT50"
                  aria-label="Coupon code"
                  className="flex-1 min-h-[42px] px-3 rounded-xl border border-[#DCE3DD] text-xs font-mono font-semibold uppercase outline-none focus:border-[#064C32]"
                />
                <button
                  type="button"
                  onClick={() => handleApplyCoupon()}
                  className="min-h-[42px] px-4 rounded-xl bg-[#064C32] text-white text-xs font-bold shrink-0"
                >
                  Apply
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {AVAILABLE_COUPONS.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => handleApplyCoupon(c.code)}
                    className={`min-h-[32px] px-2.5 py-1 rounded-lg border text-[11px] font-mono font-bold transition-colors ${
                      appliedCode === c.code
                        ? 'bg-[#FFF9EF] border-[#F47721] text-[#F47721]'
                        : 'bg-[#FAFBF9] border-[#E8ECE8] text-[#17251E]'
                    }`}
                  >
                    {c.code}
                  </button>
                ))}
              </div>
              {pricing.couponError && (
                <p className="text-xs text-red-600">{pricing.couponError}</p>
              )}
              {pricing.appliedCoupon && (
                <p className="text-xs text-[#087A48] font-semibold">
                  {pricing.appliedCoupon.code} applied — saving {formatINR(pricing.couponDiscount)}!
                </p>
              )}
            </div>

            <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3 text-sm">
              <h2 className="text-base font-bold text-[#17251E]">Price Breakdown</h2>
              <div className="space-y-2 text-xs tabular-nums">
                <div className="flex justify-between text-[#69756E]">
                  <span>Services Subtotal</span>
                  <span className="font-semibold text-[#17251E]">{formatINR(pricing.subtotal)}</span>
                </div>
                {pricing.bundleDiscount > 0 && (
                  <div className="flex justify-between text-[#087A48] font-semibold">
                    <span>Multi-Service Bundle Discount</span>
                    <span>-{formatINR(pricing.bundleDiscount)}</span>
                  </div>
                )}
                {pricing.couponDiscount > 0 && (
                  <div className="flex justify-between text-[#087A48] font-semibold">
                    <span>Coupon ({pricing.appliedCoupon?.code})</span>
                    <span>-{formatINR(pricing.couponDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#69756E]">
                  <span>Safety & Platform Convenience Fee</span>
                  <span className="font-semibold text-[#17251E]">{formatINR(pricing.convenienceFee)}</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-[#E8ECE8] text-base font-extrabold text-[#17251E]">
                  <span>Final Total</span>
                  <span className="text-[#064C32]">{formatINR(pricing.total)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep('schedule')}
                className="w-full min-h-[48px] mt-2 rounded-xl bg-[#F47721] hover:bg-[#E06614] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
              >
                Select Time & Pay
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: BOOKING & SCHEDULING */}
      {step === 'schedule' && (
        <div className="max-w-2xl mx-auto space-y-5">
          <button
            type="button"
            onClick={() => setStep('basket')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#064C32]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Basket
          </button>

          <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-4">
            <h1 className="text-lg font-extrabold text-[#17251E]">Choose Booking Mode</h1>
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { id: 'asap', label: 'ASAP', sub: '~30 mins', Icon: Zap },
                  { id: 'schedule', label: 'Schedule', sub: 'Pick slot', Icon: Calendar },
                  { id: 'repeat', label: 'Repeat', sub: 'Recurring', Icon: Repeat },
                ] as const
              ).map(({ id, label, sub, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMode(id)}
                  className={`min-h-[72px] p-3 rounded-2xl border text-left transition-colors ${
                    mode === id
                      ? 'bg-[#E8F3E9] border-[#064C32] text-[#064C32]'
                      : 'bg-white border-[#E8ECE8] text-[#17251E]'
                  }`}
                >
                  <Icon className="w-4 h-4 mb-1.5" />
                  <p className="text-xs font-bold">{label}</p>
                  <p className="text-[11px] text-[#69756E]">{sub}</p>
                </button>
              ))}
            </div>

            {mode === 'repeat' && (
              <div className="space-y-2 pt-1">
                <p className="text-xs font-bold text-[#17251E]">Repeat Frequency</p>
                <div className="flex gap-2">
                  {(['Weekly', 'Bi-Weekly', 'Monthly'] as const).map((freq) => (
                    <button
                      key={freq}
                      type="button"
                      onClick={() => setRepeatFreq(freq)}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border ${
                        repeatFreq === freq
                          ? 'bg-[#064C32] text-white border-[#064C32]'
                          : 'bg-white text-[#17251E] border-[#E8ECE8]'
                      }`}
                    >
                      {freq}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {mode !== 'asap' && (
              <>
                <div className="space-y-2 pt-2">
                  <p className="text-xs font-bold text-[#17251E]">Select Date</p>
                  <div className="flex gap-2 overflow-x-auto no-scrollbar">
                    {DATE_OPTIONS.map((d) => {
                      const val = `${d.label} (${d.sub})`;
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setSelectedDate(val)}
                          className={`min-h-[58px] min-w-[78px] px-3 py-2 rounded-xl border text-center shrink-0 transition-colors ${
                            selectedDate === val
                              ? 'bg-[#064C32] text-white border-[#064C32]'
                              : 'bg-white text-[#17251E] border-[#E8ECE8]'
                          }`}
                        >
                          <p className="text-xs font-bold">{d.label}</p>
                          <p className="text-[11px] opacity-80">{d.sub}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <p className="text-xs font-bold text-[#17251E]">Available Time Slots</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {TIME_SLOTS.map((slot) => (
                      <button
                        key={slot.label}
                        type="button"
                        disabled={!slot.available}
                        onClick={() => setSelectedSlot(slot.label)}
                        className={`min-h-[46px] px-3.5 py-2 rounded-xl border text-left flex items-center justify-between text-xs transition-colors ${
                          !slot.available
                            ? 'bg-[#F4F5F4] border-[#E8ECE8] text-[#9BA59F] cursor-not-allowed line-through'
                            : selectedSlot === slot.label
                              ? 'bg-[#E8F3E9] border-[#064C32] text-[#064C32] font-bold'
                              : 'bg-white border-[#E8ECE8] text-[#17251E]'
                        }`}
                      >
                        <span>{slot.label}</span>
                        <span className="text-[11px]">
                          {slot.available ? slot.period : 'Full'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Service Address */}
            <div className="space-y-2 pt-3 border-t border-[#E8ECE8]">
              <p className="text-xs font-bold text-[#17251E] inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#F47721]" />
                Service Address
              </p>
              <div className="space-y-2">
                {activeCustomer.addresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => setSelectedAddressId(addr.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-colors ${
                      selectedAddressId === addr.id
                        ? 'bg-[#E8F3E9]/70 border-[#064C32]'
                        : 'bg-white border-[#E8ECE8]'
                    }`}
                  >
                    <p className="text-xs font-bold text-[#17251E]">{addr.label}</p>
                    <p className="text-xs text-[#69756E] mt-0.5">
                      {addr.line1}, {addr.area} – {addr.pincode}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Special Instructions */}
            <div className="space-y-1.5">
              <label htmlFor="booking-notes" className="block text-xs font-bold text-[#17251E]">
                Special Instructions (Optional)
              </label>
              <textarea
                id="booking-notes"
                rows={2}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Gate code, parking tip, or specific appliance model..."
                className="w-full p-3 rounded-xl border border-[#DCE3DD] text-xs outline-none focus:border-[#064C32]"
              />
            </div>

            <button
              type="button"
              onClick={() => setStep('payment')}
              className="w-full min-h-[48px] rounded-xl bg-[#064C32] hover:bg-[#087A48] text-white text-sm font-bold inline-flex items-center justify-center gap-2"
            >
              Proceed to Payment ({formatINR(pricing.total)})
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: CHECKOUT & PAYMENT */}
      {step === 'payment' && (
        <div className="max-w-2xl mx-auto space-y-4">
          <button
            type="button"
            onClick={() => setStep('schedule')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#064C32]"
          >
            <ArrowLeft className="w-4 h-4" />
            Edit Schedule
          </button>

          <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-4">
            <h1 className="text-lg font-extrabold text-[#17251E]">Checkout & Payment</h1>

            {/* Booking Summary */}
            <div className="rounded-xl bg-[#F6F8F6] border border-[#E8ECE8] p-3.5 space-y-1.5 text-xs">
              <p className="font-bold text-[#17251E]">
                {basketRows.map((r) => `${r.service.name} ×${r.quantity}`).join(' + ')}
              </p>
              <p className="text-[#69756E]">
                {mode === 'asap'
                  ? 'ASAP Dispatch (~30 mins)'
                  : `${selectedDate} · ${selectedSlot}${mode === 'repeat' ? ` (${repeatFreq})` : ''}`}
              </p>
              <p className="text-[#69756E]">
                {selectedAddress?.line1}, {selectedAddress?.area}
              </p>
              <p className="font-extrabold text-[#064C32] pt-1 tabular-nums">
                Payable Total: {formatINR(pricing.total)}
                {pricing.totalSavings > 0 && ` (Saved ${formatINR(pricing.totalSavings)})`}
              </p>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#17251E]">Select Payment Method (Simulated)</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(
                  [
                    { id: 'upi', label: 'UPI (GPay / PhonePe)', Icon: Smartphone },
                    { id: 'card', label: 'Credit / Debit Card', Icon: CreditCard },
                    { id: 'netbanking', label: 'Net Banking', Icon: Landmark },
                    { id: 'cod', label: 'Cash on Delivery', Icon: Wallet },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPaymentMethod(id)}
                    className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border flex items-center gap-2.5 text-xs font-bold transition-colors ${
                      paymentMethod === id
                        ? 'bg-[#E8F3E9] border-[#064C32] text-[#064C32]'
                        : 'bg-white border-[#E8ECE8] text-[#17251E]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {paymentMethod === 'upi' && (
              <div>
                <label htmlFor="upi-input" className="block text-xs font-semibold text-[#17251E] mb-1">
                  UPI ID (Demo)
                </label>
                <input
                  id="upi-input"
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#DCE3DD] text-xs font-mono outline-none focus:border-[#064C32]"
                />
              </div>
            )}

            {/* Prototype Payment Failure Simulation Toggle */}
            <label className="flex items-center justify-between gap-3 rounded-xl bg-[#FFF9EF] border border-[#E8ECE8] px-3.5 py-2.5 cursor-pointer">
              <span className="text-xs text-[#69756E]">
                Demo test toggle: simulate payment gateway failure
              </span>
              <input
                type="checkbox"
                checked={simulateFailure}
                onChange={(e) => {
                  setSimulateFailure(e.target.checked);
                  setPaymentError(null);
                }}
                className="w-4 h-4 accent-[#F47721]"
              />
            </label>

            {paymentError && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3 flex items-start gap-2 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{paymentError}</span>
              </div>
            )}

            <button
              type="button"
              disabled={isProcessing}
              onClick={handleConfirmPayment}
              className="w-full min-h-[50px] rounded-xl bg-[#F47721] hover:bg-[#E06614] disabled:opacity-60 text-white text-sm font-bold transition-colors"
            >
              {isProcessing
                ? 'Processing Simulated Payment...'
                : paymentMethod === 'cod'
                  ? `Confirm Booking (${formatINR(pricing.total)} COD)`
                  : `Pay ${formatINR(pricing.total)} Now`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
