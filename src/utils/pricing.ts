import type {
  BasketItem,
  BookingStatus,
  Coupon,
  FulfilmentModel,
  ServiceItem,
} from '../types/workit';

export interface BasketPricingSummary {
  itemCount: number;
  distinctServices: number;
  subtotal: number;
  bundleDiscount: number;
  couponDiscount: number;
  convenienceFee: number;
  total: number;
  totalSavings: number;
  appliedCoupon: Coupon | null;
  couponError: string | null;
}

export const AVAILABLE_COUPONS: Coupon[] = [
  {
    code: 'SAVE100',
    title: 'Flat ₹100 Off',
    description: 'Valid on multi-service orders above ₹499',
    type: 'flat',
    value: 100,
    minOrder: 499,
    maxDiscount: 100,
  },
  {
    code: 'WORKIT50',
    title: 'Flat ₹50 Off',
    description: 'Instant savings on any Delhi NCR booking above ₹249',
    type: 'flat',
    value: 50,
    minOrder: 249,
    maxDiscount: 50,
  },
  {
    code: 'FIRST15',
    title: '15% Off up to ₹180',
    description: 'Welcome offer for verified WORKIT members',
    type: 'percent',
    value: 15,
    minOrder: 299,
    maxDiscount: 180,
  },
];

export function formatINR(amount: number): string {
  const rounded = Math.round(amount);
  return `₹${rounded.toLocaleString('en-IN')}`;
}

export function generateBookingRef(seedNumber?: number): string {
  const num = seedNumber ?? Math.floor(100000 + Math.random() * 899999);
  return `WKT-${String(num).padStart(6, '0')}`;
}

export function calculateBasketPricing(
  basket: BasketItem[],
  services: ServiceItem[],
  couponCode?: string,
  options?: {
    bundleDiscountAmount?: number;
    bundleMinServices?: number;
    convenienceFee?: number;
  }
): BasketPricingSummary {
  const bundleAmount = options?.bundleDiscountAmount ?? 100;
  const bundleMinServices = options?.bundleMinServices ?? 2;
  const baseConvenienceFee = options?.convenienceFee ?? 29;

  let subtotal = 0;
  let itemCount = 0;
  const validDistinctIds = new Set<string>();

  for (const item of basket) {
    if (item.quantity <= 0) continue;
    const service = services.find((s) => s.id === item.serviceId);
    if (!service) continue;
    subtotal += service.price * item.quantity;
    itemCount += item.quantity;
    validDistinctIds.add(service.id);
  }

  const distinctServices = validDistinctIds.size;
  const bundleDiscount =
    distinctServices >= bundleMinServices ? Math.min(bundleAmount, subtotal) : 0;

  let appliedCoupon: Coupon | null = null;
  let couponDiscount = 0;
  let couponError: string | null = null;

  const trimmedCode = couponCode?.trim().toUpperCase();
  if (trimmedCode) {
    const found = AVAILABLE_COUPONS.find((c) => c.code === trimmedCode);
    if (!found) {
      couponError = `Coupon "${trimmedCode}" is not valid.`;
    } else if (subtotal < found.minOrder) {
      couponError = `Add ${formatINR(found.minOrder - subtotal)} more to apply ${found.code}.`;
    } else {
      appliedCoupon = found;
      const rawDiscount =
        found.type === 'flat' ? found.value : Math.round((subtotal * found.value) / 100);
      couponDiscount = Math.min(rawDiscount, found.maxDiscount, Math.max(0, subtotal - bundleDiscount));
    }
  }

  const convenienceFee = subtotal > 0 ? baseConvenienceFee : 0;
  const total = Math.max(0, subtotal - bundleDiscount - couponDiscount + convenienceFee);
  const totalSavings = bundleDiscount + couponDiscount;

  return {
    itemCount,
    distinctServices,
    subtotal,
    bundleDiscount,
    couponDiscount,
    convenienceFee,
    total,
    totalSavings,
    appliedCoupon,
    couponError,
  };
}

