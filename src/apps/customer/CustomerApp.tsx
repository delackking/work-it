import React, { useMemo, useState } from 'react';
import {
  Bell,
  CalendarCheck,
  ChevronDown,
  Compass,
  Home,
  Info,
  Layers,
  LogIn,
  MapPin,
  ShoppingBasket,
  User,
  X,
} from 'lucide-react';
import { WorkitLogo } from '../../components/common/WorkitLogo';
import { useWorkit } from '../../context/WorkitContext';
import { DELHI_NCR_AREAS } from '../../data/seedData';
import type { AppRole, ServiceCategoryId, ServiceItem } from '../../types/workit';
import { CustomerAbout } from './CustomerAbout';
import { CustomerBookingsAndTracking } from './CustomerBookingsAndTracking';
import { CustomerCheckoutFlow } from './CustomerCheckoutFlow';
import { CustomerDiscovery } from './CustomerDiscovery';
import { CustomerHome } from './CustomerHome';
import { CustomerOnboarding } from './CustomerOnboarding';
import { CustomerProfile } from './CustomerProfile';

type CustomerTab = 'home' | 'services' | 'basket' | 'bookings' | 'profile' | 'about';

interface CustomerAppProps {
  onOpenRoleSwitcher: (portal?: AppRole) => void;
}

