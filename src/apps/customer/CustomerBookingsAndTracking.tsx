import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Download,
  MessageSquare,
  Phone,
  Repeat,
  Send,
  Star,
  X,
} from 'lucide-react';
import { DelhiTrackingMap } from '../../components/maps/DelhiTrackingMap';
import { useWorkit } from '../../context/WorkitContext';
import type { Booking } from '../../types/workit';
import {
  formatINR,
  formatStatusLabel,
  getTrackingProgressIndex,
  getTrackingStages,
} from '../../utils/pricing';

interface CustomerBookingsAndTrackingProps {
  trackingBookingId: string | null;
  onSelectTrackingBooking: (bookingId: string | null) => void;
  onOpenBasket: () => void;
}

export const CustomerBookingsAndTracking: React.FC<CustomerBookingsAndTrackingProps> = ({
  trackingBookingId,
  onSelectTrackingBooking,
  onOpenBasket,
}) => {
  const {
    bookings,
    activeCustomer,
    cancelBooking,
    rescheduleBooking,
    submitReview,
    addToBasket,
    showToast,
    setActiveRole,
  } = useWorkit();

  const [tab, setTab] = useState<'active' | 'completed' | 'cancelled'>('active');
  const [rescheduleTarget, setRescheduleTarget] = useState<Booking | null>(null);
  const [newDate, setNewDate] = useState('Tomorrow (06 Dec)');
  const [newSlot, setNewSlot] = useState('05:00 PM – 06:30 PM');
  const [invoiceTarget, setInvoiceTarget] = useState<Booking | null>(null);
  const [reviewTarget, setReviewTarget] = useState<Booking | null>(null);
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [issueText, setIssueText] = useState('');
  const [showChat, setShowChat] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatLog, setChatLog] = useState<{ from: 'pro' | 'me'; text: string }[]>([
    { from: 'pro', text: 'Namaste! I have received your WORKIT booking and am preparing to head over.' },
  ]);

  const myBookings = useMemo(
    () => bookings.filter((b) => b.customerId === activeCustomer.id),
    [bookings, activeCustomer.id]
  );

  const filteredBookings = useMemo(() => {
    if (tab === 'active') {
      return myBookings.filter((b) => b.status !== 'completed' && b.status !== 'cancelled');
    }
    if (tab === 'completed') {
      return myBookings.filter((b) => b.status === 'completed');
    }
    return myBookings.filter((b) => b.status === 'cancelled');
  }, [myBookings, tab]);

  const trackingBooking = useMemo(
    () => bookings.find((b) => b.id === trackingBookingId) ?? null,
    [bookings, trackingBookingId]
  );

  // LIVE TRACKING VIEW
  if (trackingBooking) {
    const stages = getTrackingStages(trackingBooking.fulfilmentModel);
    const currentIdx = getTrackingProgressIndex(
      trackingBooking.fulfilmentModel,
      trackingBooking.status
    );
    const progressRatio = stages.length > 1 ? Math.max(0.1, currentIdx / (stages.length - 1)) : 0.5;
    const actorName =
      trackingBooking.assignedProName ??
      trackingBooking.assignedRunnerName ??
      trackingBooking.assignedPartnerName ??
      'WORKIT Dispatch Queue';

    return (
      <div className="space-y-4 pb-8">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onSelectTrackingBooking(null)}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#064C32] min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" />
            All Bookings
          </button>
          <span className="font-mono text-xs font-bold text-[#69756E]">
            {trackingBooking.reference}
          </span>
        </div>

        {/* Simulated Delhi NCR Route Map */}
        <DelhiTrackingMap
          area={trackingBooking.area}
          originLabel={
            trackingBooking.assignedPartnerName ?? 'WORKIT Sector Hub'
          }
          destinationLabel={trackingBooking.customerName}
          actorName={actorName}
          progressRatio={progressRatio}
          etaMinutes={trackingBooking.etaMinutes ?? 15}
          distanceKm={trackingBooking.distanceKm ?? 2.2}
        />

        {/* Assigned Actor Card + Contact/Chat */}
        <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#087A48]">
              {formatStatusLabel(trackingBooking.status)} · {trackingBooking.fulfilmentModel.replace('-', ' ')}
            </p>
            <h2 className="text-base font-bold text-[#17251E] mt-0.5">{actorName}</h2>
            <p className="text-xs text-[#69756E] mt-0.5">
              {trackingBooking.items.map((i) => i.name).join(', ')} · {formatINR(trackingBooking.total)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => showToast(`Simulated masked call placed to ${actorName}`, 'info')}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#E8F3E9] text-[#064C32] text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Phone className="w-4 h-4" />
              Call
            </button>
            <button
              type="button"
              onClick={() => setShowChat((v) => !v)}
              className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#E8ECE8] text-[#17251E] text-xs font-bold inline-flex items-center gap-1.5"
            >
              <MessageSquare className="w-4 h-4" />
              Chat
            </button>
          </div>
        </div>

        {/* Simulated Chat Drawer */}
        {showChat && (
          <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[#17251E]">Live Chat Simulation with {actorName}</p>
              <button
                type="button"
                onClick={() => setShowChat(false)}
                aria-label="Close chat"
                className="text-[#69756E] hover:text-[#17251E]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {chatLog.map((msg, i) => (
                <div
                  key={i}
                  className={`p-2.5 rounded-xl text-xs max-w-[85%] ${
                    msg.from === 'me'
                      ? 'ml-auto bg-[#064C32] text-white'
                      : 'bg-[#F3F6F4] text-[#17251E]'
                  }`}
                >
                  {msg.text}
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!chatInput.trim()) return;
                setChatLog((prev) => [
                  ...prev,
                  { from: 'me', text: chatInput.trim() },
                  { from: 'pro', text: 'Noted! See you shortly at your Sector address.' },
                ]);
                setChatInput('');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Type a quick note..."
                className="flex-1 min-h-[40px] px-3 rounded-xl border border-[#DCE3DD] text-xs outline-none"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="min-h-[40px] px-3.5 rounded-xl bg-[#064C32] text-white"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* Stage Timeline */}
        <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#17251E]">Live Fulfilment Timeline</h3>
            {trackingBooking.status !== 'completed' && trackingBooking.status !== 'cancelled' && (
              <button
                type="button"
                onClick={() => {
                  if (trackingBooking.fulfilmentModel === 'managed-service') {
                    setActiveRole('runner');
                  } else if (trackingBooking.assignedProId) {
                    setActiveRole('pro');
                  } else {
                    setActiveRole('admin');
                  }
                }}
                className="text-xs font-bold text-[#F47721] hover:underline"
              >
                Progress in {trackingBooking.fulfilmentModel === 'managed-service' ? 'Runner App' : trackingBooking.assignedProId ? 'Pro App' : 'Admin Dispatch'} →
              </button>
            )}
          </div>

          <ol className="space-y-3">
            {stages.map((st, idx) => {
              const done = idx <= currentIdx;
              const isCurrent = idx === currentIdx;
              return (
                <li key={st.status} className="flex items-start gap-3">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-[11px] font-bold ${
                      done
                        ? 'bg-[#087A48] text-white'
                        : 'bg-[#F0F3F0] text-[#69756E]'
                    }`}
                  >
                    {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-xs font-bold ${
                        isCurrent ? 'text-[#064C32]' : done ? 'text-[#17251E]' : 'text-[#69756E]'
                      }`}
                    >
                      {st.label}
                    </p>
                    <p className="text-[11px] text-[#69756E]">{st.description}</p>
                  </div>
                </li>
              );
            })}
          </ol>

          {trackingBooking.status === 'completed' && !trackingBooking.reviewId && (
            <button
              type="button"
              onClick={() => setReviewTarget(trackingBooking)}
              className="w-full min-h-[46px] rounded-xl bg-[#F47721] hover:bg-[#E06614] text-white text-sm font-bold"
            >
              Rate & Review Service
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-extrabold text-[#17251E]">My Bookings</h1>
        <span className="text-xs text-[#69756E] tabular-nums">{myBookings.length} total</span>
      </div>

      {/* Segmented Tabs */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#EAF0EB]">
        {(['active', 'completed', 'cancelled'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`min-h-[40px] rounded-lg text-xs font-bold capitalize transition-colors ${
              tab === t ? 'bg-white text-[#064C32] shadow-xs' : 'text-[#69756E]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Booking Cards */}
      {filteredBookings.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E8ECE8] p-8 text-center space-y-2">
          <p className="text-sm font-bold text-[#17251E]">No {tab} bookings</p>
          <p className="text-xs text-[#69756E]">
            Bookings you place or complete will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredBookings.map((bk) => (
            <article
              key={bk.id}
              className="rounded-2xl bg-white border border-[#E8ECE8] p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-mono font-bold text-[#69756E]">
                    {bk.reference} · {bk.scheduledDate}
                  </p>
                  <h2 className="text-sm font-bold text-[#17251E] mt-0.5">
                    {bk.items.map((i) => i.name).join(' + ')}
                  </h2>
                  <p className="text-xs text-[#69756E] mt-0.5">
                    {bk.scheduledSlot} · {bk.area}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-extrabold text-[#064C32] tabular-nums">
                    {formatINR(bk.total)}
                  </p>
                  <p className="text-[11px] font-bold text-[#087A48] mt-0.5">
                    {formatStatusLabel(bk.status)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#F0F3F0]">
                {bk.status !== 'cancelled' && (
                  <button
                    type="button"
                    onClick={() => onSelectTrackingBooking(bk.id)}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#064C32] text-white text-xs font-bold"
                  >
                    {bk.status === 'completed' ? 'View Timeline' : 'Track Live'}
                  </button>
                )}

                {bk.status !== 'completed' && bk.status !== 'cancelled' && (
                  <>
                    <button
                      type="button"
                      onClick={() => setRescheduleTarget(bk)}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#E8ECE8] text-[#17251E] text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      Reschedule
                    </button>
                    <button
                      type="button"
                      onClick={() => cancelBooking(bk.id, activeCustomer.name)}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl border border-red-200 text-red-600 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  </>
                )}

                {bk.status === 'completed' && (
                  <>
                    {!bk.reviewId ? (
                      <button
                        type="button"
                        onClick={() => setReviewTarget(bk)}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#F47721] text-white text-xs font-bold inline-flex items-center gap-1"
                      >
                        <Star className="w-3.5 h-3.5" />
                        Rate Service
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-[#087A48] px-2">Reviewed ★</span>
                    )}
                    <button
                      type="button"
                      onClick={() => setInvoiceTarget(bk)}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#E8ECE8] text-[#17251E] text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Invoice
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        bk.items.forEach((i) => addToBasket(i.serviceId, i.quantity));
                        onOpenBasket();
                      }}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#E8F3E9] text-[#064C32] text-xs font-bold inline-flex items-center gap-1"
                    >
                      <Repeat className="w-3.5 h-3.5" />
                      Repeat
                    </button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Reschedule booking"
        >
          <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#17251E]">
                Reschedule {rescheduleTarget.reference}
              </h2>
              <button type="button" onClick={() => setRescheduleTarget(null)} aria-label="Close">
                <X className="w-5 h-5 text-[#69756E]" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">New Date</label>
                <select
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-[#DCE3DD] px-3 text-xs bg-white"
                >
                  <option>Tomorrow (06 Dec)</option>
                  <option>Mon (07 Dec)</option>
                  <option>Tue (08 Dec)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">New Time Slot</label>
                <select
                  value={newSlot}
                  onChange={(e) => setNewSlot(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-[#DCE3DD] px-3 text-xs bg-white"
                >
                  <option>10:00 AM – 11:30 AM</option>
                  <option>12:00 PM – 01:30 PM</option>
                  <option>05:00 PM – 06:30 PM</option>
                </select>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                rescheduleBooking(rescheduleTarget.id, newDate, newSlot);
                setRescheduleTarget(null);
              }}
              className="w-full min-h-[46px] rounded-xl bg-[#064C32] text-white text-sm font-bold"
            >
              Confirm New Slot
            </button>
          </div>
        </div>
      )}

      {/* Invoice Modal */}
      {invoiceTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="WORKIT tax invoice"
        >
          <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E8ECE8] pb-3">
              <div>
                <h2 className="text-base font-bold text-[#17251E]">WORKIT Invoice (Simulation)</h2>
                <p className="text-xs font-mono text-[#69756E]">{invoiceTarget.reference}</p>
              </div>
              <button type="button" onClick={() => setInvoiceTarget(null)} aria-label="Close">
                <X className="w-5 h-5 text-[#69756E]" />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <p className="font-bold text-[#17251E]">Billed To: {invoiceTarget.customerName}</p>
              <p className="text-[#69756E]">{invoiceTarget.address}</p>
              <div className="border-t border-b border-[#E8ECE8] py-2.5 my-2 space-y-1.5 tabular-nums">
                {invoiceTarget.items.map((item) => (
                  <div key={item.serviceId} className="flex justify-between">
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-semibold">{formatINR(item.price * item.quantity)}</span>
                  </div>
                ))}
                <div className="flex justify-between text-[#69756E]">
                  <span>Convenience & Safety Fee</span>
                  <span>{formatINR(invoiceTarget.convenienceFee)}</span>
                </div>
                {invoiceTarget.bundleDiscount + invoiceTarget.couponDiscount > 0 && (
                  <div className="flex justify-between text-[#087A48]">
                    <span>Discounts Applied</span>
                    <span>
                      -{formatINR(invoiceTarget.bundleDiscount + invoiceTarget.couponDiscount)}
                    </span>
                  </div>
                )}
              </div>
              <div className="flex justify-between text-sm font-extrabold text-[#064C32] tabular-nums">
                <span>Total Paid ({invoiceTarget.paymentMethod.toUpperCase()})</span>
                <span>{formatINR(invoiceTarget.total)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                showToast(`Invoice ${invoiceTarget.reference}.pdf downloaded (simulated)`, 'info');
                setInvoiceTarget(null);
              }}
              className="w-full min-h-[46px] rounded-xl bg-[#064C32] text-white text-sm font-bold inline-flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download PDF Receipt
            </button>
          </div>
        </div>
      )}

      {/* Rating & Review Modal */}
      {reviewTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Rate and review service"
        >
          <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#17251E]">Rate Your Experience</h2>
              <button type="button" onClick={() => setReviewTarget(null)} aria-label="Close">
                <X className="w-5 h-5 text-[#69756E]" />
              </button>
            </div>
            <p className="text-xs text-[#69756E]">
              {reviewTarget.items[0]?.name} · {reviewTarget.assignedProName ?? reviewTarget.assignedPartnerName ?? 'WORKIT Pro'}
            </p>
            <div className="flex items-center justify-center gap-2 py-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} stars`}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-[#FFF9EF]"
                >
                  <Star
                    className={`w-7 h-7 ${
                      star <= rating ? 'text-[#F47721] fill-[#F47721]' : 'text-[#D4DCD6]'
                    }`}
                  />
                </button>
              ))}
            </div>
            <div className="space-y-2.5">
              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share punctuality, cleanliness, or quality feedback..."
                className="w-full p-3 rounded-xl border border-[#DCE3DD] text-xs outline-none focus:border-[#064C32]"
              />
              <input
                type="text"
                value={issueText}
                onChange={(e) => setIssueText(e.target.value)}
                placeholder="Optional: Report an issue for WORKIT support"
                className="w-full min-h-[40px] px-3 rounded-xl border border-[#DCE3DD] text-xs outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                submitReview({
                  bookingId: reviewTarget.id,
                  serviceId: reviewTarget.items[0]?.serviceId ?? 'srv-electrician',
                  rating,
                  comment: reviewComment,
                  issueReported: issueText.trim() || undefined,
                });
                setReviewTarget(null);
                setReviewComment('');
                setIssueText('');
              }}
              className="w-full min-h-[46px] rounded-xl bg-[#F47721] hover:bg-[#E06614] text-white text-sm font-bold"
            >
              Submit Review
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
