import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, MapPin, ShieldCheck, Smartphone } from 'lucide-react';
import { WorkitLogo } from '../../components/common/WorkitLogo';
import { useWorkit } from '../../context/WorkitContext';
import { DELHI_NCR_AREAS } from '../../data/seedData';

interface CustomerOnboardingProps {
  onComplete: () => void;
}

export const CustomerOnboarding: React.FC<CustomerOnboardingProps> = ({ onComplete }) => {
  const { activeCustomer, updateCustomerProfile, selectCustomerLocation, showToast } = useWorkit();
  const [step, setStep] = useState<'welcome' | 'phone' | 'otp' | 'profile' | 'location'>('welcome');
  const [phone, setPhone] = useState('9811427490');
  const [otp, setOtp] = useState('4829');
  const [name, setName] = useState(activeCustomer.name);
  const [email, setEmail] = useState(activeCustomer.email);
  const [selectedArea, setSelectedArea] = useState(activeCustomer.activeArea);
  const [locationAllowed, setLocationAllowed] = useState(false);
  const [error, setError] = useState('');

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length !== 10) {
      setError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    setError('');
    showToast('Simulated OTP 4829 sent via SMS', 'info');
    setStep('otp');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.trim().length !== 4) {
      setError('Enter the 4-digit verification code (demo: 4829).');
      return;
    }
    setError('');
    setStep('profile');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    setError('');
    updateCustomerProfile({
      name: name.trim(),
      email: email.trim() || activeCustomer.email,
      phone: `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`,
    });
    setStep('location');
  };

  const handleFinishLocation = () => {
    selectCustomerLocation(selectedArea);
    onComplete();
  };

  return (
    <div className="min-h-screen bg-[#F6F8F6] flex flex-col justify-between p-4 sm:p-6">
      <div className="max-w-md w-full mx-auto flex-1 flex flex-col justify-center">
        <div className="bg-white rounded-3xl border border-[#E8ECE8] shadow-sm overflow-hidden">
          {/* Top Brand Strip */}
          <div className="bg-[#064C32] px-6 py-5 text-white flex items-center justify-between">
            <WorkitLogo size="sm" inverted />
            <button
              type="button"
              onClick={onComplete}
              className="text-xs font-semibold text-[#E8F3E9] hover:text-white underline underline-offset-2 min-h-[36px] px-2"
            >
              Demo Login (Ansh)
            </button>
          </div>

          <div className="p-6 space-y-5">
            {step === 'welcome' && (
              <>
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#087A48]">
                    Delhi NCR · Everyday Services Platform
                  </p>
                  <h1 className="text-2xl font-extrabold text-[#17251E] leading-tight">
                    Your To-Do, <span className="text-[#F47721]">Done.</span>
                  </h1>
                  <p className="text-sm text-[#69756E] leading-relaxed">
                    Book verified electricians, laundry pickup, home cleaning, vehicle detailing, and daily errands in one unified basket.
                  </p>
                </div>

                <div className="rounded-2xl bg-[#FFF9EF] border border-[#E8ECE8] p-4 space-y-2.5 text-xs text-[#17251E]">
                  <p className="flex items-center gap-2 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-[#087A48] shrink-0" />
                    Background-verified Delhi NCR professionals & runners
                  </p>
                  <p className="flex items-center gap-2 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-[#087A48] shrink-0" />
                    Multi-service basket with automatic ₹100 bundle savings
                  </p>
                  <p className="flex items-center gap-2 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-[#087A48] shrink-0" />
                    ASAP 30-min dispatch or flexible repeat scheduling
                  </p>
                </div>

                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setStep('phone')}
                    className="w-full min-h-[48px] rounded-xl bg-[#064C32] hover:bg-[#087A48] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    Continue with Mobile Number
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onComplete}
                    className="w-full min-h-[44px] rounded-xl bg-[#E8F3E9] hover:bg-[#d8ebd9] text-[#064C32] font-semibold text-sm transition-colors"
                  >
                    One-Click Demo Access (Ansh Raj)
                  </button>
                </div>
              </>
            )}

            {step === 'phone' && (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-[#17251E]">Login or Sign up</h2>
                  <p className="text-xs text-[#69756E] mt-1">
                    Simulated OTP login for Delhi NCR demonstration.
                  </p>
                </div>
                <div>
                  <label htmlFor="cust-phone" className="block text-xs font-semibold text-[#17251E] mb-1.5">
                    Mobile Number
                  </label>
                  <div className="flex items-center rounded-xl border border-[#D4DCD6] focus-within:border-[#064C32] overflow-hidden bg-white">
                    <span className="px-3.5 py-3 text-sm font-semibold text-[#69756E] bg-[#F6F8F6] border-r border-[#E8ECE8]">
                      +91
                    </span>
                    <input
                      id="cust-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="98114 27490"
                      className="flex-1 px-3.5 py-3 text-sm font-medium text-[#17251E] outline-none tabular-nums"
                    />
                  </div>
                  {error && <p className="text-xs text-red-600 mt-1.5">{error}</p>}
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[48px] rounded-xl bg-[#F47721] hover:bg-[#E06614] text-white font-bold text-sm transition-colors"
                >
                  Send Simulated OTP
                </button>
              </form>
            )}

            {step === 'otp' && (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-[#17251E]">Verify OTP</h2>
                  <p className="text-xs text-[#69756E] mt-1">
                    Enter the 4-digit demo code sent to +91 {phone} (Pre-filled: 4829).
                  </p>
                </div>
                <div>
                  <label htmlFor="cust-otp" className="block text-xs font-semibold text-[#17251E] mb-1.5">
                    4-Digit Verification Code
                  </label>
                  <input
                    id="cust-otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    className="w-full px-4 py-3 rounded-xl border border-[#D4DCD6] focus:border-[#064C32] text-center text-xl font-mono font-bold tracking-[0.5em] text-[#064C32] outline-none"
                  />
                  {error && <p className="text-xs text-red-600 mt-1.5">{error}</p>}
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[48px] rounded-xl bg-[#064C32] hover:bg-[#087A48] text-white font-bold text-sm transition-colors"
                >
                  Verify & Continue
                </button>
              </form>
            )}

            {step === 'profile' && (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-[#17251E]">Complete Your Profile</h2>
                  <p className="text-xs text-[#69756E] mt-1">
                    Used on booking receipts and technician handover updates.
                  </p>
                </div>
                <div className="space-y-3">
                  <div>
                    <label htmlFor="cust-name" className="block text-xs font-semibold text-[#17251E] mb-1">
                      Full Name
                    </label>
                    <input
                      id="cust-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DCD6] focus:border-[#064C32] text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="cust-email" className="block text-xs font-semibold text-[#17251E] mb-1">
                      Email Address
                    </label>
                    <input
                      id="cust-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DCD6] focus:border-[#064C32] text-sm outline-none"
                    />
                  </div>
                </div>
                {error && <p className="text-xs text-red-600">{error}</p>}
                <button
                  type="submit"
                  className="w-full min-h-[48px] rounded-xl bg-[#064C32] hover:bg-[#087A48] text-white font-bold text-sm transition-colors"
                >
                  Save & Choose Location
                </button>
              </form>
            )}

            {step === 'location' && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-[#17251E]">Select Delhi NCR Area</h2>
                  <p className="text-xs text-[#69756E] mt-1">
                    WORKIT availability and 30-min ASAP slots are tailored to your neighbourhood.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setLocationAllowed(true);
                    setSelectedArea('Rohini, Delhi');
                    showToast('Simulated GPS detected: Rohini Sector 13, Delhi', 'info');
                  }}
                  className={`w-full min-h-[46px] px-4 py-2.5 rounded-xl border text-left flex items-center justify-between text-xs font-semibold transition-colors ${
                    locationAllowed
                      ? 'bg-[#E8F3E9] border-[#064C32] text-[#064C32]'
                      : 'bg-[#FFF9EF] border-[#F47721]/40 text-[#17251E]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#F47721]" />
                    {locationAllowed
                      ? 'Simulated Location Active: Rohini, Delhi'
                      : 'Allow Simulated Location Access'}
                  </span>
                  <span className="text-[#064C32]">{locationAllowed ? 'Ready' : 'Detect'}</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  {DELHI_NCR_AREAS.slice(0, 6).map((area) => (
                    <button
                      key={area}
                      type="button"
                      onClick={() => setSelectedArea(area)}
                      className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold text-left transition-colors ${
                        selectedArea === area
                          ? 'bg-[#064C32] text-white border-[#064C32]'
                          : 'bg-white text-[#17251E] border-[#E8ECE8] hover:border-[#064C32]/40'
                      }`}
                    >
                      {area}
                    </button>
                  ))}
                </div>

                <p className="text-[11px] text-[#087A48] flex items-center gap-1.5 font-medium">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  All 8 WORKIT service categories are live in {selectedArea}
                </p>

                <button
                  type="button"
                  onClick={handleFinishLocation}
                  className="w-full min-h-[48px] rounded-xl bg-[#F47721] hover:bg-[#E06614] text-white font-bold text-sm transition-colors"
                >
                  Explore Services in {selectedArea.split(',')[0]}
                </button>
              </div>
            )}
          </div>
        </div>

        <p className="text-center text-[11px] text-[#69756E] mt-4 inline-flex items-center justify-center gap-1.5">
          <Smartphone className="w-3.5 h-3.5" />
          Prototype simulation · No real SMS or GPS calls made
        </p>
      </div>
    </div>
  );
};
