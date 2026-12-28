import React from 'react';
import { ChevronRight } from 'lucide-react';

export function VipBanner({
  vipLevel,
  onUpgrade,
}: {
  vipLevel: number;
  onUpgrade: () => void;
}) {
  return (
    <div
      onClick={onUpgrade}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onUpgrade();
      }}
      className="vip-banner-bg relative flex items-center justify-between overflow-hidden rounded-2xl px-4 py-3 cursor-pointer transition-transform active:scale-[0.99] border border-purple-300/35"
    >
      {/* Subtle golden glow streaks */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,215,0,0.22)_0%,transparent_65%)]" />
      <div className="pointer-events-none absolute left-3 top-2 h-1.5 w-1.5 rounded-full bg-yellow-200/80" />
      <div className="pointer-events-none absolute right-24 bottom-2 h-1 w-1 rounded-full bg-white/80" />
      <div className="pointer-events-none absolute left-14 bottom-2 h-1 w-1 rounded-full bg-amber-200/80" />

      <div className="relative flex items-center gap-2">
        <svg viewBox="0 0 112 58" className="h-12 w-24 shrink-0 drop-shadow-[0_4px_10px_rgba(255,196,0,0.45)]" aria-hidden="true">
          <defs>
            <linearGradient id="goldGradVip" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fff7a8" />
              <stop offset="48%" stopColor="#ffd11a" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>
          {/* Left wreath arc */}
          <path d="M24 46 C10 38, 10 18, 26 10" fill="none" stroke="url(#goldGradVip)" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M18 42 L11 36 M15 33 L7 29 M16 24 L9 18 M21 15 L17 9" stroke="url(#goldGradVip)" strokeWidth="3" strokeLinecap="round" />
          {/* Right wreath arc */}
          <path d="M88 46 C102 38, 102 18, 86 10" fill="none" stroke="url(#goldGradVip)" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M94 42 L101 36 M97 33 L105 29 M96 24 L103 18 M91 15 L95 9" stroke="url(#goldGradVip)" strokeWidth="3" strokeLinecap="round" />
          {/* Crown */}
          <path d="M39 20 L35 7 L49 14 L56 3 L63 14 L77 7 L73 20 Z" fill="url(#goldGradVip)" stroke="#92400e" strokeWidth="1" strokeLinejoin="round" />
          {/* VIP Text */}
          <text x="56" y="46" textAnchor="middle" fill="url(#goldGradVip)" fontSize="27" fontWeight="900" fontFamily="Outfit, sans-serif" letterSpacing="1.5" stroke="#78350f" strokeWidth="0.6">
            VIP
          </text>
          {/* Ribbon underline */}
          <path d="M27 50 Q56 56 85 50" fill="none" stroke="url(#goldGradVip)" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
        {vipLevel > 0 && (
          <div className="hidden sm:block text-white">
            <p className="text-xs font-medium text-amber-200 leading-tight">Active Tier</p>
            <p className="font-display text-sm font-bold leading-tight">VIP {vipLevel}</p>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onUpgrade();
        }}
        className="gold-btn-glossy relative flex items-center gap-0.5 rounded-full px-3.5 py-2 text-xs sm:text-sm font-extrabold text-[#2b0c59] whitespace-nowrap shrink-0 cursor-pointer"
      >
        <span>{vipLevel > 0 ? `VIP ${vipLevel} · Upgrade` : 'Upgrade Now'}</span>
        <ChevronRight className="h-4 w-4 stroke-[2.8]" />
      </button>
    </div>
  );
}

export function GiftBoxGraphic({ className = 'h-16 w-16' }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 86" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="boxRed" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ff5f6d" />
          <stop offset="100%" stopColor="#b91c1c" />
        </linearGradient>
        <linearGradient id="ribbonGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff38a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
        <linearGradient id="coinGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff49a" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      {/* Coins around gift */}
      <ellipse cx="18" cy="66" rx="11" ry="11" fill="url(#coinGold)" stroke="#92400e" strokeWidth="1.2" />
      <text x="18" y="70" textAnchor="middle" fill="#92400e" fontSize="11" fontWeight="900">₹</text>
      <ellipse cx="81" cy="69" rx="10" ry="10" fill="url(#coinGold)" stroke="#92400e" strokeWidth="1.2" />
      <text x="81" y="73" textAnchor="middle" fill="#92400e" fontSize="10" fontWeight="900">₹</text>
      {/* Box body */}
      <rect x="24" y="36" width="48" height="38" rx="5" fill="url(#boxRed)" />
      <rect x="43" y="36" width="10" height="38" fill="url(#ribbonGold)" />
      {/* Box lid */}
      <rect x="20" y="24" width="56" height="14" rx="4" fill="#ef4444" stroke="#991b1b" strokeWidth="1" />
      <rect x="43" y="24" width="10" height="14" fill="url(#ribbonGold)" />
      {/* Bow */}
      <path d="M48 24 C34 8, 22 20, 42 24 Z" fill="url(#ribbonGold)" stroke="#b45309" strokeWidth="1" />
      <path d="M48 24 C62 8, 74 20, 54 24 Z" fill="url(#ribbonGold)" stroke="#b45309" strokeWidth="1" />
      <circle cx="48" cy="24" r="4.5" fill="#fde047" stroke="#b45309" strokeWidth="1" />
    </svg>
  );
}

