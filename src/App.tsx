import React, { useState } from 'react';
import { CheckCircle2, Info } from 'lucide-react';
import { AdminApp } from './apps/admin/AdminApp';
import { CustomerApp } from './apps/customer/CustomerApp';
import { PartnerApp } from './apps/partner/PartnerApp';
import { ProApp } from './apps/professional/ProApp';
import { RunnerApp } from './apps/runner/RunnerApp';
import { RoleSwitcherSheet } from './components/navigation/RoleSwitcherSheet';
import { WorkitProvider, useWorkit } from './context/WorkitContext';
import { DemoHub } from './pages/DemoHub';

import type { AppRole } from './types/workit';

const WorkitShell: React.FC = () => {
  const { activeRole, toast } = useWorkit();
  const [roleSheetOpen, setRoleSheetOpen] = useState(false);
  const [initialLoginPortal, setInitialLoginPortal] = useState<AppRole | null>(null);

  const openLoginSheet = (portal?: AppRole) => {
    setInitialLoginPortal(portal ?? null);
    setRoleSheetOpen(true);
  };

  return (
    <>
      {activeRole === 'hub' && <DemoHub />}
      {activeRole === 'customer' && (
        <CustomerApp onOpenRoleSwitcher={openLoginSheet} />
      )}
      {activeRole === 'pro' && (
        <ProApp onOpenRoleSwitcher={() => openLoginSheet()} />
      )}
      {activeRole === 'runner' && (
        <RunnerApp onOpenRoleSwitcher={() => openLoginSheet()} />
      )}
      {activeRole === 'partner' && (
        <PartnerApp onOpenRoleSwitcher={() => openLoginSheet()} />
      )}
      {activeRole === 'admin' && (
        <AdminApp onOpenRoleSwitcher={() => openLoginSheet()} />
      )}

      <RoleSwitcherSheet
        open={roleSheetOpen}
        initialPortal={initialLoginPortal}
        onClose={() => {
          setRoleSheetOpen(false);
          setInitialLoginPortal(null);
        }}
      />

      {/* Accessible Non-Blocking Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[92vw] sm:max-w-md px-4 py-3 rounded-2xl bg-[#17251E] text-white text-xs font-semibold shadow-lg flex items-center gap-2 border border-white/10"
        >
          {toast.tone === 'info' ? (
            <Info className="w-4 h-4 text-[#F47721] shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
          )}
          <span className="truncate">{toast.message}</span>
        </div>
      )}
    </>
  );
};

export default function App() {
  return (
    <WorkitProvider>
      <WorkitShell />
    </WorkitProvider>
  );
}
