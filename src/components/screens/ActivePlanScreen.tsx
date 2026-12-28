import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Layers,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { AppState, RouteId } from '../../types';
import { formatINR } from '../../data/initialData';
import { getNextClaimCountdown, isPlanClaimedToday } from '../../utils/planClaim';
import { PageHeader } from '../Layout';

export function ActivePlanScreen({
  state,
  onNavigate,
  onSupport,
  onCollectPlanIncome,
}: {
  state: AppState;
  onNavigate: (route: RouteId) => void;
  onSupport: () => void;
  onCollectPlanIncome: (ownedPlanId: string) => void;
}) {
  const [tab, setTab] = useState<'active' | 'expired'>('active');
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const activePlans = state.ownedPlans.filter((p) => p.status === 'active');
  const expiredPlans = state.ownedPlans.filter((p) => p.status === 'expired');
  const list = tab === 'active' ? activePlans : expiredPlans;

  return (
    <div className="pb-8">
      <PageHeader
        title="My Plans"
        onBack={() => onNavigate('home')}
        onSupport={onSupport}
      />

      <div className="p-3 lg:p-6 space-y-4">
        <div className="purple-card-glossy rounded-3xl p-5 text-white flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-purple-100">Total Product Income</p>
            <p className="font-display text-3xl font-black text-[#ffe135] tabular-nums mt-0.5">
              {formatINR(state.productIncome)}
            </p>
            <p className="text-xs text-purple-100 mt-1">
              {activePlans.length} Running · {expiredPlans.length} Completed
            </p>
          </div>
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15">
            <Layers className="h-8 w-8 text-white" />
          </div>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white p-1.5 border border-purple-200">
          <button
            type="button"
            onClick={() => setTab('active')}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-extrabold transition cursor-pointer ${
              tab === 'active'
                ? 'purple-card-glossy text-white'
                : 'text-[#2b0c59] hover:bg-purple-50'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Running ({activePlans.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('expired')}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-extrabold transition cursor-pointer ${
              tab === 'expired'
                ? 'bg-slate-700 text-white'
                : 'text-[#2b0c59] hover:bg-purple-50'
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>Expired ({expiredPlans.length})</span>
          </button>
        </div>

        {list.length === 0 ? (
          <div className="soft-white-card rounded-3xl p-8 text-center space-y-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100 text-[#5b0ee3]">
              <TrendingUp className="h-7 w-7" />
            </div>
            <h2 className="font-display text-lg font-extrabold text-[#1f0647]">
              {tab === 'active' ? 'No Running Plans Yet' : 'No Expired Plans'}
            </h2>
            <p className="text-sm text-purple-900/75 max-w-xs mx-auto">
              Activate Product A, B, or C to start collecting daily returns directly into Product Income.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('plans')}
              className="purple-btn-glossy rounded-full px-6 py-3 text-sm font-extrabold text-white cursor-pointer"
            >
              Browse Earning Plans
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {list.map((plan) => {
              const progressPct = Math.min(100, Math.round((plan.daysCompleted / plan.cycleDays) * 100));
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
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold shrink-0 ${
                            plan.status === 'active'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {plan.status === 'active' ? 'Running' : 'Expired'}
                        </span>
                      </div>
                      <p className="text-xs text-purple-700 mt-0.5">
                        Started {plan.purchasedAt} · Price {formatINR(plan.price)}
                      </p>
                      <p className="text-xs font-extrabold text-emerald-700 tabular-nums mt-0.5">
                        Daily: {formatINR(plan.dailyIncome)}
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
                        className={`h-full rounded-full transition-all duration-300 ${
                          plan.status === 'active'
                            ? 'bg-gradient-to-r from-[#6d1cf5] to-[#16a34a]'
                            : 'bg-slate-400'
                        }`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>

                  {plan.status === 'active' && (() => {
                    const claimedToday = isPlanClaimedToday(plan, now);
                    if (claimedToday) {
                      return (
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
                      );
                    }
                    return (
                      <button
                        type="button"
                        onClick={() => onCollectPlanIncome(plan.id)}
                        className="gold-btn-glossy flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-sm font-extrabold text-[#2b0c59] cursor-pointer"
                      >
                        <Sparkles className="h-4 w-4" />
                        <span>Collect Day {plan.daysCompleted + 1} Income ({formatINR(plan.dailyIncome)})</span>
                      </button>
                    );
                  })()}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
