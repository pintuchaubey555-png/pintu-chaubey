import React from 'react';
import {
  CheckCircle2,
  Copy,
  Gift,
  Share2,
  Users,
} from 'lucide-react';
import { AppState, RouteId } from '../../types';
import { formatINR } from '../../data/initialData';
import { GiftBoxGraphic } from '../Graphics';
import { PageHeader } from '../Layout';

export function InviteFriendsScreen({
  state,
  onNavigate,
  onSupport,
  onCopy,
  onShare,
  onClaimInviteBonus,
}: {
  state: AppState;
  onNavigate: (route: RouteId) => void;
  onSupport: () => void;
  onCopy: (text: string, label: string) => void;
  onShare: (url: string) => void;
  onClaimInviteBonus: () => void;
}) {
  const referralUrl = `https://yourapp.com/?ref=${state.profile.referralCode}`;
  const bonusLabel = formatINR(state.adminConfig.referralBonus).replace('.00', '');

  return (
    <div className="pb-8">
      <PageHeader
        title="Invite Friends"
        onBack={() => onNavigate('home')}
        onSupport={onSupport}
      />

      <div className="p-3 lg:p-6 space-y-4">
        {/* Hero Gift Banner */}
        <div className="invite-banner-bg rounded-3xl p-5 text-white flex flex-col sm:flex-row items-center justify-between gap-4 border border-purple-300/35">
          <div className="flex items-center gap-4">
            <GiftBoxGraphic className="h-24 w-24 shrink-0" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-purple-100">
                Referral Reward Program
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-black text-gold-gradient leading-tight">
                Earn {bonusLabel} Per Friend
              </h2>
              <p className="text-xs sm:text-sm text-purple-100 mt-1 max-w-sm">
                Share your referral link. Earn instant bonus cash plus 3-level team commissions on every active plan.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onShare(referralUrl)}
            className="gold-btn-glossy shrink-0 flex items-center gap-2 rounded-full px-6 py-3 text-sm font-extrabold text-[#2b0c59] cursor-pointer"
          >
            <Share2 className="h-4 w-4" />
            <span>Share Now</span>
          </button>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="soft-white-card rounded-2xl p-3 text-center">
            <Users className="mx-auto h-5 w-5 text-[#5b0ee3] mb-1" />
            <p className="font-display text-xl font-black text-[#1f0647] tabular-nums">125</p>
            <p className="text-[11px] font-bold text-purple-800">Total Invited</p>
          </div>
          <div className="soft-white-card rounded-2xl p-3 text-center">
            <Gift className="mx-auto h-5 w-5 text-[#db2777] mb-1" />
            <p className="font-display text-xl font-black text-[#1f0647] tabular-nums">
              {state.inviteClaimedCount}
            </p>
            <p className="text-[11px] font-bold text-purple-800">Rewards Claimed</p>
          </div>
          <div className="soft-white-card rounded-2xl p-3 text-center">
            <CheckCircle2 className="mx-auto h-5 w-5 text-[#16a34a] mb-1" />
            <p className="font-display text-lg font-black text-emerald-700 tabular-nums">
              {formatINR(state.teamIncome)}
            </p>
            <p className="text-[11px] font-bold text-purple-800">Earned Bonus</p>
          </div>
        </div>

        <div className="space-y-4 lg:grid lg:grid-cols-12 lg:gap-6 lg:space-y-0">
          {/* Code & Link Card */}
          <div className="soft-white-card rounded-3xl p-4 space-y-3.5 lg:col-span-6">
            <h3 className="font-display text-base font-extrabold text-[#1f0647]">
              Your Referral Credentials
            </h3>

            <div className="flex items-center justify-between gap-3 rounded-2xl bg-purple-50 border border-purple-200 px-4 py-3">
              <div>
                <p className="text-[11px] font-bold uppercase text-purple-700">Invite Code</p>
                <p className="font-display text-xl font-black text-[#4305a8] tracking-wide">
                  {state.profile.referralCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onCopy(state.profile.referralCode, 'Invite code copied!')}
                className="purple-btn-glossy flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold text-white cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-2xl bg-purple-50 border border-purple-200 px-4 py-3">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase text-purple-700">Referral Link</p>
                <p className="text-xs font-bold text-[#1f0647] truncate mt-0.5">{referralUrl}</p>
              </div>
              <button
                type="button"
                onClick={() => onCopy(referralUrl, 'Referral link copied!')}
                className="purple-btn-glossy flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold text-white shrink-0 cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClaimInviteBonus}
              className="gold-btn-glossy w-full rounded-full py-3 text-sm font-extrabold text-[#2b0c59] cursor-pointer"
            >
              Claim Milestone Bonus (+{bonusLabel})
            </button>
          </div>

          {/* 3-Step Guide */}
          <div className="lavender-info-card rounded-3xl p-4 space-y-3 lg:col-span-6">
            <h3 className="font-display text-base font-extrabold text-[#1f0647]">
              How Referral Bonus Works
            </h3>
            {[
              { step: '1', title: 'Share Your Link', text: 'Send your invite link to friends on WhatsApp or Telegram.' },
              { step: '2', title: 'Friend Joins & Activates', text: 'Your friend signs up with your code and activates any earning plan.' },
              { step: '3', title: `Receive ${bonusLabel} + Commission`, text: `Get ${bonusLabel} instant bonus plus ongoing Level 1, 2 & 3 commissions.` },
            ].map((item) => (
              <div key={item.step} className="flex items-start gap-3 rounded-2xl bg-white/75 p-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full purple-card-glossy font-display text-sm font-black text-white">
                  {item.step}
                </div>
                <div>
                  <p className="text-sm font-extrabold text-[#1f0647]">{item.title}</p>
                  <p className="text-xs text-purple-900/80 mt-0.5">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
