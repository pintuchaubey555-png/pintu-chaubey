import React from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  Bell,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Gift,
  Megaphone,
  Send,
  Settings,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { AppState, RouteId } from '../../types';
import { formatINR } from '../../data/initialData';
import {
  GiftBoxGraphic,
  MiniSpinIcon,
  TaskClipboardGraphic,
  VipBanner,
} from '../Graphics';
import { LiveWithdrawalTicker } from '../LiveWithdrawalTicker';

export function HomeScreen({
  state,
  unreadCount,
  onNavigate,
}: {
  state: AppState;
  unreadCount: number;
  onNavigate: (route: RouteId) => void;
}) {
  const completedTasks = state.tasks.filter((t) => t.completed).length;
  const totalTasks = state.tasks.length;

  return (
    <div className="space-y-3.5 pb-6 lg:p-6">
      {/* Top Profile Header matching Screenshot 4 Home */}
      <div className="relative overflow-hidden rounded-b-[28px] lg:rounded-3xl bg-gradient-to-br from-[#6d1df5] via-[#a976ff] to-[#f4edff] px-4 pt-5 pb-4 shadow-md border-b border-purple-200/60">
        {/* Decorative purple wave ribbons */}
        <div className="pointer-events-none absolute -top-10 -left-10 h-36 w-72 rounded-full bg-[#5208d6]/45 blur-xl" />
        <div className="pointer-events-none absolute top-0 right-0 h-28 w-44 rounded-bl-[80px] bg-white/40 blur-md" />

        <div className="relative flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate('account')}
            className="flex items-center gap-3.5 text-left min-w-0 cursor-pointer group"
          >
            <div className="relative shrink-0">
              <div className="h-[74px] w-[74px] sm:h-20 sm:w-20 rounded-full p-1 bg-gradient-to-tr from-[#6d1cf5] via-white to-[#c084fc] shadow-lg">
                <img
                  src={state.profile.avatar}
                  alt={state.profile.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full rounded-full object-cover bg-purple-100"
                />
              </div>
              <span
                className="absolute bottom-0.5 right-0.5 h-5 w-5 rounded-full bg-[#22c55e] border-[3px] border-white shadow-sm"
                title="Verified Member"
              />
            </div>

            <div className="min-w-0">
              <p className="text-sm font-bold text-white drop-shadow-sm lg:text-[#2a0861]">
                Hello...
              </p>
              <div className="flex items-center gap-1.5">
                <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#1f0647] truncate leading-tight">
                  {state.profile.name}
                </h1>
                {state.profile.verified && (
                  <CheckCircle2 className="h-5 w-5 shrink-0 fill-[#16a34a] text-white" />
                )}
              </div>
              <p className="text-sm font-bold italic text-[#5c0de6] mt-0.5">
                Welcome Back !
              </p>
            </div>
          </button>

          {/* Right Bell & Settings Icons */}
          <div className="flex flex-col items-end gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              aria-label="Notifications"
              className="relative flex h-11 w-11 items-center justify-center rounded-full bg-[#5b0ee3]/10 text-[#4c0bce] hover:bg-[#5b0ee3]/20 transition cursor-pointer"
            >
              <Bell className="h-7 w-7 fill-[#5b0ee3] text-[#5b0ee3]" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#ef4444] px-1 text-[11px] font-extrabold text-white border-2 border-white shadow">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              aria-label="Settings"
              className="flex h-10 w-10 items-center justify-center rounded-full purple-card-glossy text-white shadow-md hover:brightness-110 active:scale-95 transition cursor-pointer"
            >
              <Settings className="h-5 w-5 stroke-[2.3]" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="px-3 lg:px-0 space-y-3.5">
        {state.adminConfig.maintenanceMode && (
          <div className="flex items-start gap-2.5 rounded-2xl bg-amber-50 border border-amber-300 px-3.5 py-2.5 text-xs font-bold text-amber-900 shadow-sm">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              Maintenance Mode is ON: Some actions may be temporarily paused by admin.
            </span>
          </div>
        )}
        {state.adminConfig.noticeBanner.trim() && (
          <div className="flex items-start gap-2.5 rounded-2xl bg-purple-100 border border-purple-300 px-3.5 py-2.5 text-xs font-bold text-[#2a0861] shadow-sm">
            <Megaphone className="h-4 w-4 text-[#5b0ee3] shrink-0 mt-0.5" />
            <span>{state.adminConfig.noticeBanner}</span>
          </div>
        )}
        {/* Top Balance Cards */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onNavigate('recharge')}
            className="purple-card-glossy flex items-center gap-3 rounded-2xl p-3.5 sm:p-4 text-left text-white transition active:scale-[0.985] cursor-pointer"
          >
            <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15">
              <Wallet className="h-7 w-7 text-white fill-white/90" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-semibold text-purple-100 leading-tight truncate">
                Recharge Balance
              </p>
              <p className="font-display text-lg sm:text-2xl font-extrabold tabular-nums tracking-tight leading-tight mt-0.5">
                {formatINR(state.rechargeBalance)}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('active-plans')}
            className="purple-card-glossy flex items-center gap-3 rounded-2xl p-3.5 sm:p-4 text-left text-white transition active:scale-[0.985] cursor-pointer"
          >
            <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15">
              <TrendingUp className="h-7 w-7 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-semibold text-purple-100 leading-tight truncate">
                Product Income
              </p>
              <p className="font-display text-lg sm:text-2xl font-extrabold tabular-nums tracking-tight leading-tight mt-0.5">
                {formatINR(state.productIncome)}
              </p>
            </div>
          </button>
        </div>

        {/* Desktop 2-column layout below balances */}
        <div className="space-y-3.5 lg:grid lg:grid-cols-12 lg:gap-5 lg:space-y-0">
          <div className="space-y-3.5 lg:col-span-7">
            {/* VIP Banner */}
            <VipBanner
              vipLevel={state.profile.vipLevel}
              onUpgrade={() => onNavigate('vip')}
            />

            {/* 3x2 Quick Action Grid */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              {/* Recharge */}
              <button
                type="button"
                onClick={() => onNavigate('recharge')}
                className="soft-white-card flex flex-col items-center justify-center rounded-2xl py-3.5 px-2 transition hover:border-purple-400 active:scale-[0.97] cursor-pointer"
              >
                <div className="mb-1.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563eb] to-[#4f46e5] text-white shadow-md">
                  <Wallet className="h-6 w-6" />
                </div>
                <span className="text-xs sm:text-sm font-extrabold text-[#1f0a42] leading-tight">
                  Recharge
                </span>
              </button>

              {/* Team */}
              <button
                type="button"
                onClick={() => onNavigate('team')}
                className="soft-white-card flex flex-col items-center justify-center rounded-2xl py-3.5 px-2 transition hover:border-purple-400 active:scale-[0.97] cursor-pointer"
              >
                <div className="mb-1.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7c3aed] to-[#5b21b6] text-white shadow-md">
                  <Users className="h-6 w-6" />
                </div>
                <span className="text-xs sm:text-sm font-extrabold text-[#1f0a42] leading-tight">
                  Team
                </span>
              </button>

              {/* Withdrawal */}
              <button
                type="button"
                onClick={() => onNavigate('withdrawal')}
                className="soft-white-card flex flex-col items-center justify-center rounded-2xl py-3.5 px-2 transition hover:border-purple-400 active:scale-[0.97] cursor-pointer"
              >
                <div className="mb-1.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6d1cf5] to-[#4305a8] text-white shadow-md">
                  <ArrowRightLeft className="h-6 w-6" />
                </div>
                <span className="text-xs sm:text-sm font-extrabold text-[#1f0a42] leading-tight">
                  Withdrawal
                </span>
              </button>

              {/* Earning Plan */}
              <button
                type="button"
                onClick={() => onNavigate('plans')}
                className="soft-white-card flex flex-col items-center justify-center rounded-2xl py-3.5 px-2 transition hover:border-purple-400 active:scale-[0.97] cursor-pointer"
              >
                <div className="mb-1.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5b21b6] to-[#312e81] text-white shadow-md">
                  <TrendingUp className="h-6 w-6" />
                </div>
                <span className="text-xs sm:text-sm font-extrabold text-[#1f0a42] text-center leading-tight">
                  Earning Plan
                </span>
              </button>

              {/* Featured Spin & Win Card with Win Big ribbon */}
              <button
                type="button"
                onClick={() => onNavigate('spin')}
                className="relative flex flex-col items-center justify-center rounded-2xl py-2.5 px-2 bg-gradient-to-b from-[#ff3b9a] via-[#a21caf] to-[#4c1d95] border-2 border-[#facc15] shadow-[0_8px_20px_-4px_rgba(162,28,175,0.55)] transition active:scale-[0.97] cursor-pointer overflow-visible"
              >
                <span className="absolute -top-2.5 rounded-full bg-gradient-to-r from-[#dc2626] to-[#ef4444] px-2.5 py-0.5 text-[10px] font-black text-white shadow-md border border-yellow-300 whitespace-nowrap">
                  Win Big
                </span>
                <div className="mt-1">
                  <MiniSpinIcon />
                </div>
                <span className="text-[11px] font-extrabold text-yellow-200 leading-none mt-1">
                  Spin &amp; Win
                </span>
              </button>

              {/* Telegram */}
              <button
                type="button"
                onClick={() => onNavigate('telegram')}
                className="soft-white-card flex flex-col items-center justify-center rounded-2xl py-3.5 px-2 transition hover:border-purple-400 active:scale-[0.97] cursor-pointer"
              >
                <div className="mb-1.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6366f1] to-[#7c3aed] text-white shadow-md">
                  <Send className="h-6 w-6 -ml-0.5" />
                </div>
                <span className="text-xs sm:text-sm font-extrabold text-[#1f0a42] leading-tight">
                  Telegram
                </span>
              </button>
            </div>

            {/* Real-time rotating withdrawal feed */}
            <LiveWithdrawalTicker variant="compact" />
          </div>

          <div className="space-y-3.5 lg:col-span-5">
            {/* Invite Friends Banner */}
            <div
              onClick={() => onNavigate('invite')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onNavigate('invite');
              }}
              className="invite-banner-bg relative flex items-center justify-between gap-2 overflow-hidden rounded-2xl px-4 py-3.5 cursor-pointer border border-purple-300/30 transition active:scale-[0.99]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <GiftBoxGraphic className="h-[68px] w-[74px] shrink-0 drop-shadow-lg" />
                <div className="min-w-0">
                  <p className="font-display text-lg sm:text-xl font-extrabold text-white leading-tight truncate">
                    Invite Friends
                  </p>
                  <p className="font-display text-2xl sm:text-[26px] font-black text-gold-gradient leading-tight">
                    Earn {formatINR(state.adminConfig.referralBonus).replace('.00', '')}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigate('invite');
                }}
                className="gold-btn-glossy self-end flex items-center gap-0.5 rounded-full px-3.5 py-2 text-xs font-extrabold text-[#2b0c59] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Invite Now</span>
                <ChevronRight className="h-3.5 w-3.5 stroke-[2.8]" />
              </button>
            </div>

            {/* Today's Task Card */}
            <div className="soft-white-card rounded-2xl p-3.5">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2">
                  <TaskClipboardGraphic />
                  <div>
                    <h2 className="font-display text-lg font-extrabold text-[#1f0647] leading-tight">
                      Today&apos;s Task
                    </h2>
                    <p className="text-[11px] font-medium text-purple-700">
                      Complete daily steps for instant bonus
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('tasks')}
                  className="purple-btn-glossy flex items-center gap-0.5 rounded-full px-3 py-1.5 text-xs font-bold text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>View All</span>
                  <ChevronRight className="h-3.5 w-3.5 stroke-[2.6]" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-purple-100">
                <button
                  type="button"
                  onClick={() => onNavigate('tasks')}
                  className="flex flex-col items-center rounded-xl bg-purple-50/80 py-2 px-1.5 hover:bg-purple-100 transition cursor-pointer"
                >
                  <div className="flex items-center gap-1">
                    <CheckCircle2 className="h-4 w-4 fill-[#16a34a] text-white shrink-0" />
                    <span className="font-display text-base font-extrabold text-[#1f0a42] tabular-nums">
                      {completedTasks}/{totalTasks}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-purple-800 mt-0.5">
                    Tasks Done
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('tasks')}
                  className="flex flex-col items-center rounded-xl bg-purple-50/80 py-2 px-1.5 hover:bg-purple-100 transition cursor-pointer"
                >
                  <div className="flex items-center gap-1">
                    <Gift className="h-4 w-4 text-[#ea580c] shrink-0" />
                    <span className="font-display text-base font-extrabold text-[#1f0a42] tabular-nums">
                      {formatINR(state.todayEarned)}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-purple-800 mt-0.5">
                    Today Earn
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('tasks')}
                  className="flex flex-col items-center rounded-xl bg-purple-50/80 py-2 px-1.5 hover:bg-purple-100 transition cursor-pointer"
                >
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4 text-[#5b0ee3] shrink-0" />
                    <span className="font-display text-base font-extrabold text-[#1f0a42] tabular-nums">
                      {state.streakDays} Days
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-purple-800 mt-0.5">
                    Streak
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
