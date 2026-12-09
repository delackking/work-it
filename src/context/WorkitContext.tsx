import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_BOOKINGS,
  INITIAL_CUSTOMERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PARTNERS,
  INITIAL_PAYMENTS,
  INITIAL_PROFESSIONALS,
  INITIAL_REVIEWS,
  INITIAL_RUNNER_TASKS,
  INITIAL_RUNNERS,
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
  SERVICE_CATEGORIES,
} from '../data/seedData';
import type {
  AppRole,
  BasketItem,
  Booking,
  BookingMode,
  BookingStatus,
  CustomerAddress,
  CustomerProfile,
  FulfilmentModel,
  NotificationItem,
  PartnerBusiness,
  PaymentMethod,
  PaymentRecord,
  PlatformSettings,
  Professional,
  Review,
  Runner,
  RunnerTask,
  RunnerTaskStep,
  ServiceCategory,
  ServiceCategoryId,
  ServiceItem,
  VerificationStatus,
} from '../types/workit';
import {
  calculateBasketPricing,
  calculateCommissionSplit,
  generateBookingRef,
} from '../utils/pricing';

const STORAGE_KEY = 'workit_ecosystem_state_v1';

interface PersistedState {
  services: ServiceItem[];
  categories: ServiceCategory[];
  customers: CustomerProfile[];
  professionals: Professional[];
  runners: Runner[];
  partners: PartnerBusiness[];
  bookings: Booking[];
  runnerTasks: RunnerTask[];
  reviews: Review[];
  payments: PaymentRecord[];
  notifications: NotificationItem[];
  basket: BasketItem[];
  settings: PlatformSettings;
}

function getDefaultState(): PersistedState {
  return {
    services: INITIAL_SERVICES,
    categories: SERVICE_CATEGORIES,
    customers: INITIAL_CUSTOMERS,
    professionals: INITIAL_PROFESSIONALS,
    runners: INITIAL_RUNNERS,
    partners: INITIAL_PARTNERS,
    bookings: INITIAL_BOOKINGS,
    runnerTasks: INITIAL_RUNNER_TASKS,
    reviews: INITIAL_REVIEWS,
    payments: INITIAL_PAYMENTS,
    notifications: INITIAL_NOTIFICATIONS,
    basket: [
      { serviceId: 'srv-laundry', quantity: 1 },
      { serviceId: 'srv-home-cleaning', quantity: 1 },
      { serviceId: 'srv-electrician', quantity: 1 },
    ],
    settings: INITIAL_SETTINGS,
  };
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const defaults = getDefaultState();
    return {
      ...defaults,
      ...parsed,
      services: parsed.services?.length ? parsed.services : defaults.services,
      categories: parsed.categories?.length ? parsed.categories : defaults.categories,
      customers: parsed.customers?.length ? parsed.customers : defaults.customers,
      professionals: parsed.professionals?.length ? parsed.professionals : defaults.professionals,
      runners: parsed.runners?.length ? parsed.runners : defaults.runners,
      partners: parsed.partners?.length ? parsed.partners : defaults.partners,
    };
  } catch {
    return getDefaultState();
  }
}

export interface CreateBookingInput {
  mode: BookingMode;
  repeatFrequency?: 'Weekly' | 'Bi-Weekly' | 'Monthly';
  scheduledDate: string;
  scheduledSlot: string;
  address: string;
  area: string;
  instructions: string;
  paymentMethod: PaymentMethod;
  couponCode?: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  tone?: 'success' | 'info' | 'warning';
}

interface WorkitContextValue {
  activeRole: AppRole;
  setActiveRole: (role: AppRole) => void;
  activeCustomerId: string;
  activeProId: string;
  setActiveProId: (id: string) => void;
  activeRunnerId: string;
  activePartnerId: string;
  setActivePartnerId: (id: string) => void;
  activeCustomer: CustomerProfile;
  activePro: Professional;
  activeRunner: Runner;
  activePartner: PartnerBusiness;

  // Data
  services: ServiceItem[];
  categories: ServiceCategory[];
  customers: CustomerProfile[];
  professionals: Professional[];
  runners: Runner[];
  partners: PartnerBusiness[];
  bookings: Booking[];
  runnerTasks: RunnerTask[];
  reviews: Review[];
  payments: PaymentRecord[];
  notifications: NotificationItem[];
  basket: BasketItem[];
  settings: PlatformSettings;
  toast: ToastMessage | null;
  showToast: (message: string, tone?: ToastMessage['tone']) => void;

  // Highlighted booking for cross-role tracking
  focusedBookingId: string | null;
  setFocusedBookingId: (id: string | null) => void;

  // Basket
  addToBasket: (serviceId: string, qty?: number) => void;
  updateBasketQty: (serviceId: string, qty: number) => void;
  removeFromBasket: (serviceId: string) => void;
  clearBasket: () => void;

  // Customer actions
  createBooking: (input: CreateBookingInput) => Booking;
  cancelBooking: (bookingId: string, actor?: string) => void;
  rescheduleBooking: (bookingId: string, date: string, slot: string) => void;
  submitReview: (input: {
    bookingId: string;
    serviceId: string;
    rating: number;
    comment: string;
    issueReported?: string;
  }) => void;
  selectCustomerLocation: (area: string) => void;
  updateCustomerProfile: (patch: Partial<CustomerProfile>) => void;
  addCustomerAddress: (addr: Omit<CustomerAddress, 'id'>) => void;
  markNotificationsRead: (role: Exclude<AppRole, 'hub'>) => void;

  // Pro actions
  toggleProAvailability: (proId?: string) => void;
  acceptProJob: (bookingId: string) => void;
  declineProJob: (bookingId: string) => void;
  advanceProJobStatus: (bookingId: string, nextStatus: 'on_the_way' | 'arrived' | 'in_progress' | 'completed') => void;
  updateProProfile: (patch: Partial<Professional>) => void;

