import React, { useEffect, useState } from 'react';
import {
  ArrowRightLeft,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Crown,
  Layers,
  LayoutGrid,
  RefreshCw,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { AppState, EarningPlan, PlanCategory, RouteId } from '../../types';
import { formatINR } from '../../data/initialData';
import { getNextClaimCountdown, isPlanClaimedToday } from '../../utils/planClaim';
import { VipBanner } from '../Graphics';
import { PageHeader } from '../Layout';

export function EarningPlanScreen({
  state,
  onNavigate,
  onSupport,
  onPurchasePlan,
  onCollectPlanIncome,
}: {
  state: AppState;
  onNavigate: (route: RouteId) => void;
  onSupport: () => void;
  onPurchasePlan: (plan: EarningPlan) => boolean;
  onCollectPlanIncome: (ownedPlanId: string) => void;
}) {
  const [filter, setFilter] = useState<PlanCategory>('all');
  const [selectedPlan, setSelectedPlan] = useState<EarningPlan | null>(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const runningOwnedPlans = state.ownedPlans.filter((p) => p.status === 'active');

  const catalogPlans = state.plans.filter((plan) => {
    if (plan.status !== 'active') return false;
    if (filter === 'vip') {
      return (
        plan.tag === 'POPULAR' ||
        plan.tag === 'PREMIUM' ||
        plan.tag === 'VIP ONLY' ||
        plan.price >= 1500
      );
    }
    return true;
  });

  const handleBuy = () => {
    if (!selectedPlan) return;
    const ok = onPurchasePlan(selectedPlan);
    if (ok) {
      setSelectedPlan(null);
      setFilter('active');
    }
  };

  const bannerTitle =
    filter === 'vip'
      ? 'VIP Earning Plans'
      : filter === 'active'
        ? 'Active Running Plans'
        : 'Earning Plans';

  return (
    <div className="pb-6">
      <PageHeader
        title="Earning Plan"
        onBack={() => onNavigate('home')}
        onSupport={onSupport}
      />

      <div className="p-3 lg:p-6 space-y-3.5">
        {/* Top Balance Row */}
        <div className="grid grid-cols-2 gap-3">
          <div className="purple-card-glossy flex items-center gap-3 rounded-2xl p-3.5 text-white">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
              <Wallet className="h-6 w-6 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-purple-100 truncate">Recharge Balance</p>
              <p className="font-display text-lg sm:text-xl font-extrabold tabular-nums truncate">
                {formatINR(state.rechargeBalance)}
              </p>
            </div>
          </div>

          <div className="purple-card-glossy flex items-center gap-3 rounded-2xl p-3.5 text-white">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-purple-100 truncate">Product Income</p>
              <p className="font-display text-lg sm:text-xl font-extrabold tabular-nums truncate">
                {formatINR(state.productIncome)}
              </p>
            </div>
          </div>
        </div>

        {/* 3 Quick Action Row */}
        <div className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('recharge')}
            className="soft-white-card flex flex-col items-center justify-center rounded-2xl py-2.5 px-2 transition hover:border-purple-400 cursor-pointer"
          >
            <Wallet className="h-6 w-6 text-[#2563eb] mb-1" />
            <span className="text-xs font-extrabold text-[#1f0a42]">Recharge</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('team')}
            className="soft-white-card flex flex-col items-center justify-center rounded-2xl py-2.5 px-2 transition hover:border-purple-400 cursor-pointer"
          >
            <Users className="h-6 w-6 text-[#5b0ee3] mb-1" />
            <span className="text-xs font-extrabold text-[#1f0a42]">Team</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('withdrawal')}
            className="soft-white-card flex flex-col items-center justify-center rounded-2xl py-2.5 px-2 transition hover:border-purple-400 cursor-pointer"
          >
            <ArrowRightLeft className="h-6 w-6 text-[#6d1cf5] mb-1" />
            <span className="text-xs font-extrabold text-[#1f0a42]">Withdrawal</span>
          </button>
        </div>

        {/* VIP Banner */}
        <VipBanner
          vipLevel={state.profile.vipLevel}
          onUpgrade={() => onNavigate('vip')}
        />

        {/* Filter Segmented Tabs: All Plans | VIP Plan | Active Plan */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2 rounded-2xl bg-white p-1.5 border border-purple-200 shadow-sm">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`flex items-center justify-center gap-1 rounded-xl py-2.5 px-1.5 text-[11px] sm:text-sm font-extrabold transition whitespace-nowrap cursor-pointer ${
              filter === 'all'
                ? 'bg-gradient-to-r from-[#2563eb] to-[#4f46e5] text-white shadow'
                : 'text-[#2b0c59] hover:bg-purple-50'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
            <span>All Plans</span>
          </button>
          <button
            type="button"
            onClick={() => setFilter('vip')}
            className={`flex items-center justify-center gap-1 rounded-xl py-2.5 px-1.5 text-[11px] sm:text-sm font-extrabold transition whitespace-nowrap cursor-pointer ${
              filter === 'vip'
                ? 'bg-gradient-to-r from-[#f59e0b] to-[#d97706] text-white shadow'
                : 'text-[#2b0c59] hover:bg-purple-50'
            }`}
          >
            <Crown className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
            <span>VIP Plan</span>
          </button>
          <button
            type="button"
            onClick={() => setFilter('active')}
            className={`flex items-center justify-center gap-1 rounded-xl py-2.5 px-1.5 text-[11px] sm:text-sm font-extrabold transition whitespace-nowrap cursor-pointer ${
              filter === 'active'
                ? 'bg-gradient-to-r from-[#16a34a] to-[#059669] text-white shadow'
                : 'text-[#2b0c59] hover:bg-purple-50'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
            <span>Active Plan{runningOwnedPlans.length > 0 ? ` (${runningOwnedPlans.length})` : ''}</span>
          </button>
        </div>

        {/* Section Banner */}
        <div className="purple-card-glossy flex items-center justify-between rounded-2xl px-4 py-2.5 text-white">
          <div className="flex items-center gap-2">
            {filter === 'vip' ? (
              <Crown className="h-5 w-5 fill-[#facc15] text-[#facc15]" />
            ) : filter === 'active' ? (
              <Layers className="h-5 w-5 text-[#facc15]" />
            ) : (
              <Star className="h-5 w-5 fill-[#facc15] text-[#facc15]" />
            )}
            <h2 className="font-display text-base sm:text-lg font-extrabold">{bannerTitle}</h2>
          </div>
          <span className="text-xs font-bold text-amber-300 tabular-nums">
            {filter === 'active'
              ? `${runningOwnedPlans.length} Running`
              : `${catalogPlans.length} Plans`}
          </span>
        </div>

        {/* Active Plan Tab Content: ONLY running purchased plans */}
        {filter === 'active' ? (
          runningOwnedPlans.length === 0 ? (
            <div className="soft-white-card rounded-3xl p-8 text-center space-y-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100 text-[#5b0ee3]">
                <Layers className="h-7 w-7" />
              </div>
              <h3 className="font-display text-lg font-extrabold text-[#1f0647]">
                No Active Plan Running
              </h3>
              <p className="text-sm text-purple-900/75 max-w-xs mx-auto">
                Jab aap koi earning plan buy/activate karoge, toh woh running plan sirf yahan Active Plan ke andar dikhega.
              </p>
              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className="purple-btn-glossy rounded-full px-5 py-2.5 text-xs font-extrabold text-white cursor-pointer"
                >
                  View All Plans
                </button>
                <button
                  type="button"
                  onClick={() => setFilter('vip')}
                  className="gold-btn-glossy rounded-full px-5 py-2.5 text-xs font-extrabold text-[#2b0c59] cursor-pointer"
                >
                  View VIP Plans
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              {runningOwnedPlans.map((plan) => {
                const progressPct = Math.min(
                  100,
                  Math.round((plan.daysCompleted / plan.cycleDays) * 100),
                );
                return (
                  <article key={plan.id} className="soft-white-card rounded-2xl p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={plan.image}
                        alt={plan.name}
                        referrerPolicy="no-referrer"
                        className="h-16 w-16 rounded-xl object-cover shrink-0 border border-purple-200"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display text-base font-extrabold text-[#1f0647] truncate">
                            {plan.name}
                          </h3>
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 shrink-0">
                            Running
                          </span>
                        </div>
                        <p className="text-xs text-purple-700 mt-0.5">
                          Started {plan.purchasedAt} · Price {formatINR(plan.price)}
                        </p>
                        <p className="text-xs font-extrabold text-emerald-700 tabular-nums mt-0.5">
                          Daily Income: {formatINR(plan.dailyIncome)}
                        </p>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs font-bold text-[#2b0c59] mb-1">
                        <span>Cycle Progress</span>
                        <span className="tabular-nums">
                          Day {plan.daysCompleted} / {plan.cycleDays} ({progressPct}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-purple-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#6d1cf5] to-[#16a34a] transition-all duration-300"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>

                    {isPlanClaimedToday(plan, now) ? (
                      <div className="space-y-1">
                        <button
                          type="button"
                          disabled
                          className="flex w-full items-center justify-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 py-2.5 text-sm font-extrabold text-emerald-700 cursor-not-allowed"
                        >
                          <CheckCircle2 className="h-4 w-4 fill-emerald-500 text-white shrink-0" />
                          <span>Collected Today · Next in {getNextClaimCountdown(now)}</span>
                        </button>
                        <p className="text-center text-[10px] font-semibold text-purple-700">
                          Aaj ka daily income mil chuka hai. Kal dobara collect karein.
                        </p>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onCollectPlanIncome(plan.id)}
                        className="gold-btn-glossy flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-sm font-extrabold text-[#2b0c59] cursor-pointer"
                      >
                        <Sparkles className="h-4 w-4" />
                        <span>
                          Collect Day {plan.daysCompleted + 1} Income ({formatINR(plan.dailyIncome)})
                        </span>
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          )
        ) : (
          /* All Plans or VIP Plan Catalog (no Active pill badge on cards) */
          <div className="space-y-3">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              {catalogPlans.map((plan) => (
                <article
                  key={plan.id}
                  className={`soft-white-card rounded-2xl overflow-hidden transition hover:border-purple-400 ${
                    filter === 'vip' ? 'border-amber-300' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 p-3">
                    {/* Thumbnail */}
                    <div className="h-24 w-24 sm:h-28 sm:w-28 shrink-0 overflow-hidden rounded-xl bg-[#160736] border border-purple-200/70">
                      <img
                        src={plan.image}
                        alt={plan.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>

                    {/* Middle Info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-display text-base sm:text-lg font-extrabold text-[#1f0647] truncate">
                        {plan.name}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-[#3f118f]">
                        <span>{filter === 'vip' ? 'VIP PLAN' : plan.tag}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-0.5 tabular-nums">
                          <Clock className="h-3 w-3" />
                          {plan.cycleDays} DAYS
                        </span>
                      </div>
                      <p className="mt-1.5 text-[10px] font-bold uppercase tracking-wider text-purple-700">
                        Price
                      </p>
                      <p className="font-display text-xl sm:text-2xl font-black text-[#4305a8] tabular-nums leading-none">
                        {formatINR(plan.price).replace('.00', '')}
                      </p>
                    </div>

                    {/* Right CTA */}
                    <div className="flex flex-col items-end justify-center shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedPlan(plan)}
                        className={`flex items-center gap-0.5 rounded-full px-3 py-2 text-xs font-extrabold whitespace-nowrap cursor-pointer ${
                          filter === 'vip'
                            ? 'gold-btn-glossy text-[#2b0c59]'
                            : 'purple-btn-glossy text-white'
                        }`}
                      >
                        <span>View Plan</span>
                        <ChevronRight className="h-3.5 w-3.5 stroke-[2.6]" />
                      </button>
                    </div>
                  </div>

                  {/* Bottom Metric Strip */}
                  <div className="grid grid-cols-3 divide-x divide-purple-200/80 bg-[#f6f0ff] border-t border-purple-200/70 px-2 py-2.5">
                    <div className="flex items-center justify-center gap-1.5 px-1">
                      <Calendar className="h-4 w-4 text-[#5b0ee3] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[9px] font-bold uppercase text-purple-700 leading-none">Per Day</p>
                        <p className="text-xs font-extrabold text-[#1f0647] tabular-nums truncate mt-0.5">
                          {formatINR(plan.dailyIncome)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-center gap-1.5 px-1">
                      <TrendingUp className="h-4 w-4 text-[#5b0ee3] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[9px] font-bold uppercase text-purple-700 leading-none">Total</p>
                        <p className="text-xs font-extrabold text-[#1f0647] tabular-nums truncate mt-0.5">
                          {formatINR(plan.totalIncome)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-center gap-1.5 px-1">
                      <RefreshCw className="h-4 w-4 text-[#5b0ee3] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[9px] font-bold uppercase text-purple-700 leading-none">Cycle</p>
                        <p className="text-xs font-extrabold text-[#1f0647] tabular-nums truncate mt-0.5">
                          {plan.cycleDays} Days
                        </p>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <p className="text-center text-xs font-bold text-purple-700/80 pt-1">
              Showing {catalogPlans.length} plans · Tap &ldquo;View Plan&rdquo; to inspect &amp; activate
            </p>
          </div>
        )}
      </div>

      {/* Plan Detail Modal */}
      {selectedPlan && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#18033b]/65 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setSelectedPlan(null)}
        >
          <div
            className="animate-sheet-up w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white overflow-hidden shadow-2xl border border-purple-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-44 bg-[#170638]">
              <img
                src={selectedPlan.image}
                alt={selectedPlan.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1f0647]/90 via-[#1f0647]/25 to-transparent" />
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                aria-label="Close plan modal"
                className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white hover:bg-black/65 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="absolute bottom-3 left-4 right-4 text-white">
                <p className="text-xs font-semibold text-amber-300">
                  {selectedPlan.tag} · {selectedPlan.cycleDays} Day Cycle
                </p>
                <h3 className="font-display text-2xl font-extrabold">{selectedPlan.name}</h3>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-sm text-purple-900/80 leading-relaxed">{selectedPlan.description}</p>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-2xl bg-purple-50 p-2.5 border border-purple-100">
                  <p className="text-[10px] font-bold uppercase text-purple-700">Price</p>
                  <p className="font-display text-base font-extrabold text-[#4305a8] tabular-nums">
                    {formatINR(selectedPlan.price)}
                  </p>
                </div>
                <div className="rounded-2xl bg-purple-50 p-2.5 border border-purple-100">
                  <p className="text-[10px] font-bold uppercase text-purple-700">Daily</p>
                  <p className="font-display text-base font-extrabold text-emerald-700 tabular-nums">
                    {formatINR(selectedPlan.dailyIncome)}
                  </p>
                </div>
                <div className="rounded-2xl bg-purple-50 p-2.5 border border-purple-100">
                  <p className="text-[10px] font-bold uppercase text-purple-700">Total</p>
                  <p className="font-display text-base font-extrabold text-[#1f0647] tabular-nums">
                    {formatINR(selectedPlan.totalIncome)}
                  </p>
                </div>
              </div>

              <div className="lavender-info-card rounded-2xl p-3 flex items-center justify-between text-xs font-bold text-[#2b0c59]">
                <span>Your Recharge Balance</span>
                <span className="tabular-nums text-sm">{formatINR(state.rechargeBalance)}</span>
              </div>

              {state.rechargeBalance >= selectedPlan.price ? (
                <button
                  type="button"
                  onClick={handleBuy}
                  className="purple-btn-glossy w-full rounded-2xl py-3.5 text-sm font-extrabold text-white cursor-pointer"
                >
                  Activate Plan for {formatINR(selectedPlan.price)}
                </button>
              ) : (
                <div className="space-y-2">
                  <p className="text-center text-xs font-semibold text-rose-600">
                    Need {formatINR(selectedPlan.price - state.rechargeBalance)} more in Recharge Balance.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPlan(null);
                      onNavigate('recharge');
                    }}
                    className="gold-btn-glossy w-full rounded-2xl py-3.5 text-sm font-extrabold text-[#2b0c59] cursor-pointer"
                  >
                    Recharge Now to Unlock
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
