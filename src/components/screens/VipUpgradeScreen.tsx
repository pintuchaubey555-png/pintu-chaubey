import React from 'react';
import { CheckCircle2, Crown, Sparkles, Wallet } from 'lucide-react';
import { AppState, RouteId, VipTier } from '../../types';
import { formatINR, VIP_TIERS } from '../../data/initialData';
import { PageHeader } from '../Layout';

export function VipUpgradeScreen({
  state,
  onNavigate,
  onSupport,
  onUpgradeVip,
}: {
  state: AppState;
  onNavigate: (route: RouteId) => void;
  onSupport: () => void;
  onUpgradeVip: (tier: VipTier) => boolean;
}) {
  return (
    <div className="pb-8">
      <PageHeader
        title="VIP Upgrade"
        onBack={() => onNavigate('home')}
        onSupport={onSupport}
      />

      <div className="p-3 lg:p-6 space-y-4">
        {/* Hero */}
        <div className="vip-banner-bg rounded-3xl p-5 text-white flex flex-col sm:flex-row items-center justify-between gap-4 border border-purple-300/35">
          <div className="flex items-center gap-3.5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl gold-btn-glossy text-[#2b0c59]">
              <Crown className="h-9 w-9 stroke-[2.5]" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-200">
                Current Membership
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-black text-gold-gradient leading-tight">
                {state.profile.vipLevel > 0 ? `VIP ${state.profile.vipLevel} Active` : 'Standard Member'}
              </h2>
              <p className="text-xs text-purple-100 mt-0.5">
                Upgrade for extra daily spins, higher team commission rates, and lower withdrawal fees.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white/15 px-4 py-2.5 text-center shrink-0">
            <p className="text-[10px] font-bold uppercase text-purple-100 flex items-center gap-1 justify-center">
              <Wallet className="h-3.5 w-3.5" /> Balance
            </p>
            <p className="font-display text-xl font-black text-[#ffe135] tabular-nums">
              {formatINR(state.rechargeBalance)}
            </p>
          </div>
        </div>

        {/* Tier Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {VIP_TIERS.map((tier) => {
            const isOwned = state.profile.vipLevel >= tier.level;
            const isCurrent = state.profile.vipLevel === tier.level;
            return (
              <article
                key={tier.level}
                className={`rounded-3xl p-5 flex flex-col justify-between gap-4 ${
                  isCurrent
                    ? 'purple-card-glossy text-white border-2 border-[#facc15]'
                    : 'soft-white-card text-[#1f0647]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                          isCurrent ? 'gold-btn-glossy text-[#2b0c59]' : 'purple-card-glossy text-amber-300'
                        }`}
                      >
                        <Crown className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-black">{tier.name}</h3>
                        <p className={`text-xs font-semibold ${isCurrent ? 'text-amber-200' : 'text-purple-700'}`}>
                          Level {tier.level} Exclusive Tier
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-[10px] font-bold uppercase ${isCurrent ? 'text-purple-200' : 'text-purple-700'}`}>
                        Upgrade Fee
                      </p>
                      <p className={`font-display text-xl font-black tabular-nums ${isCurrent ? 'text-[#ffe135]' : 'text-[#4305a8]'}`}>
                        {formatINR(tier.upgradeCost).replace('.00', '')}
                      </p>
                    </div>
                  </div>

                  {/* Specs Strip */}
                  <div className={`grid grid-cols-3 gap-2 rounded-2xl p-2.5 text-center mb-3 ${isCurrent ? 'bg-white/12' : 'bg-purple-50 border border-purple-100'}`}>
                    <div>
                      <p className={`text-[10px] font-bold ${isCurrent ? 'text-purple-200' : 'text-purple-700'}`}>Daily Spins</p>
                      <p className="font-display text-base font-black tabular-nums">{tier.dailySpins}</p>
                    </div>
                    <div>
                      <p className={`text-[10px] font-bold ${isCurrent ? 'text-purple-200' : 'text-purple-700'}`}>L1/L2/L3</p>
                      <p className="font-display text-sm font-black tabular-nums">{tier.level1Rate}/{tier.level2Rate}/{tier.level3Rate}</p>
                    </div>
                    <div>
                      <p className={`text-[10px] font-bold ${isCurrent ? 'text-purple-200' : 'text-purple-700'}`}>Fee</p>
                      <p className="font-display text-base font-black tabular-nums">{tier.withdrawFee}</p>
                    </div>
                  </div>

                  <ul className="space-y-1.5 text-xs font-semibold">
                    {tier.perks.map((perk) => (
                      <li key={perk} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 fill-[#22c55e] text-white shrink-0" />
                        <span>{perk}</span>
                      </li>
                    ))}
                    <li className="flex items-center gap-2">
                      <Sparkles className={`h-4 w-4 shrink-0 ${isCurrent ? 'text-amber-300' : 'text-[#5b0ee3]'}`} />
                      <span>Daily Withdrawal Limit: {tier.dailyLimit}</span>
                    </li>
                  </ul>
                </div>

                {isOwned ? (
                  <button
                    type="button"
                    disabled
                    className={`w-full rounded-full py-3 text-sm font-extrabold cursor-default ${
                      isCurrent ? 'gold-btn-glossy text-[#2b0c59]' : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {isCurrent ? 'Current Active Plan' : 'Unlocked'}
                  </button>
                ) : state.rechargeBalance >= tier.upgradeCost ? (
                  <button
                    type="button"
                    onClick={() => onUpgradeVip(tier)}
                    className="purple-btn-glossy w-full rounded-full py-3 text-sm font-extrabold text-white cursor-pointer"
                  >
                    Upgrade to {tier.name}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate('recharge')}
                    className="gold-btn-glossy w-full rounded-full py-3 text-sm font-extrabold text-[#2b0c59] cursor-pointer"
                  >
                    Recharge {formatINR(tier.upgradeCost - state.rechargeBalance)} to Unlock
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
