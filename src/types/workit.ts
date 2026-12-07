export type AppRole = 'hub' | 'customer' | 'pro' | 'runner' | 'partner' | 'admin';

export type FulfilmentModel = 'on-site' | 'managed-service' | 'managed-asset';

export type ServiceCategoryId =
  | 'daily-errands'
  | 'laundry-alteration'
  | 'home-services'
  | 'vehicle-care'
  | 'electronics-repair'
  | 'cleaning-services'
  | 'hire-professionals'
  | 'more-services';

export type BookingMode = 'asap' | 'schedule' | 'repeat';

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod';

export type BookingStatus =
  | 'confirmed'
  | 'assigned'
  | 'pickup_assigned'
  | 'picked_up'
  | 'at_partner'
  | 'in_service'
  | 'return_assigned'
  | 'on_the_way'
  | 'arrived'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export type VerificationStatus = 'verified' | 'pending' | 'rejected' | 'info_requested';

export type RunnerTaskStep =
  | 'available'
  | 'accepted'
  | 'navigating_pickup'
  | 'arrived_pickup'
  | 'pickup_confirmed'
  | 'pickup_proof_uploaded'
  | 'navigating_drop'
  | 'delivery_confirmed'
  | 'delivery_proof_uploaded'
  | 'completed';

export interface ServiceCategory {
  id: ServiceCategoryId;
  name: string;
  shortName: string;
  description: string;
  fulfilmentModel: FulfilmentModel;
  tintBg: string;
  iconColor: string;
  commissionRate: number; // percentage e.g. 15
  serviceCount: number;
}

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface ServiceItem {
  id: string;
  categoryId: ServiceCategoryId;
  subcategory: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  originalPrice?: number;
  unitLabel: string;
  duration: string;
  rating: number;
  reviewCount: number;
  fulfilmentModel: FulfilmentModel;
  imageUrl?: string;
  whatsIncluded: string[];
  additionalCharges: string[];
  cancellationPolicy: string;
  faqs: ServiceFaq[];
  popular?: boolean;
  trending?: boolean;
  available: boolean;
  partnerId?: string;
  commissionRate: number;
  areas: string[];
}

export interface BasketItem {
  serviceId: string;
  quantity: number;
}

export interface CustomerAddress {
  id: string;
  label: string;
  line1: string;
  area: string;
  city: string;
  pincode: string;
  isDefault?: boolean;
}

export interface CustomerProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  avatarInitials: string;
  activeArea: string;
  addresses: CustomerAddress[];
  status: 'active' | 'suspended';
  joinedDate: string;
  totalBookings: number;
  totalSpend: number;
}

export interface Professional {
  id: string;
  name: string;
  phone: string;
  avatarInitials: string;
  categoryIds: ServiceCategoryId[];
  primarySkill: string;
  skills: string[];
  experienceYears: number;
  area: string;
  city: string;
  rating: number;
  reviewCount: number;
  jobsCompleted: number;
  isOnline: boolean;
  verificationStatus: VerificationStatus;
  accountStatus: 'active' | 'suspended';
  partnerId?: string;
  todayEarnings: number;
  weeklyEarnings: number;
  monthlyEarnings: number;
  pendingPayout: number;
  bankAccount: string;
  ifsc: string;
  documents: {
    name: string;
    status: 'verified' | 'pending' | 'flagged';
    uploadedAt: string;
  }[];
  joinedDate: string;
}

export interface Runner {
  id: string;
  name: string;
  phone: string;
  avatarInitials: string;
  area: string;
  vehicle: string;
  vehicleNumber: string;
  rating: number;
  tasksCompleted: number;
  distanceTodayKm: number;
  todayEarnings: number;
  weeklyEarnings: number;
  incentivesEarned: number;
  isOnline: boolean;
  verificationStatus: VerificationStatus;
  accountStatus: 'active' | 'suspended';
}

export interface PartnerBusiness {
  id: string;
  name: string;
  ownerName: string;
  phone: string;
  email: string;
  categoryIds: ServiceCategoryId[];
  businessType: string;
  address: string;
  area: string;
  operatingHours: string;
  serviceAreas: string[];
  rating: number;
  reviewCount: number;
  verificationStatus: VerificationStatus;
  accountStatus: 'active' | 'suspended';
  commissionRate: number;
  totalRevenue: number;
  pendingSettlement: number;
  settledAmount: number;
  joinedDate: string;
  documents: {
    name: string;
    status: 'verified' | 'pending';
  }[];
}

export interface BookingItemSnapshot {
  serviceId: string;
  name: string;
  categoryId: ServiceCategoryId;
  price: number;
  quantity: number;
  fulfilmentModel: FulfilmentModel;
}

export interface BookingTimelineEntry {
  status: BookingStatus;
  label: string;
  timestamp: string;
  actor: string;
  note?: string;
}

export interface Booking {
  id: string;
  reference: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  items: BookingItemSnapshot[];
  fulfilmentModel: FulfilmentModel;
  mode: BookingMode;
  repeatFrequency?: 'Weekly' | 'Bi-Weekly' | 'Monthly';
  scheduledDate: string;
  scheduledSlot: string;
  address: string;
  area: string;
  instructions: string;
  subtotal: number;
  bundleDiscount: number;
  couponCode?: string;
  couponDiscount: number;
  convenienceFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'paid' | 'cod_pending' | 'refunded';
  status: BookingStatus;
  assignedProId?: string;
  assignedProName?: string;
  assignedPartnerId?: string;
  assignedPartnerName?: string;
  assignedRunnerId?: string;
  assignedRunnerName?: string;
  etaMinutes?: number;
  distanceKm?: number;
  partnerStage?: 'pending_accept' | 'accepted' | 'receiving' | 'processing' | 'quality_check' | 'ready_for_return' | 'completed';
  proAcceptance?: 'pending' | 'accepted' | 'declined';
  createdAt: string;
  timeline: BookingTimelineEntry[];
  reviewId?: string;
  scenarioTag?: 'A' | 'B' | 'C';
}

export interface RunnerTask {
  id: string;
  bookingId: string;
  bookingRef: string;
  type: 'pickup' | 'return' | 'errand';
  categoryLabel: string;
  customerName: string;
  pickupLocation: string;
  dropLocation: string;
  distanceKm: number;
  estimatedPayout: number;
  timeRequirement: string;
  runnerId?: string;
  step: RunnerTaskStep;
  pickupProofNote?: string;
  deliveryProofNote?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  bookingId: string;
  serviceId: string;
  serviceName: string;
  customerName: string;
  proId?: string;
  partnerId?: string;
  rating: number;
  comment: string;
  createdAt: string;
  issueReported?: string;
}

export interface NotificationItem {
  id: string;
  targetRole: Exclude<AppRole, 'hub'> | 'all';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  bookingId?: string;
}

export interface PaymentRecord {
  id: string;
  bookingRef: string;
  type: 'customer_payment' | 'pro_payout' | 'runner_payout' | 'partner_settlement' | 'refund';
  partyName: string;
  grossAmount: number;
  commissionAmount: number;
  netAmount: number;
  method: string;
  status: 'settled' | 'pending' | 'processing' | 'refunded';
  date: string;
}

export interface Coupon {
  code: string;
  title: string;
  description: string;
  type: 'flat' | 'percent';
  value: number;
  minOrder: number;
  maxDiscount: number;
}

export interface PlatformSettings {
  defaultCommissionRate: number;
  bundleDiscountAmount: number;
  bundleMinItems: number;
  convenienceFee: number;
  asapSlaMinutes: number;
  autoDispatchEnabled: boolean;
  activeCity: string;
  supportPhone: string;
}
