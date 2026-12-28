import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowRightLeft,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  ChevronRight,
  Crown,
  Gift,
  Headphones,
  History,
  Layers,
  LogOut,
  Send,
  Settings,
  TrendingUp,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { AppState, RouteId } from '../../types';
import { formatINR } from '../../data/initialData';
import { PageHeader } from '../Layout';

export function AccountScreen({
  state,
  unreadCount,
  onNavigate,
  onSupport,
  onLogout,
}: {
  state: AppState;
  unreadCount: number;
  onNavigate: (route: RouteId) => void;
  onSupport: () => void;
  onLogout: () => void;
}) {
  const totalAssets = state.rechargeBalance + state.productIncome + state.spinEarnings;
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyFilter, setHistoryFilter] = useState<'all' | 'withdrawal' | 'recharge'>('all');

  const paymentHistory = state.transactions.filter(
    (tx) => tx.type === 'withdrawal' || tx.type === 'recharge',
  );
  const withdrawalHistory = paymentHistory.filter((tx) => tx.type === 'withdrawal');
  const rechargeHistory = paymentHistory.filter((tx) => tx.type === 'recharge');
  const filteredHistory =
    historyFilter === 'all'
      ? paymentHistory
      : historyFilter === 'withdrawal'
        ? withdrawalHistory
        : rechargeHistory;

  const totalCompletedRecharge = rechargeHistory
    .filter((tx) => tx.status === 'Completed')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const totalCompletedWithdrawal = withdrawalHistory
    .filter((tx) => tx.status === 'Completed')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const menuRows: Array<{
    route?: RouteId;
    label: string;
    subtitle: string;
    icon: React.ReactNode;
    badge?: string;
    action?: () => void;
  }> = [
    { route: 'active-plans', label: 'My Plans', subtitle: 'Track cycles & collect daily payouts', icon: <Layers className="h-5 w-5" /> },
    { route: 'vip', label: 'VIP Upgrade', subtitle: state.profile.vipLevel > 0 ? `Currently VIP ${state.profile.vipLevel}` : 'Unlock higher spins & lower fees', icon: <Crown className="h-5 w-5" /> },
    { route: 'team', label: 'My Team', subtitle: '125 downline members · 3 levels', icon: <Users className="h-5 w-5" /> },
    { route: 'invite', label: 'Invite Friends', subtitle: 'Earn ₹100 per active friend', icon: <Gift className="h-5 w-5" /> },
    { route: 'notifications', label: 'Notifications', subtitle: 'Rewards, transactions & alerts', icon: <Bell className="h-5 w-5" />, badge: unreadCount > 0 ? `${unreadCount} new` : undefined },
    { route: 'telegram', label: 'Telegram Channel', subtitle: 'Official community & gift codes', icon: <Send className="h-5 w-5" /> },
    { route: 'settings', label: 'Settings', subtitle: 'Profile, sound, alerts & security', icon: <Settings className="h-5 w-5" /> },
    { label: 'Help & Support', subtitle: '24/7 customer support desk', icon: <Headphones className="h-5 w-5" />, action: onSupport },
    { label: 'Log out', subtitle: 'Sign out to Login / Sign up page', icon: <LogOut className="h-5 w-5 text-rose-600" />, action: onLogout },
  ];

  return (
    <div className="pb-8">
      <PageHeader
        title="Account"
        onBack={() => onNavigate('home')}
        onSupport={onSupport}
      />

      <div className="p-3 lg:p-6 space-y-4">
        {/* Profile Header Card */}
        <div className="purple-hero-bg rounded-3xl p-5 text-white border border-purple-300/35">
          <div className="flex items-center gap-4">
            <img
              src={state.profile.avatar}
              alt={state.profile.name}
              referrerPolicy="no-referrer"
              className="h-18 w-18 sm:h-20 sm:w-20 rounded-full object-cover border-[3px] border-white shadow-lg shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h2 className="font-display text-xl sm:text-2xl font-black truncate">
                  {state.profile.name}
                </h2>
                {state.profile.verified && (
                  <CheckCircle2 className="h-5 w-5 fill-[#22c55e] text-white shrink-0" />
                )}
              </div>
              <p className="text-xs text-purple-100 mt-0.5">
                ID: {state.profile.memberId} · Joined {state.profile.joinedDate}
              </p>
              <p className="text-xs font-semibold text-amber-300 mt-1">
                {state.profile.vipLevel > 0 ? `VIP ${state.profile.vipLevel} Member` : 'Standard Member'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 mt-4 pt-4 border-t border-white/15">
            <div>
              <p className="text-[11px] text-purple-100">Recharge</p>
              <p className="font-display text-base sm:text-lg font-black tabular-nums">
                {formatINR(state.rechargeBalance)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-purple-100">Product Inc.</p>
              <p className="font-display text-base sm:text-lg font-black tabular-nums">
                {formatINR(state.productIncome)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-purple-100">Total Value</p>
              <p className="font-display text-base sm:text-lg font-black text-amber-300 tabular-nums">
                {formatINR(totalAssets)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 mt-4">
            <button
              type="button"
              onClick={() => onNavigate('recharge')}
              className="gold-btn-glossy flex items-center justify-center gap-1.5 rounded-full py-2.5 text-sm font-extrabold text-[#2b0c59] cursor-pointer"
            >
              <Wallet className="h-4 w-4" />
              <span>Recharge</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('withdrawal')}
              className="flex items-center justify-center gap-1.5 rounded-full bg-white/15 border border-white/30 py-2.5 text-sm font-extrabold text-white hover:bg-white/25 cursor-pointer"
            >
              <ArrowRightLeft className="h-4 w-4" />
              <span>Withdrawal</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setHistoryFilter('all');
              setHistoryOpen(true);
            }}
            className="mt-2.5 flex w-full items-center justify-between gap-2 rounded-full bg-white/15 border border-white/30 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-white/25 transition cursor-pointer"
          >
            <span className="flex items-center gap-2 min-w-0">
              <History className="h-4 w-4 text-amber-300 shrink-0" />
              <span className="truncate">Withdrawal &amp; Recharge History</span>
            </span>
            <span className="flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-extrabold text-amber-200 shrink-0 tabular-nums">
              {paymentHistory.length}
              <ChevronRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>

        <div className="space-y-4 lg:grid lg:grid-cols-12 lg:gap-5 lg:space-y-0">
          {/* Quick Menu List */}
          <div className="soft-white-card rounded-3xl divide-y divide-purple-100 overflow-hidden lg:col-span-7">
            {menuRows.map((row) => (
              <button
                key={row.label}
                type="button"
                onClick={() => {
                  if (row.action) row.action();
                  else if (row.route) onNavigate(row.route);
                }}
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-purple-50 transition cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-[#5208d6]">
                    {row.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-[#1f0647] truncate">{row.label}</p>
                    <p className="text-[11px] text-purple-800/75 truncate">{row.subtitle}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {row.badge && (
                    <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                      {row.badge}
                    </span>
                  )}
                  <ChevronRight className="h-4 w-4 text-purple-400" />
                </div>
              </button>
            ))}
          </div>

          {/* Transaction Ledger */}
          <div className="soft-white-card rounded-3xl p-4 space-y-3 lg:col-span-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-[#5208d6]" />
                <h3 className="font-display text-base font-extrabold text-[#1f0647]">
                  Recent Transactions
                </h3>
              </div>
              <span className="text-xs font-bold text-purple-700 tabular-nums">
                {state.transactions.length}
              </span>
            </div>

            <ul className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {state.transactions.slice(0, 8).map((tx) => {
                const isCompletedWithdrawal =
                  tx.type === 'withdrawal' && tx.status === 'Completed';
                const amountClass =
                  tx.direction === 'credit' || isCompletedWithdrawal
                    ? 'text-emerald-700'
                    : 'text-rose-600';
                const statusClass =
                  tx.status === 'Completed'
                    ? 'bg-emerald-100 text-emerald-700'
                    : tx.status === 'Rejected'
                      ? 'bg-rose-100 text-rose-600'
                      : 'bg-amber-100 text-amber-800';
                return (
                  <li
                    key={tx.id}
                    className={`flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5 border ${
                      isCompletedWithdrawal
                        ? 'bg-emerald-50/75 border-emerald-200'
                        : 'bg-purple-50/80 border-purple-100'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-extrabold text-[#1f0647] truncate">{tx.title}</p>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[9px] font-extrabold shrink-0 ${statusClass}`}
                        >
                          {tx.status}
                        </span>
                      </div>
                      <p className="text-[10px] text-purple-700 truncate">
                        {tx.timestamp}
                      </p>
                    </div>
                    <span
                      className={`font-display text-sm font-black tabular-nums shrink-0 ${amountClass}`}
                    >
                      {tx.direction === 'credit' ? '+' : '-'}
                      {formatINR(tx.amount)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      {/* Withdrawal & Recharge History Modal */}
      {historyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#18033b]/65 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setHistoryOpen(false)}
        >
          <div
            className="animate-sheet-up w-full max-w-md max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white p-5 shadow-2xl border border-purple-200 space-y-3.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl purple-card-glossy text-white shrink-0">
                  <History className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-extrabold text-[#1f0647] truncate">
                    Payment History
                  </h3>
                  <p className="text-xs text-purple-700 truncate">
                    Withdrawal &amp; Recharge Records
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                aria-label="Close history"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-100 text-purple-900 cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Completed Summary Strip */}
            <div className="grid grid-cols-2 gap-2 shrink-0">
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-3 py-2.5">
                <p className="text-[10px] font-bold uppercase text-emerald-800">
                  Total Recharged
                </p>
                <p className="font-display text-base font-black text-emerald-700 tabular-nums mt-0.5">
                  +{formatINR(totalCompletedRecharge)}
                </p>
              </div>
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-3 py-2.5">
                <p className="text-[10px] font-bold uppercase text-emerald-800">
                  Total Withdrawn
                </p>
                <p className="font-display text-base font-black text-emerald-700 tabular-nums mt-0.5">
                  {formatINR(totalCompletedWithdrawal)}
                </p>
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-purple-100/80 p-1 shrink-0">
              {(
                [
                  { id: 'all', label: `All (${paymentHistory.length})` },
                  { id: 'withdrawal', label: `Withdraw (${withdrawalHistory.length})` },
                  { id: 'recharge', label: `Recharge (${rechargeHistory.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setHistoryFilter(tab.id)}
                  className={`rounded-xl py-2 text-[11px] font-extrabold transition cursor-pointer ${
                    historyFilter === tab.id
                      ? 'bg-white text-[#4305a8] shadow-sm'
                      : 'text-purple-800/80 hover:text-[#1f0647]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* History List */}
            <div className="overflow-y-auto space-y-2 pr-0.5 min-h-[160px]">
              {filteredHistory.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl bg-purple-50/70 border border-dashed border-purple-200 py-10 text-center px-4">
                  <History className="h-8 w-8 text-purple-400 mb-2" />
                  <p className="text-sm font-extrabold text-[#1f0647]">
                    No records yet
                  </p>
                  <p className="text-xs text-purple-700/80 mt-0.5">
                    Aapke withdrawal aur recharge transactions yahan dikhenge.
                  </p>
                </div>
              ) : (
                <ul className="space-y-2">
                  {filteredHistory.map((tx) => {
                    const isWithdrawal = tx.type === 'withdrawal';
                    const isCompleted = tx.status === 'Completed';
                    const isRejected = tx.status === 'Rejected';
                    const statusClass = isCompleted
                      ? 'bg-emerald-100 text-emerald-700'
                      : isRejected
                        ? 'bg-rose-100 text-rose-600'
                        : 'bg-amber-100 text-amber-800';
                    const amountClass = isCompleted
                      ? 'text-emerald-700'
                      : isRejected
                        ? 'text-rose-600'
                        : 'text-amber-700';
                    return (
                      <li
                        key={tx.id}
                        className={`flex items-start justify-between gap-2.5 rounded-2xl border p-3 ${
                          isCompleted
                            ? 'bg-emerald-50/75 border-emerald-200'
                            : isRejected
                              ? 'bg-rose-50/60 border-rose-200'
                              : 'bg-purple-50/80 border-purple-100'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                              isCompleted
                                ? 'bg-emerald-100 text-emerald-700'
                                : isRejected
                                  ? 'bg-rose-100 text-rose-600'
                                  : 'bg-purple-100 text-[#5208d6]'
                            }`}
                          >
                            {isWithdrawal ? (
                              <ArrowUpRight className="h-4 w-4" />
                            ) : (
                              <ArrowDownLeft className="h-4 w-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <p className="text-xs font-extrabold text-[#1f0647] truncate">
                                {tx.title}
                              </p>
                              <span
                                className={`rounded-full px-1.5 py-0.5 text-[9px] font-extrabold shrink-0 ${statusClass}`}
                              >
                                {tx.status}
                              </span>
                            </div>
                            <p className="text-[10px] font-semibold text-purple-700 truncate mt-0.5">
                              {tx.method || (isWithdrawal ? 'Withdrawal' : 'Recharge')} · {tx.timestamp}
                            </p>
                            {tx.utrNumber && (
                              <p className="text-[10px] font-bold text-emerald-700 truncate mt-0.5 tabular-nums">
                                UTR: {tx.utrNumber}
                              </p>
                            )}
                          </div>
                        </div>
                        <span
                          className={`font-display text-sm font-black tabular-nums shrink-0 ${amountClass}`}
                        >
                          {isWithdrawal ? '' : '+'}
                          {formatINR(tx.amount)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <button
              type="button"
              onClick={() => setHistoryOpen(false)}
              className="w-full rounded-full bg-purple-100 py-2.5 text-xs font-extrabold text-[#370394] hover:bg-purple-200 cursor-pointer shrink-0"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