  // Runner actions
  toggleRunnerAvailability: (runnerId?: string) => void;
  acceptRunnerTask: (taskId: string) => void;
  declineRunnerTask: (taskId: string) => void;
  advanceRunnerTaskStep: (taskId: string, nextStep: RunnerTaskStep, note?: string) => void;

  // Partner actions
  partnerAcceptBooking: (bookingId: string) => void;
  partnerRejectBooking: (bookingId: string) => void;
  partnerAssignPro: (bookingId: string, proId: string) => void;
  partnerAdvanceStage: (
    bookingId: string,
    stage: 'receiving' | 'processing' | 'quality_check' | 'ready_for_return' | 'completed'
  ) => void;
  addPartnerService: (service: Omit<ServiceItem, 'id' | 'rating' | 'reviewCount'>) => void;
  updatePartnerService: (serviceId: string, patch: Partial<ServiceItem>) => void;
  deletePartnerService: (serviceId: string) => void;
  updatePartnerProfile: (patch: Partial<PartnerBusiness>) => void;

  // Admin actions
  adminAssignPro: (bookingId: string, proId: string) => void;
  adminAssignRunner: (bookingId: string, runnerId: string) => void;
  adminVerifyPro: (proId: string, status: VerificationStatus) => void;
  adminVerifyPartner: (partnerId: string, status: VerificationStatus) => void;
  adminToggleUserStatus: (type: 'customer' | 'pro' | 'runner' | 'partner', id: string) => void;
  adminUpdateCategoryCommission: (categoryId: ServiceCategoryId, rate: number) => void;
  adminUpdateSettings: (patch: Partial<PlatformSettings>) => void;
  adminSettlePayment: (paymentId: string) => void;

  // Demo helpers
  launchScenario: (scenario: 'A' | 'B' | 'C') => void;
  resetDemoData: () => void;
}