export function GoldTrophyGraphic({ className = 'h-20 w-20' }: { className?: string }) {
  return (
    <svg viewBox="0 0 110 92" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="trophyGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff7a8" />
          <stop offset="50%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      {/* Wreath left/right */}
      <path d="M27 72 C11 58, 12 31, 29 19" fill="none" stroke="url(#trophyGold)" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M83 72 C99 58, 98 31, 81 19" fill="none" stroke="url(#trophyGold)" strokeWidth="3.2" strokeLinecap="round" />
      {/* Cup handles */}
      <path d="M35 23 C18 23, 18 48, 38 48" fill="none" stroke="url(#trophyGold)" strokeWidth="5" />
      <path d="M75 23 C92 23, 92 48, 72 48" fill="none" stroke="url(#trophyGold)" strokeWidth="5" />
      {/* Cup body */}
      <path d="M33 16 H77 V38 C77 54, 65 62, 55 62 C45 62, 33 54, 33 38 Z" fill="url(#trophyGold)" stroke="#92400e" strokeWidth="1.4" />
      <rect x="49" y="62" width="12" height="12" fill="url(#trophyGold)" />
      <rect x="37" y="73" width="36" height="9" rx="3" fill="url(#trophyGold)" stroke="#92400e" strokeWidth="1.2" />
      <rect x="42" y="21" width="7" height="22" rx="3.5" fill="rgba(255,255,255,0.45)" />
    </svg>
  );
}

export function MedalBadge({ level }: { level: 1 | 2 | 3 }) {
  const palette =
    level === 1
      ? { ring: '#f59e0b', fill: '#fde047', text: '#92400e', ribbon: '#dc2626' }
      : level === 2
        ? { ring: '#64748b', fill: '#e2e8f0', text: '#334155', ribbon: '#2563eb' }
        : { ring: '#b45309', fill: '#fdba74', text: '#7c2d12', ribbon: '#ea580c' };

  return (
    <svg viewBox="0 0 64 72" className="h-14 w-12 shrink-0" aria-hidden="true">
      <path d="M22 46 L14 68 L27 61 L31 68 L34 47 Z" fill={palette.ribbon} />
      <path d="M42 46 L50 68 L37 61 L33 68 L30 47 Z" fill={palette.ribbon} opacity="0.88" />
      <circle cx="32" cy="30" r="24" fill={palette.ring} />
      <circle cx="32" cy="30" r="19" fill={palette.fill} stroke="rgba(255,255,255,0.75)" strokeWidth="2" />
      <text x="32" y="38" textAnchor="middle" fill={palette.text} fontSize="24" fontWeight="900" fontFamily="Outfit, sans-serif">
        {level}
      </text>
    </svg>
  );
}

export function MiniSpinIcon() {
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14 drop-shadow-md" aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="#facc15" stroke="#b45309" strokeWidth="2.5" />
      <path d="M32 32 L32 8 A24 24 0 0 1 56 32 Z" fill="#7c22f7" />
      <path d="M32 32 L56 32 A24 24 0 0 1 32 56 Z" fill="#0ea5e9" />
      <path d="M32 32 L32 56 A24 24 0 0 1 8 32 Z" fill="#f43f5e" />
      <path d="M32 32 L8 32 A24 24 0 0 1 32 8 Z" fill="#10b981" />
      <path d="M32 32 L15 15 A24 24 0 0 1 32 8 Z" fill="#facc15" opacity="0.9" />
      <path d="M32 32 L49 49 A24 24 0 0 1 32 56 Z" fill="#a855f7" opacity="0.9" />
      <circle cx="32" cy="32" r="9" fill="#fde047" stroke="#92400e" strokeWidth="2" />
      <circle cx="32" cy="32" r="4" fill="#ffffff" />
      <path d="M32 2 L27 11 H37 Z" fill="#ef4444" stroke="#ffffff" strokeWidth="1" />
    </svg>
  );
}

export function UpiLogoMark() {
  return (
    <div className="flex h-11 w-16 shrink-0 items-center justify-center rounded-xl bg-white px-1 border border-purple-100">
      <span className="font-display text-lg font-black italic tracking-tight text-[#1e1b4b]">UPI</span>
      <svg viewBox="0 0 12 20" className="h-5 w-3 -ml-0.5" aria-hidden="true">
        <path d="M1 2 L9 10 L1 18 Z" fill="#f97316" />
        <path d="M4 2 L12 10 L4 18 Z" fill="#15803d" opacity="0.9" />
      </svg>
    </div>
  );
}

