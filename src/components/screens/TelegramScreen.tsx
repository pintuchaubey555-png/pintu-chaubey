import React from 'react';
import {
  BellRing,
  CheckCircle2,
  Gift,
  MessageSquare,
  Send,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { AppState, RouteId } from '../../types';
import { PageHeader } from '../Layout';

const CHANNEL_UPDATES = [
  {
    id: 'tg-1',
    title: 'Morning Gift Code Released',
    time: 'Today, 09:30 AM',
    body: 'Active VIP and regular members can spin the lucky wheel 3 times today for rewards up to ₹500.',
  },
  {
    id: 'tg-2',
    title: 'Product A & B Cycles Live',
    time: 'Yesterday, 06:15 PM',
    body: 'Fast recharge and withdrawal lanes are running smoothly via UPI, Paytm, and Direct Bank transfer.',
  },
  {
    id: 'tg-3',
    title: 'Weekly Team Leader Contest',
    time: '24 Dec 2026',
    body: 'Invite 5 active direct Level 1 members this week to unlock an extra ₹250 leaderboard bonus.',
  },
];

export function TelegramScreen({
  state,
  onNavigate,
  onSupport,
  onJoinTelegram,
}: {
  state: AppState;
  onNavigate: (route: RouteId) => void;
  onSupport: () => void;
  onJoinTelegram: () => void;
}) {
  return (
    <div className="pb-8">
      <PageHeader
        title="Telegram"
        onBack={() => onNavigate('home')}
        onSupport={onSupport}
      />

      <div className="p-3 lg:p-6 space-y-4">
        <div className="purple-hero-bg rounded-3xl p-6 text-center text-white border border-purple-300/35 space-y-3">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#38bdf8] to-[#0284c7] shadow-[0_10px_28px_-6px_rgba(14,165,233,0.6)] border-4 border-white/80">
            <Send className="h-9 w-9 text-white -ml-1" />
          </div>
          <h2 className="font-display text-2xl font-black">Official PT Money Channel</h2>
          <p className="text-sm text-purple-100 max-w-md mx-auto">
            Join 48,500+ members for daily payout updates, exclusive spin gift codes, and instant customer support.
          </p>
          <div className="flex items-center justify-center gap-4 text-xs font-bold text-amber-200 pt-1">
            <span className="inline-flex items-center gap-1">
              <Users className="h-4 w-4" /> 48.5K Members
            </span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-4 w-4" /> Verified Official
            </span>
          </div>

          <div className="pt-2 space-y-2">
            <button
              type="button"
              onClick={onJoinTelegram}
              className="gold-btn-glossy inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-display font-extrabold text-[#2b0c59] cursor-pointer"
            >
              {state.telegramJoined ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                  <span>Joined Official Channel</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Join Telegram Now</span>
                </>
              )}
            </button>
            {state.adminConfig.telegramChannel && (
              <p className="text-[11px] font-semibold text-purple-200 truncate">
                <a
                  href={state.adminConfig.telegramChannel}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-amber-200"
                >
                  {state.adminConfig.telegramChannel}
                </a>
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Benefits */}
          <div className="lavender-info-card rounded-3xl p-4 space-y-3 lg:col-span-5">
            <h3 className="font-display text-base font-extrabold text-[#1f0647]">
              Why Join Telegram?
            </h3>
            <ul className="space-y-2.5 text-sm font-semibold text-[#240a4d]">
              <li className="flex items-center gap-2.5">
                <Gift className="h-5 w-5 text-[#5b0ee3] shrink-0" />
                <span>Daily bonus codes &amp; extra free spins</span>
              </li>
              <li className="flex items-center gap-2.5">
                <BellRing className="h-5 w-5 text-[#5b0ee3] shrink-0" />
                <span>Instant new Earning Plan launch alerts</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageSquare className="h-5 w-5 text-[#5b0ee3] shrink-0" />
                <span>Direct chat with our support managers</span>
              </li>
            </ul>
          </div>

          {/* Latest Announcements */}
          <div className="soft-white-card rounded-3xl p-4 space-y-3 lg:col-span-7">
            <h3 className="font-display text-base font-extrabold text-[#1f0647]">
              Recent Channel Announcements
            </h3>
            <div className="space-y-2.5">
              {CHANNEL_UPDATES.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl bg-purple-50/80 border border-purple-100 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-extrabold text-[#1f0647]">{item.title}</h4>
                    <span className="text-[10px] font-bold text-purple-600 whitespace-nowrap">
                      {item.time}
                    </span>
                  </div>
                  <p className="text-xs text-purple-900/80 mt-1 leading-relaxed">{item.body}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
