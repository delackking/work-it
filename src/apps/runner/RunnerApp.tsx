import React, { useMemo, useState } from 'react';
import {
  Bike,
  Camera,
  CheckCircle2,
  ClipboardList,
  IndianRupee,
  Layers,
  MapPin,
  Navigation,
  Power,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { WorkitLogo } from '../../components/common/WorkitLogo';
import { DelhiTrackingMap } from '../../components/maps/DelhiTrackingMap';
import { useWorkit } from '../../context/WorkitContext';
import type { RunnerTask, RunnerTaskStep } from '../../types/workit';
import { formatINR } from '../../utils/pricing';

type RunnerTab = 'dashboard' | 'tasks' | 'active' | 'earnings';

interface RunnerAppProps {
  onOpenRoleSwitcher: () => void;
}

const RUNNER_WEEKLY_DATA = [
  { day: 'Mon', income: 540 },
  { day: 'Tue', income: 610 },
  { day: 'Wed', income: 590 },
  { day: 'Thu', income: 640 },
  { day: 'Fri', income: 710 },
  { day: 'Sat', income: 820 },
  { day: 'Sun', income: 685 },
];

const WORKFLOW_STEPS: {
  step: RunnerTaskStep;
  num: number;
  label: string;
  actionLabel: string;
  nextStep: RunnerTaskStep;
  needsProof?: 'pickup' | 'delivery';
}[] = [
  {
    step: 'accepted',
    num: 1,
    label: 'Task Accepted',
    actionLabel: 'Start Navigation to Pickup',
    nextStep: 'navigating_pickup',
  },
  {
    step: 'navigating_pickup',
    num: 2,
    label: 'Navigating to Pickup',
    actionLabel: 'Reached Pickup Location',
    nextStep: 'arrived_pickup',
  },
  {
    step: 'arrived_pickup',
    num: 3,
    label: 'Reached Pickup Location',
    actionLabel: 'Confirm Item Pickup',
    nextStep: 'pickup_confirmed',
  },
  {
    step: 'pickup_confirmed',
    num: 4,
    label: 'Pickup Confirmed',
    actionLabel: 'Upload Pickup Proof (Simulated Photo)',
    nextStep: 'pickup_proof_uploaded',
    needsProof: 'pickup',
  },
  {
    step: 'pickup_proof_uploaded',
    num: 5,
    label: 'Pickup Proof Uploaded',
    actionLabel: 'Navigate to Drop Destination',
    nextStep: 'navigating_drop',
  },
  {
    step: 'navigating_drop',
    num: 6,
    label: 'Navigating to Destination',
    actionLabel: 'Confirm Handover / Delivery',
    nextStep: 'delivery_confirmed',
  },
  {
    step: 'delivery_confirmed',
    num: 7,
    label: 'Delivery Confirmed',
    actionLabel: 'Upload Delivery Proof (Simulated Photo)',
    nextStep: 'delivery_proof_uploaded',
    needsProof: 'delivery',
  },
  {
    step: 'delivery_proof_uploaded',
    num: 8,
    label: 'Delivery Proof Uploaded',
    actionLabel: 'Complete Task & Credit Payout',
    nextStep: 'completed',
  },
];

export const RunnerApp: React.FC<RunnerAppProps> = ({ onOpenRoleSwitcher }) => {
  const {
    activeRunner,
    runnerTasks,
    toggleRunnerAvailability,
    acceptRunnerTask,
    declineRunnerTask,
    advanceRunnerTaskStep,
    setActiveRole,
    showToast,
  } = useWorkit();

  const [activeTab, setActiveTab] = useState<RunnerTab>('dashboard');
  const [proofCaption, setProofCaption] = useState('');

  const availableTasks = useMemo(
    () => runnerTasks.filter((t) => t.step === 'available'),
    [runnerTasks]
  );

  const activeTasks = useMemo(
    () => runnerTasks.filter((t) => t.step !== 'available' && t.step !== 'completed'),
    [runnerTasks]
  );

  const completedTasks = useMemo(
    () => runnerTasks.filter((t) => t.step === 'completed'),
    [runnerTasks]
  );

  const navItems: {
    id: RunnerTab;
    label: string;
    Icon: React.FC<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'dashboard', label: 'Home', Icon: Bike },
    { id: 'tasks', label: 'Available', Icon: ClipboardList, badge: availableTasks.length },
    { id: 'active', label: 'Execution', Icon: Navigation, badge: activeTasks.length },
    { id: 'earnings', label: 'Earnings', Icon: IndianRupee },
  ];

  const renderExecutionCard = (task: RunnerTask) => {
    const currentDef =
      WORKFLOW_STEPS.find((w) => w.step === task.step) ?? WORKFLOW_STEPS[0];
    const progressRatio = currentDef.num / 9;

    return (
      <article
        key={task.id}
        className="rounded-2xl bg-white border border-[#087A48]/35 p-4 sm:p-5 space-y-4"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-mono font-bold text-[#F47721]">
              {task.bookingRef} · Step {currentDef.num} of 9
            </p>
            <h2 className="text-base font-bold text-[#17251E] mt-0.5">{task.categoryLabel}</h2>
            <p className="text-xs text-[#69756E] mt-0.5">
              Customer: {task.customerName} · {task.distanceKm} km
            </p>
          </div>
          <div className="text-right shrink-0 tabular-nums">
            <p className="text-xs text-[#69756E]">Payout</p>
            <p className="text-base font-extrabold text-[#064C32]">
              {formatINR(task.estimatedPayout)}
            </p>
          </div>
        </div>

        <DelhiTrackingMap
          compact
          area="Rohini – Pitampura Corridor"
          originLabel={task.pickupLocation}
          destinationLabel={task.dropLocation}
          actorName={`${activeRunner.name} · ${activeRunner.vehicle}`}
          progressRatio={progressRatio}
          etaMinutes={Math.max(2, Math.round((1 - progressRatio) * 18))}
          distanceKm={task.distanceKm}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-xl bg-[#F6F8F6] p-3">
            <p className="text-[11px] font-bold text-[#064C32]">Pickup Point</p>
            <p className="text-[#17251E] mt-0.5">{task.pickupLocation}</p>
          </div>
          <div className="rounded-xl bg-[#FFF9EF] p-3">
            <p className="text-[11px] font-bold text-[#F47721]">Drop Destination</p>
            <p className="text-[#17251E] mt-0.5">{task.dropLocation}</p>
          </div>
        </div>

        {/* 9-Step Progress Strip */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#064C32]">{currentDef.label}</span>
            <span className="text-[#69756E] tabular-nums">{Math.round(progressRatio * 100)}%</span>
          </div>
          <div className="h-2 rounded-full bg-[#EAF0EB] overflow-hidden">
            <div
              className="h-full bg-[#087A48] rounded-full transition-all"
              style={{ width: `${Math.round(progressRatio * 100)}%` }}
            />
          </div>
        </div>

        {/* Simulated Proof Capture Input on proof steps */}
        {currentDef.needsProof && (
          <div className="rounded-xl bg-[#FFF9EF] border border-[#F47721]/30 p-3 space-y-2">
            <p className="text-xs font-bold text-[#17251E] inline-flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-[#F47721]" />
              {currentDef.needsProof === 'pickup'
                ? 'Pickup Proof Photo Simulation'
                : 'Delivery Handover Proof Simulation'}
            </p>
            <input
              type="text"
              value={proofCaption}
              onChange={(e) => setProofCaption(e.target.value)}
              placeholder={
                currentDef.needsProof === 'pickup'
                  ? 'e.g., 2 sealed WORKIT laundry bags tagged #845109'
                  : 'e.g., Delivered to studio desk / customer OTP verified'
              }
              className="w-full min-h-[40px] px-3 rounded-xl bg-white border border-[#DCE3DD] text-xs outline-none"
            />
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            advanceRunnerTaskStep(task.id, currentDef.nextStep, proofCaption.trim() || undefined);
            setProofCaption('');
          }}
          className="w-full min-h-[48px] px-4 rounded-xl bg-[#F47721] hover:bg-[#E06614] text-white text-sm font-bold transition-colors"
        >
          {currentDef.actionLabel}
        </button>
      </article>
    );
  };

  return (
    <div className="min-h-screen bg-[#F6F8F6] flex flex-col">
      {/* Compact Sticky Header */}
      <header className="sticky top-0 z-30 bg-[#064C32] text-white">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 h-14 flex items-center justify-between gap-3">
          <WorkitLogo size="sm" inverted suffix="RUNNER" />

          <nav className="hidden md:flex items-center gap-1" aria-label="Runner navigation">
            {navItems.map(({ id, label, badge }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  activeTab === id
                    ? 'bg-white text-[#064C32]'
                    : 'text-[#E8F3E9] hover:bg-white/10'
                }`}
              >
                <span>{label}</span>
                {badge !== undefined && badge > 0 && (
                  <span className="px-1.5 py-0.5 rounded-md bg-[#F47721] text-white text-[10px] tabular-nums">
                    {badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={onOpenRoleSwitcher}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#F47721] hover:bg-[#E06614] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Layers className="w-3.5 h-3.5" />
            Switch Login
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-3.5 sm:px-6 pt-4 pb-20 md:pb-10 space-y-5">
        {/* DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <>
            <section className="rounded-2xl bg-white border border-[#E8ECE8] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#064C32] text-white font-extrabold text-base flex items-center justify-center shrink-0">
                  {activeRunner.avatarInitials}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h1 className="text-base sm:text-lg font-extrabold text-[#17251E]">
                      {activeRunner.name}
                    </h1>
                    <ShieldCheck className="w-4 h-4 text-[#087A48]" />
                  </div>
                  <p className="text-xs text-[#69756E]">
                    {activeRunner.area} · {activeRunner.vehicle} ({activeRunner.vehicleNumber})
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  toggleRunnerAvailability();
                  showToast(
                    activeRunner.isOnline ? 'Runner offline' : 'Runner online for Delhi NCR pickups',
                    'info'
                  );
                }}
                className={`min-h-[46px] px-4 py-2.5 rounded-xl font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors ${
                  activeRunner.isOnline
                    ? 'bg-[#E8F3E9] text-[#064C32] border border-[#087A48]/30'
                    : 'bg-[#F3F4F3] text-[#69756E] border border-[#DCE3DD]'
                }`}
              >
                <Power className="w-4 h-4" />
                {activeRunner.isOnline ? 'Online · Receiving Tasks' : 'Offline · Go Online'}
              </button>
            </section>

            {/* KPI Grid */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                <p className="text-xs text-[#69756E]">Today's Earnings</p>
                <p className="text-xl sm:text-2xl font-extrabold text-[#064C32] tabular-nums mt-1">
                  {formatINR(activeRunner.todayEarnings)}
                </p>
                <p className="text-[11px] text-[#087A48] mt-1">
                  +{formatINR(activeRunner.incentivesEarned)} weekly bonus
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                <p className="text-xs text-[#69756E]">Tasks Completed</p>
                <p className="text-xl sm:text-2xl font-extrabold text-[#17251E] tabular-nums mt-1">
                  {activeRunner.tasksCompleted}
                </p>
                <p className="text-[11px] text-[#69756E] mt-1">Rating {activeRunner.rating}★</p>
              </div>
              <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                <p className="text-xs text-[#69756E]">Distance Covered Today</p>
                <p className="text-xl sm:text-2xl font-extrabold text-[#17251E] tabular-nums mt-1">
                  {activeRunner.distanceTodayKm} km
                </p>
                <p className="text-[11px] text-[#69756E] mt-1">EV Zero-Emission Fleet</p>
              </div>
              <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                <p className="text-xs text-[#69756E]">Active / Available</p>
                <p className="text-xl sm:text-2xl font-extrabold text-[#F47721] tabular-nums mt-1">
                  {activeTasks.length} / {availableTasks.length}
                </p>
                <p className="text-[11px] text-[#69756E] mt-1">Pickup & return drops</p>
              </div>
            </section>

            {/* Active Execution Preview */}
            {activeTasks.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-base font-bold text-[#17251E]">Active Task In Execution</h2>
                {renderExecutionCard(activeTasks[0])}
              </section>
            )}

            {/* Available Queue Preview */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#17251E]">
                  Available Pickup & Drop Requests ({availableTasks.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('tasks')}
                  className="text-xs font-bold text-[#087A48]"
                >
                  See all
                </button>
              </div>

              {availableTasks.length === 0 ? (
                <div className="rounded-2xl bg-white border border-[#E8ECE8] p-6 text-center space-y-2">
                  <p className="text-xs text-[#69756E]">
                    No available tasks right now. If you dropped off a Laundry order at FreshFold Studio, switch to Partner Portal to mark it Ready for Return!
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveRole('partner')}
                    className="min-h-[40px] px-4 rounded-xl bg-[#064C32] text-white text-xs font-bold"
                  >
                    Open Partner Portal →
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {availableTasks.map((task) => (
                    <article
                      key={task.id}
                      className="rounded-2xl bg-white border border-[#E8ECE8] p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold text-[#087A48]">
                            {task.type === 'return' ? 'Return Delivery' : task.type === 'pickup' ? 'Pickup Task' : 'Local Errand'} · {task.bookingRef}
                          </p>
                          <h3 className="text-sm font-bold text-[#17251E] mt-0.5">
                            {task.categoryLabel}
                          </h3>
                          <p className="text-xs text-[#69756E]">
                            {task.timeRequirement} · {task.distanceKm} km
                          </p>
                        </div>
                        <span className="text-base font-extrabold text-[#064C32] tabular-nums shrink-0">
                          {formatINR(task.estimatedPayout)}
                        </span>
                      </div>
                      <div className="text-xs space-y-1 bg-[#F6F8F6] rounded-xl p-3">
                        <p className="flex items-start gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#087A48] shrink-0 mt-0.5" />
                          <span>
                            <strong>Pickup:</strong> {task.pickupLocation}
                          </span>
                        </p>
                        <p className="flex items-start gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#F47721] shrink-0 mt-0.5" />
                          <span>
                            <strong>Drop:</strong> {task.dropLocation}
                          </span>
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => declineRunnerTask(task.id)}
                          className="min-h-[44px] rounded-xl border border-[#DCE3DD] text-[#69756E] text-xs font-bold"
                        >
                          Decline
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            acceptRunnerTask(task.id);
                            setActiveTab('active');
                          }}
                          className="min-h-[44px] rounded-xl bg-[#064C32] hover:bg-[#087A48] text-white text-xs font-bold"
                        >
                          Accept Task
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {/* AVAILABLE TASKS TAB */}
        {activeTab === 'tasks' && (
          <section className="space-y-4">
            <h1 className="text-lg font-extrabold text-[#17251E]">
              Available Pickup & Drop Tasks ({availableTasks.length})
            </h1>
            {availableTasks.length === 0 ? (
              <div className="rounded-2xl bg-white border border-[#E8ECE8] p-8 text-center text-xs text-[#69756E]">
                Queue is clear! Place a Laundry or Daily Errand order in Customer App to spawn a live task.
              </div>
            ) : (
              <div className="space-y-3">
                {availableTasks.map((task) => (
                  <article
                    key={task.id}
                    className="rounded-2xl bg-white border border-[#E8ECE8] p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-mono font-bold text-[#F47721]">{task.bookingRef}</p>
                        <h2 className="text-sm font-bold text-[#17251E]">{task.categoryLabel}</h2>
                        <p className="text-xs text-[#69756E]">
                          {task.customerName} · {task.distanceKm} km · {task.timeRequirement}
                        </p>
                      </div>
                      <span className="text-base font-extrabold text-[#064C32] tabular-nums">
                        {formatINR(task.estimatedPayout)}
                      </span>
                    </div>
                    <p className="text-xs text-[#69756E]">
                      From: <strong className="text-[#17251E]">{task.pickupLocation}</strong> → To:{' '}
                      <strong className="text-[#17251E]">{task.dropLocation}</strong>
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          acceptRunnerTask(task.id);
                          setActiveTab('active');
                        }}
                        className="flex-1 min-h-[44px] rounded-xl bg-[#064C32] text-white text-xs font-bold"
                      >
                        Accept Task
                      </button>
                      <button
                        type="button"
                        onClick={() => declineRunnerTask(task.id)}
                        className="min-h-[44px] px-4 rounded-xl border border-[#DCE3DD] text-[#69756E] text-xs font-bold"
                      >
                        Decline
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* EXECUTION TAB */}
        {activeTab === 'active' && (
          <section className="space-y-4">
            <h1 className="text-lg font-extrabold text-[#17251E]">
              Task Execution Workflow ({activeTasks.length})
            </h1>
            {activeTasks.length === 0 ? (
              <div className="rounded-2xl bg-white border border-[#E8ECE8] p-8 text-center space-y-3">
                <p className="text-sm font-bold text-[#17251E]">No active task in progress</p>
                <p className="text-xs text-[#69756E]">
                  Accept a pickup or return task from Available Tasks to launch the 9-step handover workflow.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('tasks')}
                  className="min-h-[44px] px-4 rounded-xl bg-[#064C32] text-white text-xs font-bold"
                >
                  View Available Tasks
                </button>
              </div>
            ) : (
              <div className="space-y-4">{activeTasks.map(renderExecutionCard)}</div>
            )}
          </section>
        )}

        {/* EARNINGS TAB */}
        {activeTab === 'earnings' && (
          <section className="space-y-5">
            <h1 className="text-lg font-extrabold text-[#17251E]">Runner Earnings & Incentives</h1>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                <p className="text-xs text-[#69756E]">Daily Income</p>
                <p className="text-xl font-extrabold text-[#064C32] tabular-nums mt-1">
                  {formatINR(activeRunner.todayEarnings)}
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                <p className="text-xs text-[#69756E]">Weekly Income</p>
                <p className="text-xl font-extrabold text-[#17251E] tabular-nums mt-1">
                  {formatINR(activeRunner.weeklyEarnings)}
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                <p className="text-xs text-[#69756E]">Streak Incentives</p>
                <p className="text-xl font-extrabold text-[#F47721] tabular-nums mt-1">
                  {formatINR(activeRunner.incentivesEarned)}
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-[#E8ECE8] p-4">
                <p className="text-xs text-[#69756E]">Distance Today</p>
                <p className="text-xl font-extrabold text-[#17251E] tabular-nums mt-1">
                  {activeRunner.distanceTodayKm} km
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#17251E] inline-flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-[#087A48]" />
                7-Day Runner Income (₹)
              </h2>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={RUNNER_WEEKLY_DATA}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8ECE8" vertical={false} />
                    <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#69756E' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#69756E' }} />
                    <Tooltip
                      formatter={(val) => [formatINR(Number(val ?? 0)), 'Earnings']}
                      contentStyle={{ borderRadius: 12, border: '1px solid #E8ECE8', fontSize: 12 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="income"
                      stroke="#087A48"
                      fill="#E8F3E9"
                      strokeWidth={2.5}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#E8ECE8] p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#17251E]">
                Completed Task History ({completedTasks.length})
              </h2>
              {completedTasks.length === 0 ? (
                <p className="text-xs text-[#69756E]">
                  Complete a pickup or return task in Execution to log it here in real time.
                </p>
              ) : (
                <div className="divide-y divide-[#F0F3F0]">
                  {completedTasks.map((t) => (
                    <div key={t.id} className="py-3 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-[#17251E]">
                          {t.categoryLabel} ({t.bookingRef})
                        </p>
                        <p className="text-[#69756E]">
                          {t.distanceKm} km · {t.deliveryProofNote ?? 'Proof verified'}
                        </p>
                      </div>
                      <span className="font-extrabold text-[#064C32] tabular-nums inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#087A48]" />
                        {formatINR(t.estimatedPayout)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Mobile runner navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E8ECE8] pb-safe"
      >
        <div className="grid grid-cols-4 h-[58px]">
          {navItems.map(({ id, label, Icon, badge }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[48px] ${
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
    </div>
  );
};