export const CustomerApp: React.FC<CustomerAppProps> = ({ onOpenRoleSwitcher }) => {
  const {
    activeCustomer,
    basket,
    notifications,
    markNotificationsRead,
    selectCustomerLocation,
    addToBasket,
  } = useWorkit();

  const [showOnboarding, setShowOnboarding] = useState(false);
  const [activeTab, setActiveTab] = useState<CustomerTab>('home');
  const [discoveryCategory, setDiscoveryCategory] = useState<ServiceCategoryId | 'all'>('all');
  const [discoveryQuery, setDiscoveryQuery] = useState('');
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [trackingBookingId, setTrackingBookingId] = useState<string | null>(null);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showNotifDrawer, setShowNotifDrawer] = useState(false);

  const basketCount = useMemo(
    () => basket.reduce((sum, item) => sum + item.quantity, 0),
    [basket]
  );

  const customerNotifs = useMemo(
    () => notifications.filter((n) => n.targetRole === 'customer' || n.targetRole === 'all'),
    [notifications]
  );
  const unreadCount = customerNotifs.filter((n) => !n.read).length;

  if (showOnboarding) {
    return <CustomerOnboarding onComplete={() => setShowOnboarding(false)} />;
  }

  const handleSelectCategory = (catId: ServiceCategoryId) => {
    setDiscoveryCategory(catId);
    setDiscoveryQuery('');
    setSelectedService(null);
    setActiveTab('services');
  };

  const handleOpenService = (srv: ServiceItem) => {
    setSelectedService(srv);
    setActiveTab('services');
  };

  const handleBookNow = (srv: ServiceItem) => {
    addToBasket(srv.id, 1);
    setSelectedService(null);
    setActiveTab('basket');
  };

  const handleTrackBooking = (bookingId: string) => {
    setTrackingBookingId(bookingId);
    setActiveTab('bookings');
  };

  const navItems: {
    id: CustomerTab;
    label: string;
    Icon: React.FC<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'home', label: 'Home', Icon: Home },
    { id: 'services', label: 'Services', Icon: Compass },
    { id: 'basket', label: 'Basket', Icon: ShoppingBasket, badge: basketCount },
    { id: 'bookings', label: 'Bookings', Icon: CalendarCheck },
    { id: 'profile', label: 'Profile', Icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#F6F8F6] flex flex-col">
      {/* Compact Sticky Top Header (54px on mobile for 15% sticky budget) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E8ECE8]">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-6">
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                setActiveTab('home');
                setSelectedService(null);
                setTrackingBookingId(null);
              }}
              aria-label="WORKIT Home"
              className="shrink-0"
            >
              <WorkitLogo size="sm" />
            </button>

            <button
              type="button"
              onClick={() => setShowLocationModal(true)}
              aria-label="Change service location"
              className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-[#17251E] hover:text-[#064C32] min-h-[38px] px-1.5 sm:px-2 rounded-lg hover:bg-[#F3F6F4] truncate max-w-[110px] sm:max-w-[165px]"
            >
              <MapPin className="w-3.5 h-3.5 text-[#F47721] shrink-0" />
              <span className="truncate">{activeCustomer.activeArea.split(',')[0]}</span>
              <ChevronDown className="w-3 h-3 text-[#69756E] shrink-0" />
            </button>
          </div>

          {/* Desktop Inline Tabs */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Customer navigation">
            {navItems.map(({ id, label, badge }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActiveTab(id);
                  if (id !== 'services') setSelectedService(null);
                  if (id !== 'bookings') setTrackingBookingId(null);
                }}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors inline-flex items-center gap-1.5 ${
                  activeTab === id
                    ? 'bg-[#E8F3E9] text-[#064C32]'
                    : 'text-[#69756E] hover:text-[#17251E]'
                }`}
              >
                <span>{label}</span>
                {badge !== undefined && badge > 0 && (
                  <span className="px-1.5 py-0.5 rounded-md bg-[#F47721] text-white text-[10px] font-bold tabular-nums">
                    {badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                setShowNotifDrawer(true);
                markNotificationsRead('customer');
              }}
              aria-label={`Notifications (${unreadCount} unread)`}
              className="relative min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#17251E] hover:bg-[#F3F6F4]"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#F47721] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onOpenRoleSwitcher()}
              aria-label="Sign in or switch portal"
              className="min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#F3F6F4] hover:bg-[#E8F3E9] border border-[#DCE3DD] text-[#064C32] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Login</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3.5 sm:px-6 pt-4 pb-20 md:pb-10">
        {activeTab === 'home' && (
          <CustomerHome
            onSelectCategory={handleSelectCategory}
            onOpenService={handleOpenService}
            onSearchSubmit={(q) => {
              setDiscoveryQuery(q);
              setDiscoveryCategory('all');
              setSelectedService(null);
              setActiveTab('services');
            }}
            onOpenBasket={() => setActiveTab('basket')}
            onTrackBooking={handleTrackBooking}
          />
        )}

        {activeTab === 'services' && (
          <CustomerDiscovery
            initialCategory={discoveryCategory}
            initialQuery={discoveryQuery}
            selectedService={selectedService}
            onSelectService={setSelectedService}
            onBookNow={handleBookNow}
          />
        )}

        {activeTab === 'basket' && (
          <CustomerCheckoutFlow
            onBrowseServices={() => {
              setSelectedService(null);
              setActiveTab('services');
            }}
            onTrackBooking={handleTrackBooking}
            onViewBookings={() => {
              setTrackingBookingId(null);
              setActiveTab('bookings');
            }}
          />
        )}

        {activeTab === 'bookings' && (
          <CustomerBookingsAndTracking
            trackingBookingId={trackingBookingId}
            onSelectTrackingBooking={setTrackingBookingId}
            onOpenBasket={() => setActiveTab('basket')}
          />
        )}

        {activeTab === 'profile' && (
          <CustomerProfile
            onLaunchOnboarding={() => setShowOnboarding(true)}
            onOpenPortalLogin={(portal) => onOpenRoleSwitcher(portal)}
            onOpenAbout={() => {
              setActiveTab('about');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'about' && (
          <CustomerAbout
            onBack={() => setActiveTab('home')}
            onBookService={() => {
              setSelectedService(null);
              setActiveTab('services');
            }}
            onOpenPortalLogin={(portal) => onOpenRoleSwitcher(portal)}
          />
        )}

        {/* Clean Consumer Footer with About Us & Portal Switcher */}
        <footer className="mt-10 pt-6 border-t border-[#E8ECE8] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <WorkitLogo size="sm" />
              <p className="text-xs text-[#69756E]">
                Your To&#8209;Do, Done. · Backed by RAYS · Delhi NCR
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('about');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                  activeTab === 'about'
                    ? 'bg-[#E8F3E9] border-[#064C32] text-[#064C32]'
                    : 'bg-white border-[#E8ECE8] text-[#17251E] hover:border-[#064C32]/40'
                }`}
              >
                <Info className="w-3.5 h-3.5 text-[#087A48]" />
                About Us
              </button>

              <button
                type="button"
                onClick={() => onOpenRoleSwitcher()}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#064C32] hover:bg-[#087A48] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                <Layers className="w-3.5 h-3.5" />
                Switch to Other Apps
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E8ECE8]/70 text-[11px] text-[#69756E]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <button
                type="button"
                onClick={() => onOpenRoleSwitcher('pro')}
                className="hover:text-[#064C32] font-semibold transition-colors"
              >
                WORKIT Pro
              </button>
              <button
                type="button"
                onClick={() => onOpenRoleSwitcher('runner')}
                className="hover:text-[#064C32] font-semibold transition-colors"
              >
                Runner App
              </button>
              <button
                type="button"
                onClick={() => onOpenRoleSwitcher('partner')}
                className="hover:text-[#064C32] font-semibold transition-colors"
              >
                Partner Portal
              </button>
              <button
                type="button"
                onClick={() => onOpenRoleSwitcher('admin')}
                className="hover:text-[#064C32] font-semibold transition-colors"
              >
                Admin Console
              </button>
            </div>
            <span>© {new Date().getFullYear()} WORKIT · RAYS</span>
          </div>
        </footer>
      </main>

      {/* Mobile Bottom Tab Bar (58px, strictly within 15% total sticky cap) */}
      <nav
        aria-label="Mobile customer navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E8ECE8] pb-safe"
      >
        <div className="grid grid-cols-5 h-[58px]">
          {navItems.map(({ id, label, Icon, badge }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActiveTab(id);
                  if (id !== 'services') setSelectedService(null);
                  if (id !== 'bookings') setTrackingBookingId(null);
                }}
                className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[48px] transition-colors ${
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

      {/* Location Selector Modal */}
      {showLocationModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Select Delhi NCR service location"
          onClick={() => setShowLocationModal(false)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#17251E]">Service Location (Delhi NCR)</h2>
              <button type="button" onClick={() => setShowLocationModal(false)} aria-label="Close">
                <X className="w-5 h-5 text-[#69756E]" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2">
              {DELHI_NCR_AREAS.map((area) => (
                <button
                  key={area}
                  type="button"
                  onClick={() => {
                    selectCustomerLocation(area);
                    setShowLocationModal(false);
                  }}
                  className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between ${
                    activeCustomer.activeArea === area
                      ? 'bg-[#E8F3E9] border-[#064C32] text-[#064C32]'
                      : 'bg-white border-[#E8ECE8] text-[#17251E]'
                  }`}
                >
                  <span>{area}</span>
                  {activeCustomer.activeArea === area && <span>Active</span>}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Notifications Drawer */}
      {showNotifDrawer && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Customer notifications"
          onClick={() => setShowNotifDrawer(false)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-5 space-y-3 max-h-[75vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#17251E]">Notifications</h2>
              <button type="button" onClick={() => setShowNotifDrawer(false)} aria-label="Close">
                <X className="w-5 h-5 text-[#69756E]" />
              </button>
            </div>
            {customerNotifs.length === 0 ? (
              <p className="text-xs text-[#69756E] py-4 text-center">You're all caught up!</p>
            ) : (
              <div className="space-y-2">
                {customerNotifs.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      if (n.bookingId) {
                        handleTrackBooking(n.bookingId);
                      }
                      setShowNotifDrawer(false);
                    }}
                    className="w-full text-left rounded-xl bg-[#F6F8F6] hover:bg-[#E8F3E9]/60 p-3 space-y-0.5 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#17251E]">{n.title}</p>
                      <span className="text-[10px] text-[#69756E] shrink-0">{n.timestamp}</span>
                    </div>
                    <p className="text-xs text-[#69756E]">{n.message}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