export interface CommissionSplit {
  grossAmount: number;
  commissionRate: number;
  commissionAmount: number;
  netPayout: number;
}

export function calculateCommissionSplit(
  grossAmount: number,
  commissionRate: number
): CommissionSplit {
  const safeGross = Math.max(0, grossAmount);
  const safeRate = Math.min(50, Math.max(0, commissionRate));
  const commissionAmount = Math.round((safeGross * safeRate) / 100);
  const netPayout = Math.max(0, safeGross - commissionAmount);
  return {
    grossAmount: safeGross,
    commissionRate: safeRate,
    commissionAmount,
    netPayout,
  };
}

export interface TrackingStage {
  status: BookingStatus;
  label: string;
  description: string;
}

export function getTrackingStages(model: FulfilmentModel): TrackingStage[] {
  if (model === 'managed-service') {
    return [
      { status: 'confirmed', label: 'Booking Confirmed', description: 'Order received and logged in dispatch' },
      { status: 'pickup_assigned', label: 'Runner Assigned', description: 'WORKIT Runner heading for doorstep pickup' },
      { status: 'picked_up', label: 'Item Collected', description: 'Pickup verified with photo proof' },
      { status: 'at_partner', label: 'At Local Partner', description: 'Received by verified studio partner' },
      { status: 'in_service', label: 'Service in Progress', description: 'Partner processing & quality check' },
      { status: 'return_assigned', label: 'Out for Return', description: 'Runner returning completed items' },
      { status: 'completed', label: 'Service Completed', description: 'Delivered back & verified' },
    ];
  }
  if (model === 'managed-asset') {
    return [
      { status: 'confirmed', label: 'Request Confirmed', description: 'Asset care booking scheduled' },
      { status: 'assigned', label: 'Partner Accepted', description: 'Specialist service centre assigned' },
      { status: 'picked_up', label: 'Asset Collected', description: 'Inspection checklist completed at handover' },
      { status: 'in_service', label: 'Specialist Care', description: 'Service & QA check at partner bay' },
      { status: 'return_assigned', label: 'Return Dispatch', description: 'Asset returning to your address' },
      { status: 'completed', label: 'Asset Returned', description: 'Handover complete with warranty summary' },
    ];
  }
  return [
    { status: 'confirmed', label: 'Booking Confirmed', description: 'Booking locked in WORKIT dispatch' },
    { status: 'assigned', label: 'Pro Assigned', description: 'Verified local professional assigned' },
    { status: 'on_the_way', label: 'On the Way', description: 'Professional heading to your location' },
    { status: 'arrived', label: 'Arrived', description: 'Professional reached your address' },
    { status: 'in_progress', label: 'Service Started', description: 'Work actively underway on-site' },
    { status: 'completed', label: 'Service Completed', description: 'Completed & ready for your rating' },
  ];
}

export function getTrackingProgressIndex(model: FulfilmentModel, status: BookingStatus): number {
  const stages = getTrackingStages(model);
  const idx = stages.findIndex((s) => s.status === status);
  if (idx >= 0) return idx;
  if (status === 'completed') return stages.length - 1;
  if (status === 'cancelled') return -1;
  // Cross-model fallback mapping
  if (status === 'assigned' && model === 'managed-service') return 1;
  if (status === 'in_progress' && model !== 'on-site') return 3;
  return 0;
}

export function formatStatusLabel(status: BookingStatus): string {
  const labels: Record<BookingStatus, string> = {
    confirmed: 'Confirmed',
    assigned: 'Pro Assigned',
    pickup_assigned: 'Pickup Assigned',
    picked_up: 'Picked Up',
    at_partner: 'At Partner',
    in_service: 'In Service',
    return_assigned: 'Out for Return',
    on_the_way: 'On the Way',
    arrived: 'Arrived',
    in_progress: 'In Progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };
  return labels[status] ?? status;
}
