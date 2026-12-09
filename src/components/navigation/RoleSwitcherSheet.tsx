import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bike,
  Building2,
  CheckCircle2,
  ChevronRight,
  KeyRound,
  LayoutDashboard,
  Lock,
  Phone,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { useWorkit } from '../../context/WorkitContext';
import type { AppRole } from '../../types/workit';
import { WorkitLogo } from '../common/WorkitLogo';

interface RoleSwitcherSheetProps {
  open: boolean;
  initialPortal?: AppRole | null;
  onClose: () => void;
}

interface PortalLoginConfig {
  role: Exclude<AppRole, 'hub'>;
  title: string;
  badge: string;
  subtitle: string;
  authMode: 'phone_otp' | 'email_passcode';
  identifierLabel: string;
  demoIdentifier: string;
  demoSecret: string;
  accountName: string;
  accountMeta: string;
  Icon: React.FC<{ className?: string }>;
}

const PORTAL_LOGINS: PortalLoginConfig[] = [
  {
    role: 'customer',
    title: 'WORKIT Customer',
    badge: 'Consumer App',
    subtitle: 'Book everyday services, manage basket & track live',
    authMode: 'phone_otp',
    identifierLabel: 'Mobile Number',
    demoIdentifier: '+91 98112 45019',
    demoSecret: '1234',
    accountName: 'Ansh Raj',
    accountMeta: 'Rohini Sector 13, Delhi',
    Icon: Smartphone,
  },
  {
    role: 'pro',
    title: 'WORKIT Pro Login',
    badge: 'Service Professional',
    subtitle: 'Accept incoming jobs, navigate on-site & track payouts',
    authMode: 'phone_otp',
    identifierLabel: 'Registered Pro Mobile',
    demoIdentifier: '+91 98114 22088',
    demoSecret: '4821',
    accountName: 'Rohit Sharma',
    accountMeta: 'Verified Electrician · 4.9★',
    Icon: Wrench,
  },
  {
    role: 'runner',
    title: 'WORKIT Runner Login',
    badge: 'Pickup & Delivery',
    subtitle: 'Manage doorstep pickups, proof photos & return drops',
    authMode: 'phone_otp',
    identifierLabel: 'Runner Mobile Number',
    demoIdentifier: '+91 98119 77420',
    demoSecret: '7390',
    accountName: 'Rahul Kumar',
    accountMeta: 'Rohini Hub · Active Rider',
    Icon: Bike,
  },
  {
    role: 'partner',
    title: 'Partner Portal Login',
    badge: 'Garage & Studio',
    subtitle: 'Manage workshop orders, assign staff & edit catalog',
    authMode: 'email_passcode',
    identifierLabel: 'Partner Work Email',
    demoIdentifier: 'sharma.autocare@workit.in',
    demoSecret: 'WORKIT2025',
    accountName: 'Sharma Auto Care',
    accountMeta: 'Pitampura Hub · Partner Studio',
    Icon: Building2,
  },
  {
    role: 'admin',
    title: 'Admin Console Login',
    badge: 'Operations HQ',
    subtitle: 'Delhi NCR dispatch, KYC approvals, ledger & settings',
    authMode: 'email_passcode',
    identifierLabel: 'Admin Staff Email',
    demoIdentifier: 'ops.admin@workit.in',
    demoSecret: 'ADMIN2025',
    accountName: 'WORKIT Command Desk',
    accountMeta: 'Delhi NCR Central Operations',
    Icon: LayoutDashboard,
  },
];