export function PaytmLogoMark() {
  return (
    <div className="flex h-11 w-16 shrink-0 items-center justify-center rounded-xl bg-white px-1 border border-purple-100">
      <span className="font-display text-[15px] font-black tracking-tight">
        <span className="text-[#002970]">Pay</span>
        <span className="text-[#00baf2]">tm</span>
      </span>
    </div>
  );
}

export function GPayAppIcon({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const dim = size === 'sm' ? 'h-5 w-5 rounded-md' : 'h-9 w-9 rounded-xl';
  const svgDim = size === 'sm' ? 'h-3.5 w-3.5' : 'h-5 w-5';
  return (
    <span className={`inline-flex ${dim} shrink-0 items-center justify-center bg-white border border-purple-100 shadow-sm`}>
      <svg viewBox="0 0 24 24" className={svgDim} aria-hidden="true">
        <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.2-1.5 3.6-5.5 3.6-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 2.9 14.6 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-1.8H12z" />
        <path fill="#4285F4" d="M21.4 10.4c.1.5.2 1.1.2 1.8 0 5.7-3.8 9.8-9.6 9.8v-4.3c4 0 5.3-2.4 5.5-3.6H12v-3.9h9.4z" />
        <path fill="#FBBC05" d="M6 12c0-.7.1-1.4.4-2L3.3 7.6C2.5 9 2 10.5 2 12s.5 3 1.3 4.4L6.4 14c-.3-.6-.4-1.3-.4-2z" />
        <path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.7-5.6-4.1L3.3 16.4C4.9 19.7 8.2 22 12 22z" />
      </svg>
    </span>
  );
}

export function PhonePeAppIcon({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const dim = size === 'sm' ? 'h-5 w-5 rounded-md text-[10px]' : 'h-9 w-9 rounded-xl text-base';
  return (
    <span className={`inline-flex ${dim} shrink-0 items-center justify-center bg-[#5f259f] text-white font-display font-black shadow-sm`}>
      पे
    </span>
  );
}

export function PaytmAppIcon({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const dim = size === 'sm' ? 'h-5 w-5 rounded-md text-[7px]' : 'h-9 w-9 rounded-xl text-[9px]';
  return (
    <span className={`inline-flex ${dim} shrink-0 items-center justify-center bg-[#e6f7fd] border border-[#b6e8fa] font-display font-black tracking-tighter shadow-sm`}>
      <span className="text-[#002970]">P</span>
      <span className="text-[#00baf2]">tm</span>
    </span>
  );
}

export function BhimUpiAppIcon({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const dim = size === 'sm' ? 'h-5 w-5 rounded-md' : 'h-9 w-9 rounded-xl';
  const svgDim = size === 'sm' ? 'h-3.5 w-3.5' : 'h-5 w-5';
  return (
    <span className={`inline-flex ${dim} shrink-0 items-center justify-center bg-[#f8f5ff] border border-purple-200 shadow-sm`}>
      <svg viewBox="0 0 20 20" className={svgDim} aria-hidden="true">
        <path d="M3 2 L13 10 L3 18 Z" fill="#f97316" />
        <path d="M8 2 L18 10 L8 18 Z" fill="#15803d" opacity="0.92" />
      </svg>
    </span>
  );
}

export function TaskClipboardGraphic() {
  return (
    <svg viewBox="0 0 64 72" className="h-14 w-12 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="clipBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#5b21b6" />
        </linearGradient>
      </defs>
      {/* Little crown on top */}
      <path d="M16 12 L13 4 L22 9 L26 2 L30 9 L39 4 L36 12 Z" fill="#facc15" stroke="#b45309" strokeWidth="1" transform="rotate(-12 26 8)" />
      {/* Board */}
      <rect x="8" y="14" width="44" height="52" rx="8" fill="url(#clipBody)" />
      <rect x="14" y="21" width="32" height="39" rx="4" fill="#ffffff" />
      <rect x="20" y="10" width="20" height="8" rx="4" fill="#4c1d95" />
      {/* Check lines */}
      <path d="M19 31 L22 34 L27 28" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="30" y="30" width="12" height="3" rx="1.5" fill="#cbd5e1" />
      <path d="M19 41 L22 44 L27 38" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="30" y="40" width="12" height="3" rx="1.5" fill="#cbd5e1" />
      <path d="M19 51 L22 54 L27 48" fill="none" stroke="#7c3aed" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="30" y="50" width="10" height="3" rx="1.5" fill="#cbd5e1" />
      {/* Clock badge */}
      <circle cx="49" cy="56" r="10" fill="#fb923c" stroke="#ffffff" strokeWidth="2" />
      <path d="M49 51 V56 L53 58" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
