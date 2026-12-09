import React, { useState } from 'react';
import {
  Bell,
  Bike,
  Building2,
  CreditCard,
  HelpCircle,
  LayoutDashboard,
  LogIn,
  MapPin,
  Plus,
  Shield,
  User,
  Wrench,
} from 'lucide-react';
import { useWorkit } from '../../context/WorkitContext';
import { DELHI_NCR_AREAS } from '../../data/seedData';
import type { AppRole } from '../../types/workit';
import { formatINR } from '../../utils/pricing';

interface CustomerProfileProps {
  onLaunchOnboarding: () => void;
  onOpenPortalLogin: (portal?: AppRole) => void;
  onOpenAbout: () => void;
}

export const CustomerProfile: React.FC<CustomerProfileProps> = ({
  onLaunchOnboarding,
  onOpenPortalLogin,
  onOpenAbout,
}) => {
  const {
    activeCustomer,
    updateCustomerProfile,
    addCustomerAddress,
    showToast,
  } = useWorkit();

  const [name, setName] = useState(activeCustomer.name);
  const [email, setEmail] = useState(activeCustomer.email);
  const [phone, setPhone] = useState(activeCustomer.phone);

  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addrLabel, setAddrLabel] = useState('');
  const [addrLine1, setAddrLine1] = useState('');
  const [addrArea, setAddrArea] = useState(DELHI_NCR_AREAS[0]);
  const [addrPin, setAddrPin] = useState('110085');

  const [whatsappUpdates, setWhatsappUpdates] = useState(true);
  const [shareLocation, setShareLocation] = useState(true);

  const handleSaveDetails = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    updateCustomerProfile({ name: name.trim(), email: email.trim(), phone: phone.trim() });
  };

  const handleAddAddr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrLabel.trim() || !addrLine1.trim()) return;
    addCustomerAddress({
      label: addrLabel.trim(),
      line1: addrLine1.trim(),
      area: addrArea,
      city: 'New Delhi',
      pincode: addrPin.trim() || '110085',
    });
    setAddrLabel('');
    setAddrLine1('');
    setShowAddAddress(false);
  };

  return (
    <div className="space-y-5 pb-8 max-w-2xl mx-auto">
      {/* Header Identity Card */}
      <div className="rounded-2xl bg-[#064C32] text-white p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-14 h-14 rounded-2xl bg-white text-[#064C32] font-extrabold text-lg flex items-center justify-center shrink-0">
            {activeCustomer.avatarInitials}
          </div>
          <div className="min-w-0">
            <h1 className="text-lg font-extrabold truncate">{activeCustomer.name}</h1>
            <p className="text-xs text-[#E8F3E9] truncate">{activeCustomer.phone}</p>
            <p className="text-[11px] text-[#E8F3E9]/80 mt-0.5 tabular-nums">
              {activeCustomer.totalBookings} bookings · {formatINR(activeCustomer.totalSpend)} lifetime spend
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLaunchOnboarding}
          className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold shrink-0"
        >
          Preview Onboarding
        </button>
      </div>

      {/* Personal Details */}
      <form
        onSubmit={handleSaveDetails}
        className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3"
      >
        <h2 className="text-sm font-bold text-[#17251E] inline-flex items-center gap-1.5">
          <User className="w-4 h-4 text-[#087A48]" />
          Personal Details
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="prof-name" className="block text-xs font-semibold mb-1">Full Name</label>
            <input
              id="prof-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl border border-[#DCE3DD] text-xs outline-none focus:border-[#064C32]"
            />
          </div>
          <div>
            <label htmlFor="prof-phone" className="block text-xs font-semibold mb-1">Mobile Number</label>
            <input
              id="prof-phone"
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl border border-[#DCE3DD] text-xs outline-none focus:border-[#064C32]"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="prof-email" className="block text-xs font-semibold mb-1">Email</label>
            <input
              id="prof-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl border border-[#DCE3DD] text-xs outline-none focus:border-[#064C32]"
            />
          </div>
        </div>
        <button
          type="submit"
          className="min-h-[42px] px-4 py-2 rounded-xl bg-[#064C32] text-white text-xs font-bold"
        >
          Save Profile Changes
        </button>
      </form>

      {/* Saved Addresses */}
      <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#17251E] inline-flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#F47721]" />
            Saved Delhi NCR Addresses
          </h2>
          <button
            type="button"
            onClick={() => setShowAddAddress((v) => !v)}
            className="text-xs font-bold text-[#087A48] inline-flex items-center gap-1 min-h-[36px]"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New
          </button>
        </div>

        <div className="space-y-2">
          {activeCustomer.addresses.map((addr) => (
            <div key={addr.id} className="rounded-xl bg-[#F6F8F6] p-3 text-xs">
              <p className="font-bold text-[#17251E]">{addr.label}</p>
              <p className="text-[#69756E] mt-0.5">
                {addr.line1}, {addr.area} – {addr.pincode}
              </p>
            </div>
          ))}
        </div>

        {showAddAddress && (
          <form onSubmit={handleAddAddr} className="pt-3 border-t border-[#E8ECE8] space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Label (e.g., Studio, Flat 2)"
                value={addrLabel}
                onChange={(e) => setAddrLabel(e.target.value)}
                required
                className="min-h-[40px] px-3 rounded-xl border border-[#DCE3DD] text-xs"
              />
              <select
                value={addrArea}
                onChange={(e) => setAddrArea(e.target.value)}
                className="min-h-[40px] px-3 rounded-xl border border-[#DCE3DD] text-xs bg-white"
              >
                {DELHI_NCR_AREAS.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
              <input
                type="text"
                placeholder="House / Flat / Street"
                value={addrLine1}
                onChange={(e) => setAddrLine1(e.target.value)}
                required
                className="sm:col-span-2 min-h-[40px] px-3 rounded-xl border border-[#DCE3DD] text-xs"
              />
            </div>
            <button
              type="submit"
              className="min-h-[40px] px-4 rounded-xl bg-[#064C32] text-white text-xs font-bold"
            >
              Save Address
            </button>
          </form>
        )}
      </div>

      {/* Saved Payment Methods & Preferences */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4 space-y-2.5">
          <h2 className="text-sm font-bold text-[#17251E] inline-flex items-center gap-1.5">
            <CreditCard className="w-4 h-4 text-[#087A48]" />
            Payment Methods
          </h2>
          <p className="text-xs text-[#17251E] font-medium">UPI: ansh.raj@okhdfcbank</p>
          <p className="text-xs text-[#69756E]">HDFC Millennia •••• 8412</p>
          <p className="text-[11px] text-[#69756E]">Simulated demo methods stored locally</p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4 space-y-2.5">
          <h2 className="text-sm font-bold text-[#17251E] inline-flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-[#087A48]" />
            Notifications & Privacy
          </h2>
          <label className="flex items-center justify-between text-xs cursor-pointer">
            <span className="inline-flex items-center gap-1.5 text-[#17251E]">
              <Bell className="w-3.5 h-3.5 text-[#69756E]" />
              Booking Status Alerts
            </span>
            <input
              type="checkbox"
              checked={whatsappUpdates}
              onChange={(e) => setWhatsappUpdates(e.target.checked)}
              className="w-4 h-4 accent-[#064C32]"
            />
          </label>
          <label className="flex items-center justify-between text-xs cursor-pointer">
            <span className="text-[#17251E]">Masked Phone Number</span>
            <input
              type="checkbox"
              checked={shareLocation}
              onChange={(e) => setShareLocation(e.target.checked)}
              className="w-4 h-4 accent-[#064C32]"
            />
          </label>
        </div>
      </div>

      {/* Partner, Pro & Staff Logins */}
      <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#17251E] inline-flex items-center gap-1.5">
              <LogIn className="w-4 h-4 text-[#F47721]" />
              Partner, Pro &amp; Staff Logins
            </h2>
            <p className="text-xs text-[#69756E] mt-0.5">
              Sign in to a service professional, runner, business partner, or operations account.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={() => onOpenPortalLogin('pro')}
            className="min-h-[48px] p-3 rounded-xl border border-[#E8ECE8] bg-[#FAFBF9] hover:border-[#064C32] text-left transition-colors"
          >
            <Wrench className="w-4 h-4 text-[#064C32] mb-1.5" />
            <span className="block text-xs font-bold text-[#17251E]">WORKIT Pro</span>
            <span className="block text-[11px] text-[#69756E]">Pro Login</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenPortalLogin('runner')}
            className="min-h-[48px] p-3 rounded-xl border border-[#E8ECE8] bg-[#FAFBF9] hover:border-[#064C32] text-left transition-colors"
          >
            <Bike className="w-4 h-4 text-[#F47721] mb-1.5" />
            <span className="block text-xs font-bold text-[#17251E]">Runner App</span>
            <span className="block text-[11px] text-[#69756E]">Rider Login</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenPortalLogin('partner')}
            className="min-h-[48px] p-3 rounded-xl border border-[#E8ECE8] bg-[#FAFBF9] hover:border-[#064C32] text-left transition-colors"
          >
            <Building2 className="w-4 h-4 text-[#064C32] mb-1.5" />
            <span className="block text-xs font-bold text-[#17251E]">Partner Portal</span>
            <span className="block text-[11px] text-[#69756E]">Business Login</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenPortalLogin('admin')}
            className="min-h-[48px] p-3 rounded-xl border border-[#E8ECE8] bg-[#FAFBF9] hover:border-[#064C32] text-left transition-colors"
          >
            <LayoutDashboard className="w-4 h-4 text-[#087A48] mb-1.5" />
            <span className="block text-xs font-bold text-[#17251E]">Admin Console</span>
            <span className="block text-[11px] text-[#69756E]">Staff Login</span>
          </button>
        </div>
      </div>

      {/* Help & Support */}
      <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs">
          <HelpCircle className="w-4 h-4 text-[#087A48] shrink-0" />
          <div>
            <p className="font-bold text-[#17251E]">Need Help with a Booking?</p>
            <p className="text-[#69756E]">Delhi NCR Support: +91 11 4089 2400 (7 AM – 10 PM)</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenAbout}
            className="min-h-[40px] px-3.5 rounded-xl bg-[#E8F3E9] text-xs font-bold text-[#064C32]"
          >
            About WORKIT
          </button>
          <button
            type="button"
            onClick={() => showToast('Support callback scheduled in 5 mins (simulated)', 'info')}
            className="min-h-[40px] px-3.5 rounded-xl border border-[#E8ECE8] text-xs font-bold text-[#17251E]"
          >
            Request Callback
          </button>
        </div>
      </div>
    </div>
  );
};