export const RoleSwitcherSheet: React.FC<RoleSwitcherSheetProps> = ({
  open,
  initialPortal = null,
  onClose,
}) => {
  const { activeRole, setActiveRole, resetDemoData, showToast } = useWorkit();

  const [selectedPortal, setSelectedPortal] = useState<PortalLoginConfig | null>(null);
  const [identifier, setIdentifier] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [secretInput, setSecretInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initialPortal && initialPortal !== 'hub') {
      const found = PORTAL_LOGINS.find((p) => p.role === initialPortal) || null;
      setSelectedPortal(found);
      setIdentifier(found?.demoIdentifier || '');
      setOtpSent(false);
      setSecretInput('');
      setErrorMsg('');
    } else {
      setSelectedPortal(null);
      setIdentifier('');
      setOtpSent(false);
      setSecretInput('');
      setErrorMsg('');
    }
  }, [open, initialPortal]);

  if (!open) return null;

  const openPortalForm = (portal: PortalLoginConfig) => {
    setSelectedPortal(portal);
    setIdentifier(portal.demoIdentifier);
    setOtpSent(false);
    setSecretInput('');
    setErrorMsg('');
  };

  const completeSignIn = (portal: PortalLoginConfig) => {
    setActiveRole(portal.role);
    showToast(`Signed in to ${portal.title} (${portal.accountName})`, 'success');
    onClose();
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = identifier.replace(/\D/g, '');
    if (digits.length < 10) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    setErrorMsg('');
    setOtpSent(true);
    setSecretInput('');
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPortal) return;

    if (selectedPortal.authMode === 'phone_otp') {
      if (!otpSent) {
        handleSendOtp(e);
        return;
      }
      if (!/^\d{4}$/.test(secretInput.trim())) {
        setErrorMsg('Enter the 4-digit verification OTP to continue.');
        return;
      }
      completeSignIn(selectedPortal);
      return;
    }

    const emailTrimmed = identifier.trim();
    if (!emailTrimmed.includes('@') || !emailTrimmed.includes('.')) {
      setErrorMsg('Please enter a valid WORKIT partner or staff email address.');
      return;
    }
    if (secretInput.trim().length < 4) {
      setErrorMsg('Please enter your portal passcode (at least 4 characters).');
      return;
    }
    completeSignIn(selectedPortal);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="WORKIT Account and Portal Login"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-[#E8ECE8] shadow-xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden w-10 h-1 bg-[#D5DDD7] rounded-full mx-auto mt-2.5" />

        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E8ECE8]">
          <div className="flex items-center gap-2.5 min-w-0">
            {selectedPortal && (
              <button
                type="button"
                onClick={() => {
                  setSelectedPortal(null);
                  setErrorMsg('');
                }}
                aria-label="Back to portal list"
                className="min-h-[40px] min-w-[40px] -ml-2 flex items-center justify-center rounded-xl text-[#17251E] hover:bg-[#F3F6F3] transition-colors shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#17251E] truncate">
                {selectedPortal ? selectedPortal.title : 'Sign in to WORKIT'}
              </h2>
              <p className="text-xs text-[#69756E] mt-0.5 truncate">
                {selectedPortal
                  ? selectedPortal.subtitle
                  : 'Choose your customer, partner, or staff portal'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close login modal"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#69756E] hover:bg-[#F3F6F3] hover:text-[#17251E] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-4 sm:p-5">
          {!selectedPortal ? (
            <div className="space-y-4">
              {/* If currently in another portal, offer 1-tap return to Customer App */}
              {activeRole !== 'customer' && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveRole('customer');
                    showToast('Returned to WORKIT Customer App', 'info');
                    onClose();
                  }}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#E8F3E9] hover:bg-[#dcecdf] border border-[#064C32]/25 text-[#064C32] text-xs font-bold flex items-center justify-between transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <Smartphone className="w-4 h-4" />
                    Back to WORKIT Customer App
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}

              {/* Consumer Account */}
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#69756E]">
                  Customer Account
                </p>
                {PORTAL_LOGINS.filter((p) => p.role === 'customer').map((portal) => {
                  const isActive = activeRole === portal.role;
                  const Icon = portal.Icon;
                  return (
                    <button
                      key={portal.role}
                      type="button"
                      onClick={() => (isActive ? onClose() : openPortalForm(portal))}
                      className={`w-full text-left flex items-center gap-3.5 p-3.5 rounded-xl border transition-colors min-h-[64px] ${
                        isActive
                          ? 'bg-[#E8F3E9] border-[#064C32]'
                          : 'bg-white border-[#E8ECE8] hover:border-[#064C32]/40 hover:bg-[#FAFBF9]'
                      }`}
                    >
                      <span
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isActive ? 'bg-[#064C32] text-white' : 'bg-[#F3F6F4] text-[#064C32]'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-[#17251E] truncate">
                            {portal.title}
                          </span>
                          {isActive ? (
                            <span className="text-[11px] font-bold text-[#064C32] inline-flex items-center gap-1 shrink-0">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Signed in
                            </span>
                          ) : (
                            <ChevronRight className="w-4 h-4 text-[#69756E] shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-[#69756E] truncate">
                          {portal.accountName} · {portal.accountMeta}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Partner, Pro & Staff Logins */}
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#69756E]">
                  Partner, Pro & Staff Portals
                </p>
                <div className="space-y-2">
                  {PORTAL_LOGINS.filter((p) => p.role !== 'customer').map((portal) => {
                    const isActive = activeRole === portal.role;
                    const Icon = portal.Icon;
                    return (
                      <button
                        key={portal.role}
                        type="button"
                        onClick={() => openPortalForm(portal)}
                        className={`w-full text-left flex items-center gap-3.5 p-3 rounded-xl border transition-colors min-h-[62px] ${
                          isActive
                            ? 'bg-[#E8F3E9] border-[#064C32]'
                            : 'bg-white border-[#E8ECE8] hover:border-[#064C32]/40 hover:bg-[#FAFBF9]'
                        }`}
                      >
                        <span
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            isActive ? 'bg-[#064C32] text-white' : 'bg-[#FFF9EF] text-[#F47721]'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-[#17251E] truncate">
                              {portal.title}
                            </span>
                            {isActive ? (
                              <span className="text-[11px] font-bold text-[#064C32] shrink-0">
                                Active
                              </span>
                            ) : (
                              <ChevronRight className="w-4 h-4 text-[#69756E] shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-[#69756E] truncate">{portal.subtitle}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            /* Step 2: Dedicated Portal Sign-In Form */
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#F6F8F6] border border-[#E8ECE8] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-[#064C32] text-white flex items-center justify-center shrink-0">
                    <selectedPortal.Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#064C32]">{selectedPortal.badge}</p>
                    <p className="text-sm font-extrabold text-[#17251E] truncate">
                      {selectedPortal.accountName}
                    </p>
                    <p className="text-[11px] text-[#69756E] truncate">
                      {selectedPortal.accountMeta}
                    </p>
                  </div>
                </div>
                <WorkitLogo size="sm" />
              </div>

              <form onSubmit={handleManualSubmit} className="space-y-3.5" noValidate>
                <div>
                  <label
                    htmlFor="portal-identifier"
                    className="block text-xs font-semibold text-[#17251E] mb-1.5"
                  >
                    {selectedPortal.identifierLabel}
                  </label>
                  <div className="relative">
                    {selectedPortal.authMode === 'phone_otp' ? (
                      <Phone className="w-4 h-4 text-[#69756E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    ) : (
                      <Lock className="w-4 h-4 text-[#69756E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    )}
                    <input
                      id="portal-identifier"
                      type={selectedPortal.authMode === 'phone_otp' ? 'tel' : 'email'}
                      value={identifier}
                      onChange={(e) => {
                        setIdentifier(e.target.value);
                        setErrorMsg('');
                      }}
                      placeholder={selectedPortal.demoIdentifier}
                      className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-[#DCE3DD] text-sm text-[#17251E] outline-none focus:border-[#064C32]"
                    />
                  </div>
                </div>

                {selectedPortal.authMode === 'phone_otp' && otpSent && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="portal-otp"
                        className="text-xs font-semibold text-[#17251E]"
                      >
                        4-Digit Verification OTP
                      </label>
                      <span className="text-[11px] font-medium text-[#087A48]">
                        Simulated OTP: {selectedPortal.demoSecret}
                      </span>
                    </div>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-[#69756E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="portal-otp"
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        value={secretInput}
                        onChange={(e) => {
                          setSecretInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                          setErrorMsg('');
                        }}
                        placeholder={`Enter ${selectedPortal.demoSecret}`}
                        className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-[#DCE3DD] text-sm font-mono tracking-widest text-[#17251E] outline-none focus:border-[#064C32]"
                      />
                    </div>
                  </div>
                )}

                {selectedPortal.authMode === 'email_passcode' && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="portal-passcode"
                        className="text-xs font-semibold text-[#17251E]"
                      >
                        Portal Passcode
                      </label>
                      <span className="text-[11px] font-medium text-[#087A48]">
                        Demo: {selectedPortal.demoSecret}
                      </span>
                    </div>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-[#69756E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="portal-passcode"
                        type="password"
                        value={secretInput}
                        onChange={(e) => {
                          setSecretInput(e.target.value);
                          setErrorMsg('');
                        }}
                        placeholder="Enter portal passcode"
                        className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-[#DCE3DD] text-sm text-[#17251E] outline-none focus:border-[#064C32]"
                      />
                    </div>
                  </div>
                )}

                {errorMsg && (
                  <p role="alert" className="text-xs font-semibold text-[#C2410C]">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[46px] rounded-xl bg-[#064C32] hover:bg-[#087A48] text-white text-sm font-bold transition-colors"
                >
                  {selectedPortal.authMode === 'phone_otp' && !otpSent
                    ? 'Send Verification OTP'
                    : `Sign in to ${selectedPortal.title}`}
                </button>
              </form>

              <div className="relative flex items-center py-1">
                <div className="flex-1 border-t border-[#E8ECE8]" />
                <span className="px-3 text-[11px] font-medium text-[#69756E]">or quick access</span>
                <div className="flex-1 border-t border-[#E8ECE8]" />
              </div>

              <button
                type="button"
                onClick={() => completeSignIn(selectedPortal)}
                className="w-full min-h-[44px] px-4 rounded-xl bg-[#FFF9EF] hover:bg-[#fef2de] border border-[#F47721]/40 text-[#B45309] text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <ShieldCheck className="w-4 h-4 text-[#F47721]" />
                One-Tap Demo Login ({selectedPortal.accountName})
              </button>
            </div>
          )}
        </div>

        {/* Discreet Utility Footer */}
        <div className="px-4 py-3 border-t border-[#E8ECE8] bg-[#FAFBF9] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveRole('hub');
              onClose();
            }}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#69756E] hover:text-[#064C32] min-h-[36px] px-2 rounded-lg transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#F47721]" />
            Ecosystem Showcase Hub
          </button>

          <button
            type="button"
            onClick={() => {
              resetDemoData();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#69756E] hover:text-[#064C32] min-h-[36px] px-2 rounded-lg transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Data
          </button>
        </div>
      </div>
    </div>
  );
};