const WorkitContext = createContext<WorkitContextValue | null>(null);

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export const WorkitProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [activeRole, setActiveRole] = useState<AppRole>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return 'customer';
    const roleParam = params.get('role') as AppRole | null;
    if (roleParam && ['hub', 'customer', 'pro', 'runner', 'partner', 'admin'].includes(roleParam)) {
      return roleParam;
    }
    return 'customer';
  });
  const [activeCustomerId] = useState('cust-ansh');
  const [activeProId, setActiveProId] = useState('pro-rohit');
  const [activeRunnerId] = useState('run-rahul');
  const [activePartnerId, setActivePartnerId] = useState('prt-sharma-auto');
  const [focusedBookingId, setFocusedBookingId] = useState<string | null>('bk-101');
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in sandbox
    }
  }, [state]);

  const showToast = (message: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `toast-${Date.now()}`;
    setToast({ id, message, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  };

  const pushNotification = (
    notifications: NotificationItem[],
    targetRole: NotificationItem['targetRole'],
    title: string,
    message: string,
    bookingId?: string
  ): NotificationItem[] => [
    {
      id: `not-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      targetRole,
      title,
      message,
      timestamp: 'Just now',
      read: false,
      bookingId,
    },
    ...notifications.slice(0, 35),
  ];

  const activeCustomer = useMemo(
    () => state.customers.find((c) => c.id === activeCustomerId) ?? state.customers[0],
    [state.customers, activeCustomerId]
  );

  const activePro = useMemo(
    () => state.professionals.find((p) => p.id === activeProId) ?? state.professionals[0],
    [state.professionals, activeProId]
  );

  const activeRunner = useMemo(
    () => state.runners.find((r) => r.id === activeRunnerId) ?? state.runners[0],
    [state.runners, activeRunnerId]
  );

  const activePartner = useMemo(
    () => state.partners.find((p) => p.id === activePartnerId) ?? state.partners[0],
    [state.partners, activePartnerId]
  );

  const addToBasket = (serviceId: string, qty = 1) => {
    setState((prev) => {
      const existing = prev.basket.find((b) => b.serviceId === serviceId);
      const nextBasket = existing
        ? prev.basket.map((b) =>
            b.serviceId === serviceId ? { ...b, quantity: b.quantity + qty } : b
          )
        : [...prev.basket, { serviceId, quantity: qty }];
      return { ...prev, basket: nextBasket };
    });
    const srv = state.services.find((s) => s.id === serviceId);
    if (srv) showToast(`Added "${srv.name}" to your basket`);
  };

  const updateBasketQty = (serviceId: string, qty: number) => {
    setState((prev) => ({
      ...prev,
      basket:
        qty <= 0
          ? prev.basket.filter((b) => b.serviceId !== serviceId)
          : prev.basket.map((b) => (b.serviceId === serviceId ? { ...b, quantity: qty } : b)),
    }));
  };

  const removeFromBasket = (serviceId: string) => {
    setState((prev) => ({
      ...prev,
      basket: prev.basket.filter((b) => b.serviceId !== serviceId),
    }));
    showToast('Removed service from basket', 'info');
  };

  const clearBasket = () => {
    setState((prev) => ({ ...prev, basket: [] }));
  };

  const createBooking = (input: CreateBookingInput): Booking => {
    const pricing = calculateBasketPricing(state.basket, state.services, input.couponCode, {
      bundleDiscountAmount: state.settings.bundleDiscountAmount,
      bundleMinServices: state.settings.bundleMinItems,
      convenienceFee: state.settings.convenienceFee,
    });

    const items = state.basket
      .map((item) => {
        const srv = state.services.find((s) => s.id === item.serviceId);
        if (!srv) return null;
        return {
          serviceId: srv.id,
          name: srv.name,
          categoryId: srv.categoryId,
          price: srv.price,
          quantity: item.quantity,
          fulfilmentModel: srv.fulfilmentModel,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    // Determine primary fulfilment model
    let fulfilmentModel: FulfilmentModel = 'on-site';
    if (items.some((i) => i.fulfilmentModel === 'managed-asset')) {
      fulfilmentModel = 'managed-asset';
    } else if (items.some((i) => i.fulfilmentModel === 'managed-service')) {
      fulfilmentModel = 'managed-service';
    }

    const firstService = state.services.find((s) => s.id === items[0]?.serviceId);
    const partner = firstService?.partnerId
      ? state.partners.find((p) => p.id === firstService.partnerId)
      : fulfilmentModel === 'managed-service'
        ? state.partners.find((p) => p.id === 'prt-freshfold')
        : fulfilmentModel === 'managed-asset'
          ? state.partners.find((p) => p.id === 'prt-sharma-auto')
          : undefined;

    const bookingId = `bk-${Date.now()}`;
    const reference = generateBookingRef();
    const timeStr = nowTimeLabel();

    const initialStatus: BookingStatus =
      fulfilmentModel === 'managed-service' ? 'pickup_assigned' : 'confirmed';

    const newBooking: Booking = {
      id: bookingId,
      reference,
      customerId: activeCustomer.id,
      customerName: activeCustomer.name,
      customerPhone: activeCustomer.phone,
      items,
      fulfilmentModel,
      mode: input.mode,
      repeatFrequency: input.repeatFrequency,
      scheduledDate: input.scheduledDate,
      scheduledSlot: input.scheduledSlot,
      address: input.address,
      area: input.area,
      instructions: input.instructions || 'Please call upon arrival at main gate.',
      subtotal: pricing.subtotal,
      bundleDiscount: pricing.bundleDiscount,
      couponCode: pricing.appliedCoupon?.code,
      couponDiscount: pricing.couponDiscount,
      convenienceFee: pricing.convenienceFee,
      total: pricing.total,
      paymentMethod: input.paymentMethod,
      paymentStatus: input.paymentMethod === 'cod' ? 'cod_pending' : 'paid',
      status: initialStatus,
      assignedPartnerId: partner?.id,
      assignedPartnerName: partner?.name,
      partnerStage: partner ? 'pending_accept' : undefined,
      etaMinutes: input.mode === 'asap' ? 28 : 45,
      distanceKm: 2.6,
      createdAt: `Today, ${timeStr}`,
      timeline: [
        {
          status: 'confirmed',
          label: 'Booking Confirmed',
          timestamp: timeStr,
          actor: activeCustomer.name,
          note: `Reference ${reference} · ${input.paymentMethod.toUpperCase()}`,
        },
        ...(fulfilmentModel === 'managed-service'
          ? [
              {
                status: 'pickup_assigned' as BookingStatus,
                label: 'Pickup Dispatched',
                timestamp: timeStr,
                actor: 'WORKIT Dispatch',
                note: 'Pickup task posted to WORKIT Runner queue',
              },
            ]
          : []),
      ],
    };

    setState((prev) => {
      let nextRunnerTasks = prev.runnerTasks;
      let nextNotifications = prev.notifications;

      if (fulfilmentModel === 'managed-service') {
        const pickupTask: RunnerTask = {
          id: `tsk-${Date.now()}`,
          bookingId: newBooking.id,
          bookingRef: newBooking.reference,
          type: 'pickup',
          categoryLabel: `${items[0]?.name ?? 'Managed Service'} Pickup`,
          customerName: activeCustomer.name,
          pickupLocation: input.address,
          dropLocation: partner
            ? `${partner.name}, ${partner.area}`
            : 'FreshFold Laundry Studio, Pitampura',
          distanceKm: 3.1,
          estimatedPayout: 85,
          timeRequirement: input.scheduledSlot,
          step: 'available',
          createdAt: `Today, ${timeStr}`,
        };
        nextRunnerTasks = [pickupTask, ...prev.runnerTasks];
        nextNotifications = pushNotification(
          nextNotifications,
          'runner',
          `New Pickup Task: ${reference}`,
          `${activeCustomer.name} in ${input.area} booked ${items[0]?.name}. Payout ₹85.`,
          bookingId
        );
      }

      if (partner) {
        nextNotifications = pushNotification(
          nextNotifications,
          'partner',
          `New Booking: ${reference}`,
          `${activeCustomer.name} booked ${items.map((i) => i.name).join(', ')}.`,
          bookingId
        );
      }

      nextNotifications = pushNotification(
        nextNotifications,
        'admin',
        `New Booking ${reference}`,
        `${activeCustomer.name} placed a ${fulfilmentModel} booking worth ₹${pricing.total}.`,
        bookingId
      );

      const split = calculateCommissionSplit(pricing.total, prev.settings.defaultCommissionRate);
      const paymentRec: PaymentRecord = {
        id: `pay-${Date.now()}`,
        bookingRef: reference,
        type: 'customer_payment',
        partyName: activeCustomer.name,
        grossAmount: pricing.total,
        commissionAmount: split.commissionAmount,
        netAmount: split.netPayout,
        method: input.paymentMethod.toUpperCase(),
        status: input.paymentMethod === 'cod' ? 'pending' : 'settled',
        date: `Today, ${timeStr}`,
      };

      const nextCustomers = prev.customers.map((c) =>
        c.id === activeCustomer.id
          ? { ...c, totalBookings: c.totalBookings + 1, totalSpend: c.totalSpend + pricing.total }
          : c
      );

      return {
        ...prev,
        bookings: [newBooking, ...prev.bookings],
        runnerTasks: nextRunnerTasks,
        payments: [paymentRec, ...prev.payments],
        notifications: nextNotifications,
        customers: nextCustomers,
        basket: [],
      };
    });

    setFocusedBookingId(newBooking.id);
    showToast(`Booking ${reference} confirmed!`);
    return newBooking;
  };

  const cancelBooking = (bookingId: string, actor = 'Customer') => {
    const timeStr = nowTimeLabel();
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'cancelled',
              paymentStatus: b.paymentStatus === 'paid' ? 'refunded' : b.paymentStatus,
              timeline: [
                ...b.timeline,
                {
                  status: 'cancelled',
                  label: 'Booking Cancelled',
                  timestamp: timeStr,
                  actor,
                  note: 'Refund initiated to original source (simulated)',
                },
              ],
            }
          : b
      ),
    }));
    showToast('Booking cancelled and refund initiated', 'warning');
  };

  const rescheduleBooking = (bookingId: string, scheduledDate: string, scheduledSlot: string) => {
    const timeStr = nowTimeLabel();
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              scheduledDate,
              scheduledSlot,
              timeline: [
                ...b.timeline,
                {
                  status: b.status,
                  label: 'Rescheduled',
                  timestamp: timeStr,
                  actor: activeCustomer.name,
                  note: `Updated to ${scheduledDate}, ${scheduledSlot}`,
                },
              ],
            }
          : b
      ),
    }));
    showToast(`Rescheduled to ${scheduledDate}, ${scheduledSlot}`);
  };

  const submitReview = (input: {
    bookingId: string;
    serviceId: string;
    rating: number;
    comment: string;
    issueReported?: string;
  }) => {
    const booking = state.bookings.find((b) => b.id === input.bookingId);
    const service = state.services.find((s) => s.id === input.serviceId);
    if (!booking) return;

    const review: Review = {
      id: `rev-${Date.now()}`,
      bookingId: booking.id,
      serviceId: input.serviceId,
      serviceName: service?.name ?? booking.items[0]?.name ?? 'WORKIT Service',
      customerName: booking.customerName,
      proId: booking.assignedProId,
      partnerId: booking.assignedPartnerId,
      rating: input.rating,
      comment: input.comment.trim() || 'Great service experience with WORKIT.',
      createdAt: 'Today',
      issueReported: input.issueReported,
    };

    setState((prev) => ({
      ...prev,
      reviews: [review, ...prev.reviews],
      bookings: prev.bookings.map((b) => (b.id === booking.id ? { ...b, reviewId: review.id } : b)),
      notifications: pushNotification(
        prev.notifications,
        'admin',
        `New ${input.rating}★ Review on ${booking.reference}`,
        `${booking.customerName}: "${review.comment.slice(0, 70)}"`,
        booking.id
      ),
    }));
    showToast('Thank you! Your review has been published.');
  };

  const selectCustomerLocation = (area: string) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === activeCustomerId ? { ...c, activeArea: area } : c
      ),
    }));
    showToast(`Service location updated to ${area}`);
  };

  const updateCustomerProfile = (patch: Partial<CustomerProfile>) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => (c.id === activeCustomerId ? { ...c, ...patch } : c)),
    }));
    showToast('Profile details saved');
  };

  const addCustomerAddress = (addr: Omit<CustomerAddress, 'id'>) => {
    const newAddr: CustomerAddress = { ...addr, id: `addr-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === activeCustomerId ? { ...c, addresses: [...c.addresses, newAddr] } : c
      ),
    }));
    showToast(`Saved address "${addr.label}"`);
  };

  const markNotificationsRead = (role: Exclude<AppRole, 'hub'>) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.targetRole === role || n.targetRole === 'all' ? { ...n, read: true } : n
      ),
    }));
  };

  // Pro actions
  const toggleProAvailability = (proId = activeProId) => {
    setState((prev) => ({
      ...prev,
      professionals: prev.professionals.map((p) =>
        p.id === proId ? { ...p, isOnline: !p.isOnline } : p
      ),
    }));
  };

  const acceptProJob = (bookingId: string) => {
    const timeStr = nowTimeLabel();
    setState((prev) => {
      const target = prev.bookings.find((b) => b.id === bookingId);
      if (!target) return prev;
      return {
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                assignedProId: activePro.id,
                assignedProName: activePro.name,
                proAcceptance: 'accepted',
                status: 'on_the_way',
                etaMinutes: 14,
                timeline: [
                  ...b.timeline,
                  {
                    status: 'on_the_way',
                    label: 'Pro Accepted & En Route',
                    timestamp: timeStr,
                    actor: activePro.name,
                    note: `${activePro.name} accepted and started travelling to ${b.area}`,
                  },
                ],
              }
            : b
        ),
        notifications: pushNotification(
          prev.notifications,
          'customer',
          `${activePro.name} is on the way`,
          `Your booking ${target.reference} is confirmed. Estimated arrival ~14 mins.`,
          bookingId
        ),
      };
    });
    showToast('Job accepted — status updated to On the Way');
  };

  const declineProJob = (bookingId: string) => {
    const timeStr = nowTimeLabel();
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              assignedProId: undefined,
              assignedProName: undefined,
              proAcceptance: 'declined',
              status: 'confirmed',
              timeline: [
                ...b.timeline,
                {
                  status: 'confirmed',
                  label: 'Re-queued for Dispatch',
                  timestamp: timeStr,
                  actor: activePro.name,
                  note: 'Declined by professional; returned to Admin Dispatch',
                },
              ],
            }
          : b
      ),
    }));
    showToast('Job declined and returned to dispatch', 'info');
  };

  const advanceProJobStatus = (
    bookingId: string,
    nextStatus: 'on_the_way' | 'arrived' | 'in_progress' | 'completed'
  ) => {
    const timeStr = nowTimeLabel();
    const labelMap = {
      on_the_way: 'On the Way',
      arrived: 'Arrived at Location',
      in_progress: 'Service Started',
      completed: 'Service Completed',
    };

    setState((prev) => {
      const target = prev.bookings.find((b) => b.id === bookingId);
      if (!target) return prev;
      const split = calculateCommissionSplit(target.subtotal, prev.settings.defaultCommissionRate);

      const nextPros =
        nextStatus === 'completed'
          ? prev.professionals.map((p) =>
              p.id === (target.assignedProId ?? activePro.id)
                ? {
                    ...p,
                    jobsCompleted: p.jobsCompleted + 1,
                    todayEarnings: p.todayEarnings + split.netPayout,
                    weeklyEarnings: p.weeklyEarnings + split.netPayout,
                    monthlyEarnings: p.monthlyEarnings + split.netPayout,
                    pendingPayout: p.pendingPayout + split.netPayout,
                  }
                : p
            )
          : prev.professionals;

      const nextPartners =
        nextStatus === 'completed' && target.assignedPartnerId
          ? prev.partners.map((pt) =>
              pt.id === target.assignedPartnerId
                ? {
                    ...pt,
                    totalRevenue: pt.totalRevenue + target.subtotal,
                    pendingSettlement:
                      pt.pendingSettlement +
                      calculateCommissionSplit(target.subtotal, pt.commissionRate).netPayout,
                  }
                : pt
            )
          : prev.partners;

      const nextPayments =
        nextStatus === 'completed'
          ? [
              {
                id: `pay-${Date.now()}`,
                bookingRef: target.reference,
                type: target.assignedPartnerId
                  ? ('partner_settlement' as const)
                  : ('pro_payout' as const),
                partyName: target.assignedPartnerName ?? activePro.name,
                grossAmount: target.subtotal,
                commissionAmount: split.commissionAmount,
                netAmount: split.netPayout,
                method: 'Auto-Settlement',
                status: 'pending' as const,
                date: `Today, ${timeStr}`,
              },
              ...prev.payments,
            ]
          : prev.payments;

      let nextNotifs = pushNotification(
        prev.notifications,
        'customer',
        `${labelMap[nextStatus]} · ${target.reference}`,
        nextStatus === 'completed'
          ? `${activePro.name} completed your service. Tap to rate your experience.`
          : `${activePro.name} updated status to ${labelMap[nextStatus]}.`,
        bookingId
      );

      if (nextStatus === 'completed') {
        nextNotifs = pushNotification(
          nextNotifs,
          'admin',
          `Booking ${target.reference} Completed`,
          `Completed by ${activePro.name}. Net payout ₹${split.netPayout} queued.`,
          bookingId
        );
      }

      return {
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status: nextStatus,
                partnerStage: nextStatus === 'completed' ? 'completed' : b.partnerStage,
                etaMinutes: nextStatus === 'arrived' || nextStatus === 'in_progress' ? 0 : b.etaMinutes,
                timeline: [
                  ...b.timeline,
                  {
                    status: nextStatus,
                    label: labelMap[nextStatus],
                    timestamp: timeStr,
                    actor: activePro.name,
                  },
                ],
              }
            : b
        ),
        professionals: nextPros,
        partners: nextPartners,
        payments: nextPayments,
        notifications: nextNotifs,
      };
    });

    showToast(`Job status updated: ${labelMap[nextStatus]}`);
  };

  const updateProProfile = (patch: Partial<Professional>) => {
    setState((prev) => ({
      ...prev,
      professionals: prev.professionals.map((p) => (p.id === activeProId ? { ...p, ...patch } : p)),
    }));
    showToast('Professional profile updated');
  };

  // Runner actions
  const toggleRunnerAvailability = (runnerId = activeRunnerId) => {
    setState((prev) => ({
      ...prev,
      runners: prev.runners.map((r) => (r.id === runnerId ? { ...r, isOnline: !r.isOnline } : r)),
    }));
  };

  const acceptRunnerTask = (taskId: string) => {
    const timeStr = nowTimeLabel();
    setState((prev) => {
      const task = prev.runnerTasks.find((t) => t.id === taskId);
      if (!task) return prev;
      return {
        ...prev,
        runnerTasks: prev.runnerTasks.map((t) =>
          t.id === taskId ? { ...t, runnerId: activeRunner.id, step: 'accepted' } : t
        ),
        bookings: prev.bookings.map((b) =>
          b.id === task.bookingId
            ? {
                ...b,
                assignedRunnerId: activeRunner.id,
                assignedRunnerName: activeRunner.name,
                status: task.type === 'return' ? 'return_assigned' : 'pickup_assigned',
                timeline: [
                  ...b.timeline,
                  {
                    status: task.type === 'return' ? 'return_assigned' : 'pickup_assigned',
                    label:
                      task.type === 'return'
                        ? 'Runner Accepted Return Delivery'
                        : 'Runner Accepted Pickup',
                    timestamp: timeStr,
                    actor: activeRunner.name,
                  },
                ],
              }
            : b
        ),
        notifications: pushNotification(
          prev.notifications,
          'customer',
          `Runner ${activeRunner.name} assigned`,
          `Heading for ${task.type === 'return' ? 'return delivery' : 'doorstep pickup'} (${task.bookingRef}).`,
          task.bookingId
        ),
      };
    });
    showToast('Runner task accepted');
  };

  const declineRunnerTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      runnerTasks: prev.runnerTasks.filter((t) => t.id !== taskId),
    }));
    showToast('Task declined and re-pooled', 'info');
  };

  const advanceRunnerTaskStep = (taskId: string, nextStep: RunnerTaskStep, note?: string) => {
    const timeStr = nowTimeLabel();
    setState((prev) => {
      const task = prev.runnerTasks.find((t) => t.id === taskId);
      if (!task) return prev;

      const updatedTasks = prev.runnerTasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              step: nextStep,
              pickupProofNote:
                nextStep === 'pickup_proof_uploaded'
                  ? note || 'Photo logged: 2 sealed laundry bags verified'
                  : t.pickupProofNote,
              deliveryProofNote:
                nextStep === 'delivery_proof_uploaded'
                  ? note || 'Photo logged: Handed over safely with OTP confirmation'
                  : t.deliveryProofNote,
            }
          : t
      );

      let updatedBookings = prev.bookings;
      let updatedRunners = prev.runners;
      let updatedNotifs = prev.notifications;
      let updatedPayments = prev.payments;

      if (nextStep === 'pickup_confirmed' || nextStep === 'pickup_proof_uploaded') {
        updatedBookings = prev.bookings.map((b) =>
          b.id === task.bookingId
            ? {
                ...b,
                status: task.type === 'return' ? 'return_assigned' : 'picked_up',
                timeline: [
                  ...b.timeline,
                  {
                    status: task.type === 'return' ? 'return_assigned' : 'picked_up',
                    label:
                      nextStep === 'pickup_proof_uploaded'
                        ? 'Pickup Proof Verified'
                        : 'Item Collected',
                    timestamp: timeStr,
                    actor: activeRunner.name,
                    note: note || 'Collection logged in WORKIT Runner app',
                  },
                ],
              }
            : b
        );
      }

      if (nextStep === 'completed') {
        updatedRunners = prev.runners.map((r) =>
          r.id === activeRunner.id
            ? {
                ...r,
                tasksCompleted: r.tasksCompleted + 1,
                distanceTodayKm: Number((r.distanceTodayKm + task.distanceKm).toFixed(1)),
                todayEarnings: r.todayEarnings + task.estimatedPayout,
                weeklyEarnings: r.weeklyEarnings + task.estimatedPayout,
              }
            : r
        );

        updatedPayments = [
          {
            id: `pay-${Date.now()}`,
            bookingRef: task.bookingRef,
            type: 'runner_payout',
            partyName: activeRunner.name,
            grossAmount: task.estimatedPayout,
            commissionAmount: 0,
            netAmount: task.estimatedPayout,
            method: 'Daily Runner Payout',
            status: 'settled',
            date: `Today, ${timeStr}`,
          },
          ...prev.payments,
        ];

        if (task.type === 'pickup') {
          // Hand off to Partner!
          updatedBookings = prev.bookings.map((b) =>
            b.id === task.bookingId
              ? {
                  ...b,
                  status: 'at_partner',
                  partnerStage: 'receiving',
                  timeline: [
                    ...b.timeline,
                    {
                      status: 'at_partner',
                      label: 'Delivered to Local Partner',
                      timestamp: timeStr,
                      actor: activeRunner.name,
                      note: `Checked in at ${b.assignedPartnerName ?? 'Partner Studio'}`,
                    },
                  ],
                }
              : b
          );
          updatedNotifs = pushNotification(
            updatedNotifs,
            'partner',
            `Order Received from Runner: ${task.bookingRef}`,
            `${activeRunner.name} dropped off ${task.customerName}'s order. Ready for processing.`,
            task.bookingId
          );
          updatedNotifs = pushNotification(
            updatedNotifs,
            'customer',
            `Items Reached Partner Studio`,
            `Your order ${task.bookingRef} has been checked in safely.`,
            task.bookingId
          );
        } else {
          // Return delivery or direct errand completed!
          updatedBookings = prev.bookings.map((b) =>
            b.id === task.bookingId
              ? {
                  ...b,
                  status: 'completed',
                  partnerStage: 'completed',
                  timeline: [
                    ...b.timeline,
                    {
                      status: 'completed',
                      label: 'Delivered & Completed',
                      timestamp: timeStr,
                      actor: activeRunner.name,
                      note: 'Return handover verified with customer',
                    },
                  ],
                }
              : b
          );
          updatedNotifs = pushNotification(
            updatedNotifs,
            'customer',
            `Order ${task.bookingRef} Delivered!`,
            `${activeRunner.name} completed delivery. Rate your experience anytime.`,
            task.bookingId
          );
          updatedNotifs = pushNotification(
            updatedNotifs,
            'admin',
            `Managed Order ${task.bookingRef} Completed`,
            `Full pickup → partner → return chain completed.`,
            task.bookingId
          );
        }
      }

      return {
        ...prev,
        runnerTasks: updatedTasks,
        bookings: updatedBookings,
        runners: updatedRunners,
        notifications: updatedNotifs,
        payments: updatedPayments,
      };
    });

    if (nextStep === 'completed') {
      showToast('Runner task completed! Earnings credited.');
    }
  };

  // Partner actions
  const partnerAcceptBooking = (bookingId: string) => {
    const timeStr = nowTimeLabel();
    setState((prev) => {
      const target = prev.bookings.find((b) => b.id === bookingId);
      if (!target) return prev;
      return {
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                partnerStage: 'accepted',
                status: b.status === 'confirmed' ? 'assigned' : b.status,
                timeline: [
                  ...b.timeline,
                  {
                    status: b.status === 'confirmed' ? 'assigned' : b.status,
                    label: 'Partner Accepted Booking',
                    timestamp: timeStr,
                    actor: activePartner.name,
                  },
                ],
              }
            : b
        ),
        notifications: pushNotification(
          prev.notifications,
          'customer',
          `${activePartner.name} accepted your booking`,
          `Booking ${target.reference} is confirmed and scheduled for fulfilment.`,
          bookingId
        ),
      };
    });
    showToast('Booking accepted by partner');
  };

  const partnerRejectBooking = (bookingId: string) => {
    const timeStr = nowTimeLabel();
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              assignedPartnerId: undefined,
              assignedPartnerName: undefined,
              partnerStage: undefined,
              status: 'confirmed',
              timeline: [
                ...b.timeline,
                {
                  status: 'confirmed',
                  label: 'Returned to Admin Dispatch',
                  timestamp: timeStr,
                  actor: activePartner.name,
                  note: 'Partner unavailable for this slot',
                },
              ],
            }
          : b
      ),
    }));
    showToast('Booking returned to Admin dispatch', 'warning');
  };

  const partnerAssignPro = (bookingId: string, proId: string) => {
    const pro = state.professionals.find((p) => p.id === proId);
    if (!pro) return;
    const timeStr = nowTimeLabel();
    setState((prev) => {
      const target = prev.bookings.find((b) => b.id === bookingId);
      if (!target) return prev;
      return {
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                assignedProId: pro.id,
                assignedProName: pro.name,
                proAcceptance: 'pending',
                partnerStage: 'processing',
                status: b.fulfilmentModel === 'managed-asset' ? 'in_service' : 'assigned',
                timeline: [
                  ...b.timeline,
                  {
                    status: b.fulfilmentModel === 'managed-asset' ? 'in_service' : 'assigned',
                    label: `Partner Assigned ${pro.name}`,
                    timestamp: timeStr,
                    actor: activePartner.name,
                  },
                ],
              }
            : b
        ),
        notifications: pushNotification(
          prev.notifications,
          'pro',
          `Partner Job Assigned: ${target.reference}`,
          `${activePartner.name} assigned you to ${target.customerName}'s ${target.items[0]?.name}.`,
          bookingId
        ),
      };
    });
    showToast(`Assigned ${pro.name} to booking`);
  };

  const partnerAdvanceStage = (
    bookingId: string,
    stage: 'receiving' | 'processing' | 'quality_check' | 'ready_for_return' | 'completed'
  ) => {
    const timeStr = nowTimeLabel();
    setState((prev) => {
      const target = prev.bookings.find((b) => b.id === bookingId);
      if (!target) return prev;

      let nextStatus: BookingStatus = target.status;
      let label = 'Partner Updated Progress';
      let nextRunnerTasks = prev.runnerTasks;
      let nextNotifs = prev.notifications;
      let nextPartners = prev.partners;

      if (stage === 'processing') {
        nextStatus = 'in_service';
        label = 'Service Processing at Partner';
      } else if (stage === 'quality_check') {
        nextStatus = 'in_service';
        label = 'Quality Check Passed';
      } else if (stage === 'ready_for_return') {
        nextStatus = 'return_assigned';
        label = 'Ready — Return Runner Dispatched';
        const returnTask: RunnerTask = {
          id: `tsk-ret-${Date.now()}`,
          bookingId: target.id,
          bookingRef: target.reference,
          type: 'return',
          categoryLabel: `${target.items[0]?.name ?? 'Managed Order'} Return Delivery`,
          customerName: target.customerName,
          pickupLocation: `${activePartner.name}, ${activePartner.area}`,
          dropLocation: target.address,
          distanceKm: 3.4,
          estimatedPayout: 90,
          timeRequirement: 'Deliver within 45 min',
          step: 'available',
          createdAt: `Today, ${timeStr}`,
        };
        nextRunnerTasks = [returnTask, ...prev.runnerTasks];
        nextNotifs = pushNotification(
          nextNotifs,
          'runner',
          `Return Delivery Ready: ${target.reference}`,
          `Pick up completed order from ${activePartner.name} → ${target.area}. Payout ₹90.`,
          bookingId
        );
        nextNotifs = pushNotification(
          nextNotifs,
          'customer',
          `Order Ready for Return · ${target.reference}`,
          `${activePartner.name} finished processing. A WORKIT Runner is bringing it back.`,
          bookingId
        );
      } else if (stage === 'completed') {
        nextStatus = 'completed';
        label = 'Partner Marked Completed';
        const partner = prev.partners.find((pt) => pt.id === (target.assignedPartnerId ?? activePartner.id));
        const split = calculateCommissionSplit(target.subtotal, partner?.commissionRate ?? 15);
        nextPartners = prev.partners.map((pt) =>
          pt.id === (target.assignedPartnerId ?? activePartner.id)
            ? {
                ...pt,
                totalRevenue: pt.totalRevenue + target.subtotal,
                pendingSettlement: pt.pendingSettlement + split.netPayout,
              }
            : pt
        );
      }

      return {
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                partnerStage: stage,
                status: nextStatus,
                timeline: [
                  ...b.timeline,
                  { status: nextStatus, label, timestamp: timeStr, actor: activePartner.name },
                ],
              }
            : b
        ),
        runnerTasks: nextRunnerTasks,
        notifications: nextNotifs,
        partners: nextPartners,
      };
    });
    showToast(`Order stage updated to ${stage.replace(/_/g, ' ')}`);
  };

  const addPartnerService = (service: Omit<ServiceItem, 'id' | 'rating' | 'reviewCount'>) => {
    const newSrv: ServiceItem = {
      ...service,
      id: `srv-custom-${Date.now()}`,
      rating: 4.8,
      reviewCount: 1,
    };
    setState((prev) => ({ ...prev, services: [newSrv, ...prev.services] }));
    showToast(`Added "${service.name}" to live catalog`);
  };

  const updatePartnerService = (serviceId: string, patch: Partial<ServiceItem>) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.id === serviceId ? { ...s, ...patch } : s)),
    }));
    showToast('Service updated');
  };

  const deletePartnerService = (serviceId: string) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.filter((s) => s.id !== serviceId),
    }));
    showToast('Service removed from catalog', 'info');
  };

  const updatePartnerProfile = (patch: Partial<PartnerBusiness>) => {
    setState((prev) => ({
      ...prev,
      partners: prev.partners.map((p) => (p.id === activePartnerId ? { ...p, ...patch } : p)),
    }));
    showToast('Business profile saved');
  };

  // Admin actions
  const adminAssignPro = (bookingId: string, proId: string) => {
    const pro = state.professionals.find((p) => p.id === proId);
    if (!pro) return;
    const timeStr = nowTimeLabel();
    setState((prev) => {
      const target = prev.bookings.find((b) => b.id === bookingId);
      if (!target) return prev;
      return {
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                assignedProId: pro.id,
                assignedProName: pro.name,
                proAcceptance: 'pending',
                status: 'assigned',
                etaMinutes: 20,
                timeline: [
                  ...b.timeline,
                  {
                    status: 'assigned',
                    label: `Admin Assigned ${pro.name}`,
                    timestamp: timeStr,
                    actor: 'WORKIT Admin Dispatch',
                  },
                ],
              }
            : b
        ),
        notifications: pushNotification(
          pushNotification(
            prev.notifications,
            'pro',
            `New Dispatch Request: ${target.reference}`,
            `Admin assigned ${target.items[0]?.name} at ${target.area}. Tap Accept to start.`,
            bookingId
          ),
          'customer',
          `Professional Assigned: ${pro.name}`,
          `${pro.name} (${pro.rating}★) has been assigned to booking ${target.reference}.`,
          bookingId
        ),
      };
    });
    showToast(`Assigned ${pro.name} to booking`);
  };

  const adminAssignRunner = (bookingId: string, runnerId: string) => {
    const runner = state.runners.find((r) => r.id === runnerId);
    if (!runner) return;
    const timeStr = nowTimeLabel();
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              assignedRunnerId: runner.id,
              assignedRunnerName: runner.name,
              status: b.status === 'confirmed' ? 'pickup_assigned' : b.status,
              timeline: [
                ...b.timeline,
                {
                  status: 'pickup_assigned',
                  label: `Admin Dispatched Runner ${runner.name}`,
                  timestamp: timeStr,
                  actor: 'WORKIT Admin Dispatch',
                },
              ],
            }
          : b
      ),
    }));
    showToast(`Runner ${runner.name} dispatched`);
  };

  const adminVerifyPro = (proId: string, status: VerificationStatus) => {
    setState((prev) => ({
      ...prev,
      professionals: prev.professionals.map((p) =>
        p.id === proId
          ? {
              ...p,
              verificationStatus: status,
              isOnline: status === 'verified' ? true : p.isOnline,
              documents: p.documents.map((d) => ({
                ...d,
                status: status === 'verified' ? 'verified' : status === 'rejected' ? 'flagged' : d.status,
              })),
            }
          : p
      ),
    }));
    showToast(`Professional verification updated: ${status}`);
  };

  const adminVerifyPartner = (partnerId: string, status: VerificationStatus) => {
    setState((prev) => ({
      ...prev,
      partners: prev.partners.map((pt) =>
        pt.id === partnerId ? { ...pt, verificationStatus: status } : pt
      ),
    }));
    showToast(`Partner verification updated: ${status}`);
  };

  const adminToggleUserStatus = (
    type: 'customer' | 'pro' | 'runner' | 'partner',
    id: string
  ) => {
    setState((prev) => {
      if (type === 'customer') {
        return {
          ...prev,
          customers: prev.customers.map((c) =>
            c.id === id ? { ...c, status: c.status === 'active' ? 'suspended' : 'active' } : c
          ),
        };
      }
      if (type === 'pro') {
        return {
          ...prev,
          professionals: prev.professionals.map((p) =>
            p.id === id
              ? { ...p, accountStatus: p.accountStatus === 'active' ? 'suspended' : 'active' }
              : p
          ),
        };
      }
      if (type === 'runner') {
        return {
          ...prev,
          runners: prev.runners.map((r) =>
            r.id === id
              ? { ...r, accountStatus: r.accountStatus === 'active' ? 'suspended' : 'active' }
              : r
          ),
        };
      }
      return {
        ...prev,
        partners: prev.partners.map((pt) =>
          pt.id === id
            ? { ...pt, accountStatus: pt.accountStatus === 'active' ? 'suspended' : 'active' }
            : pt
        ),
      };
    });
    showToast('Account status updated');
  };

  const adminUpdateCategoryCommission = (categoryId: ServiceCategoryId, rate: number) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === categoryId ? { ...c, commissionRate: rate } : c
      ),
      services: prev.services.map((s) =>
        s.categoryId === categoryId ? { ...s, commissionRate: rate } : s
      ),
    }));
    showToast(`Updated commission rate to ${rate}%`);
  };

  const adminUpdateSettings = (patch: Partial<PlatformSettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
    showToast('Platform settings saved');
  };

  const adminSettlePayment = (paymentId: string) => {
    setState((prev) => ({
      ...prev,
      payments: prev.payments.map((p) => (p.id === paymentId ? { ...p, status: 'settled' } : p)),
    }));
    showToast('Payout marked as settled');
  };

  const launchScenario = (scenario: 'A' | 'B' | 'C') => {
    if (scenario === 'A') {
      setFocusedBookingId('bk-101');
      setActiveProId('pro-rohit');
      setActiveRole('customer');
      showToast('Scenario A loaded: On-Site Electrician (Customer → Admin → Pro → Customer)', 'info');
    } else if (scenario === 'B') {
      setFocusedBookingId('bk-102');
      setActivePartnerId('prt-freshfold');
      setActiveRole('runner');
      showToast('Scenario B loaded: Managed Laundry (Runner Pickup → FreshFold Partner → Return)', 'info');
    } else {
      setFocusedBookingId('bk-103');
      setActivePartnerId('prt-sharma-auto');
      setActiveProId('pro-aman');
      setActiveRole('partner');
      showToast('Scenario C loaded: Sharma Auto Care Partner → Assign Aman → Settlement', 'info');
    }
  };

  const resetDemoData = () => {
    const fresh = getDefaultState();
    setState(fresh);
    setFocusedBookingId('bk-101');
    showToast('Demo state reset to initial Delhi NCR dataset', 'info');
  };

  return (
    <WorkitContext.Provider
      value={{
        activeRole,
        setActiveRole,
        activeCustomerId,
        activeProId,
        setActiveProId,
        activeRunnerId,
        activePartnerId,
        setActivePartnerId,
        activeCustomer,
        activePro,
        activeRunner,
        activePartner,
        ...state,
        toast,
        showToast,
        focusedBookingId,
        setFocusedBookingId,
        addToBasket,
        updateBasketQty,
        removeFromBasket,
        clearBasket,
        createBooking,
        cancelBooking,
        rescheduleBooking,
        submitReview,
        selectCustomerLocation,
        updateCustomerProfile,
        addCustomerAddress,
        markNotificationsRead,
        toggleProAvailability,
        acceptProJob,
        declineProJob,
        advanceProJobStatus,
        updateProProfile,
        toggleRunnerAvailability,
        acceptRunnerTask,
        declineRunnerTask,
        advanceRunnerTaskStep,
        partnerAcceptBooking,
        partnerRejectBooking,
        partnerAssignPro,
        partnerAdvanceStage,
        addPartnerService,
        updatePartnerService,
        deletePartnerService,
        updatePartnerProfile,
        adminAssignPro,
        adminAssignRunner,
        adminVerifyPro,
        adminVerifyPartner,
        adminToggleUserStatus,
        adminUpdateCategoryCommission,
        adminUpdateSettings,
        adminSettlePayment,
        launchScenario,
        resetDemoData,
      }}
    >
      {children}
    </WorkitContext.Provider>
  );
};

export function useWorkit(): WorkitContextValue {
  const ctx = useContext(WorkitContext);
  if (!ctx) {
    throw new Error('useWorkit must be used inside WorkitProvider');
  }
  return ctx;
}
