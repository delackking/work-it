import React from 'react';
import {
  Bike,
  Building2,
  Home,
  LayoutDashboard,
  RotateCcw,
  Smartphone,
  Wrench,
  X,
} from 'lucide-react';
import { useWorkit } from '../../context/WorkitContext';
import type { AppRole } from '../../types/workit';

interface RoleSwitcherSheetProps {
  open: boolean;
  onClose: () => void;
}

const ROLE_ITEMS: {
  role: AppRole;
  title: string;
  subtitle: string;
  account: string;
  Icon: React.FC<{ className?: string }>;
}[] = [
  {
    role: 'hub',
    title: 'Ecosystem Demo Hub',
    subtitle: 'Role selector & guided cross-role scenarios',
    account: 'Investor Overview',
    Icon: Home,
  },
  {
    role: 'customer',
    title: 'WORKIT Customer App',
    subtitle: 'Discovery, multi-service basket, checkout & live tracking',
    account: 'Ansh Raj · Rohini, Delhi',
    Icon: Smartphone,
  },
  {
    role: 'pro',
    title: 'WORKIT Pro App',
    subtitle: 'Incoming jobs, on-site execution & earnings',
    account: 'Rohit Sharma · Electrician (4.9★)',
    Icon: Wrench,
  },
  {
    role: 'runner',
    title: 'WORKIT Runner App',
    subtitle: '9-step pickup, proof upload & return delivery',
    account: 'Rahul Kumar · Rohini Hub',
    Icon: Bike,
  },
  {
    role: 'partner',
    title: 'WORKIT Partner Portal',
    subtitle: 'Local studio & garage bookings, catalog & payouts',
    account: 'Sharma Auto Care / FreshFold',
    Icon: Building2,
  },
  {
    role: 'admin',
    title: 'WORKIT Admin Dashboard',
    subtitle: 'Central dispatch, KYC verification, ledger & analytics',
    account: 'Delhi NCR Command Centre',
    Icon: LayoutDashboard,
  },
];

export const RoleSwitcherSheet: React.FC<RoleSwitcherSheetProps> = ({ open, onClose }) => {
  const { activeRole, setActiveRole, launchScenario, resetDemoData } = useWorkit();

  if (!open) return null;

  const handleSelect = (role: AppRole) => {
    setActiveRole(role);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Switch WORKIT application role"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-[#E8ECE8] shadow-xl max-h-[88vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden w-10 h-1 bg-[#D5DDD7] rounded-full mx-auto mt-2.5" />
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E8ECE8]">
          <div>
            <h2 className="text-base font-bold text-[#17251E]">Switch Perspective</h2>
            <p className="text-xs text-[#69756E] mt-0.5">
              Shared live state persists seamlessly across all 5 apps
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close role switcher"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#69756E] hover:bg-[#F3F6F3] hover:text-[#17251E] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-4 space-y-2">
          {ROLE_ITEMS.map(({ role, title, subtitle, account, Icon }) => {
            const isActive = activeRole === role;
            return (
              <button
                key={role}
                type="button"
                onClick={() => handleSelect(role)}
                className={`w-full text-left flex items-center gap-3.5 p-3 rounded-xl border transition-colors min-h-[60px] ${
                  isActive
                    ? 'bg-[#E8F3E9] border-[#064C32] text-[#064C32]'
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
                    <span className="text-sm font-bold text-[#17251E] truncate">{title}</span>
                    {isActive && (
                      <span className="text-[11px] font-bold text-[#064C32] shrink-0">Active</span>
                    )}
                  </div>
                  <p className="text-xs text-[#69756E] truncate">{subtitle}</p>
                  <p className="text-[11px] font-medium text-[#087A48] mt-0.5 truncate">
                    Demo: {account}
                  </p>
                </div>
              </button>
            );
          })}

          <div className="pt-3 mt-2 border-t border-[#E8ECE8]">
            <p className="text-xs font-semibold text-[#69756E] mb-2">
              Jump to Cross-Role Demo Scenarios
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  launchScenario('A');
                  onClose();
                }}
                className="min-h-[44px] px-2.5 py-2 rounded-xl border border-[#E8ECE8] bg-[#FFF9EF] hover:border-[#F47721] text-left transition-colors"
              >
                <span className="block text-xs font-bold text-[#17251E]">Scenario A</span>
                <span className="block text-[11px] text-[#69756E] truncate">On-Site Electrician</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  launchScenario('B');
                  onClose();
                }}
                className="min-h-[44px] px-2.5 py-2 rounded-xl border border-[#E8ECE8] bg-[#E8F3E9]/60 hover:border-[#064C32] text-left transition-colors"
              >
                <span className="block text-xs font-bold text-[#17251E]">Scenario B</span>
                <span className="block text-[11px] text-[#69756E] truncate">Laundry Pickup</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  launchScenario('C');
                  onClose();
                }}
                className="min-h-[44px] px-2.5 py-2 rounded-xl border border-[#E8ECE8] bg-[#F3F6F4] hover:border-[#064C32] text-left transition-colors"
              >
                <span className="block text-xs font-bold text-[#17251E]">Scenario C</span>
                <span className="block text-[11px] text-[#69756E] truncate">Partner Garage</span>
              </button>
            </div>
          </div>
        </div>

        <div className="px-4 py-3 border-t border-[#E8ECE8] bg-[#FAFBF9] flex items-center justify-between">
          <span className="text-[11px] text-[#69756E]">Delhi NCR Prototype · Simulated Data</span>
          <button
            type="button"
            onClick={() => {
              resetDemoData();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#064C32] hover:text-[#F47721] min-h-[36px] px-2 rounded-lg transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Data
          </button>
        </div>
      </div>
    </div>
  );
};
