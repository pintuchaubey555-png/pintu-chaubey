import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Link2,
  Share2,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { AppState, RouteId } from '../../types';
import { formatINR, TEAM_MEMBERS } from '../../data/initialData';
import { MedalBadge } from '../Graphics';
import { PageHeader } from '../Layout';

const LEVELS: Array<{
  level: 1 | 2 | 3;
  title: string;
  subtitle: string;
  members: number;
  income: number;
}> = [
  { level: 1, title: 'Level 1', subtitle: '(Direct Team)', members: 50, income: 100 },
  { level: 2, title: 'Level 2', subtitle: '(2nd Level)', members: 75, income: 75 },
  { level: 3, title: 'Level 3', subtitle: '(3rd Level)', members: 125, income: 50 },
];

export function TeamScreen({
  state,
  onNavigate,
  onSupport,
  onCopy,
  onShare,
}: {
  state: AppState;
  onNavigate: (route: RouteId) => void;
  onSupport: () => void;
  onCopy: (text: string, label: string) => void;
  onShare: (url: string) => void;
}) {
  const [inspectLevel, setInspectLevel] = useState<1 | 2 | 3 | null>(null);
  const referralUrl = `https://yourapp.com/?ref=${state.profile.referralCode}`;

  const filteredMembers = inspectLevel
    ? TEAM_MEMBERS.filter((m) => m.level === inspectLevel)
    : [];

  return (
    <div className="pb-8">
      <PageHeader
        title="My Team"
        onBack={() => onNavigate('home')}
        onSupport={onSupport}
      />

      <div className="p-3 lg:p-6 space-y-4">
        {/* Hero Team Members Banner matching Screenshot 3 */}
        <div className="purple-card-glossy flex items-center justify-center sm:justify-start gap-5 rounded-3xl px-6 py-5 text-white border border-purple-300/35">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15">
            <Users className="h-11 w-11 text-white" />
          </div>
          <div>
            <p className="text-base font-semibold text-purple-100">My Team Members</p>
            <p className="font-display text-4xl sm:text-5xl font-black text-[#ffe135] tabular-nums leading-none mt-1">
              125
            </p>
          </div>
        </div>

        {/* Two Stats Row */}
        <div className="grid grid-cols-2 gap-3">
          <div className="soft-white-card flex items-center gap-3 rounded-2xl p-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-[#5b0ee3]">
              <Wallet className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#3f118f] truncate">Team Income</p>
              <p className="font-display text-lg sm:text-xl font-black text-[#1f0647] tabular-nums truncate">
                {formatINR(state.teamIncome)}
              </p>
            </div>
          </div>

          <div className="soft-white-card flex items-center gap-3 rounded-2xl p-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-[#5b0ee3]">
              <Users className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#3f118f] truncate">Total Downline</p>
              <p className="font-display text-lg sm:text-xl font-black text-[#1f0647] tabular-nums truncate">
                125
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4 lg:grid lg:grid-cols-12 lg:gap-6 lg:space-y-0">
          {/* Team Level List */}
          <section className="space-y-2.5 lg:col-span-7">
            <h2 className="font-display text-lg font-extrabold text-[#1f0647]">
              Team Level
            </h2>
            <div className="space-y-2.5">
              {LEVELS.map((lvl) => (
                <button
                  key={lvl.level}
                  type="button"
                  onClick={() => setInspectLevel(lvl.level)}
                  className="soft-white-card flex w-full items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-left transition hover:border-purple-400 active:scale-[0.99] cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <MedalBadge level={lvl.level} />
                    <div className="min-w-0">
                      <p className="font-display text-base sm:text-lg font-extrabold text-[#1f0647] leading-tight">
                        {lvl.title}
                      </p>
                      <p className="text-xs font-semibold text-purple-900/75">
                        {lvl.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 border-l border-purple-200 pl-3 shrink-0">
                    <div className="text-right">
                      <p className="text-xs sm:text-sm font-extrabold text-[#1f0647] tabular-nums">
                        {lvl.members} Members
                      </p>
                      <p className="font-display text-lg font-black text-[#5208d6] tabular-nums leading-tight">
                        {formatINR(lvl.income)}
                      </p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-[#5b0ee3] stroke-[2.6]" />
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Share Invite & Benefits */}
          <section className="space-y-3.5 lg:col-span-5">
            <button
              type="button"
              onClick={() => onShare(referralUrl)}
              className="purple-btn-glossy flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-base font-display font-extrabold text-white cursor-pointer"
            >
              <Share2 className="h-5 w-5" />
              <span>Share Invite Link</span>
            </button>

            <div className="soft-white-card rounded-2xl p-3.5 flex items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-[#5b0ee3]">
                <Link2 className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-extrabold text-[#1f0647]">Your Referral Link</p>
                <p className="text-xs font-semibold text-purple-900/80 truncate mt-0.5">
                  {referralUrl}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onCopy(referralUrl, 'Referral link copied!')}
                className="purple-btn-glossy rounded-xl px-4 py-2 text-xs font-extrabold text-white shrink-0 cursor-pointer"
              >
                Copy
              </button>
            </div>

            {/* Team Benefits Card matching Screenshot 3 */}
            <div className="lavender-info-card rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#4c0bce] text-white shrink-0">
                  <Users className="h-3.5 w-3.5" />
                </div>
                <h3 className="font-display text-base font-extrabold text-[#1f0647]">
                  Team Benefits
                </h3>
              </div>
              <ul className="space-y-1.5 text-sm font-semibold text-[#240a4d]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 fill-[#16a34a] text-white shrink-0" />
                  <span>Earn commission from your team</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 fill-[#16a34a] text-white shrink-0" />
                  <span>Get unlimited team members</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 fill-[#16a34a] text-white shrink-0" />
                  <span>Grow your income with us</span>
                </li>
              </ul>
            </div>
          </section>
        </div>
      </div>

      {/* Team Level Members Modal */}
      {inspectLevel && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#18033b]/60 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setInspectLevel(null)}
        >
          <div
            className="animate-sheet-up w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-5 shadow-2xl border border-purple-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <MedalBadge level={inspectLevel} />
                <div>
                  <h3 className="font-display text-lg font-extrabold text-[#1f0647]">
                    Level {inspectLevel} Members
                  </h3>
                  <p className="text-xs text-purple-700">Recent active downline highlights</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectLevel(null)}
                aria-label="Close level view"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-100 text-purple-900 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ul className="space-y-2 max-h-72 overflow-y-auto">
              {filteredMembers.map((member) => (
                <li
                  key={member.id}
                  className="flex items-center justify-between rounded-2xl bg-purple-50/80 px-3.5 py-2.5 border border-purple-100"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1f0647] truncate">{member.name}</p>
                    <p className="text-[11px] text-purple-700">
                      {member.phoneMasked} · {member.joinedDate}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-display text-sm font-black text-emerald-700 tabular-nums">
                      +{formatINR(member.commission)}
                    </p>
                    <p className="text-[10px] font-bold text-purple-600">{member.status}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
