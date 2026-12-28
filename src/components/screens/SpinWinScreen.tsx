import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Diamond,
  Gift,
  History,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react';
import { AppState, RouteId, SpinSlice } from '../../types';
import { formatINR } from '../../data/initialData';
import { GoldTrophyGraphic } from '../Graphics';
import { PageHeader } from '../Layout';
import { playTick, playWinChime } from '../../utils/sound';

function pickWeightedSliceIndex(slices: SpinSlice[]): number {
  if (slices.length === 0) return 0;
  const total = slices.reduce((acc, s) => acc + Math.max(0, s.weight), 0);
  if (total <= 0) return Math.floor(Math.random() * slices.length);
  let r = Math.random() * total;
  for (let i = 0; i < slices.length; i += 1) {
    r -= Math.max(0, slices[i].weight);
    if (r <= 0) return i;
  }
  return 0;
}

function slicePath(cx: number, cy: number, radius: number, startDeg: number, endDeg: number): string {
  const startRad = ((startDeg - 90) * Math.PI) / 180;
  const endRad = ((endDeg - 90) * Math.PI) / 180;
  const x1 = cx + radius * Math.cos(startRad);
  const y1 = cy + radius * Math.sin(startRad);
  const x2 = cx + radius * Math.cos(endRad);
  const y2 = cy + radius * Math.sin(endRad);
  return `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2} Z`;
}

function SparkleStar({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path
        d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z"
        fill="#fff7a8"
      />
    </svg>
  );
}

const CONFETTI_COLORS = [
  '#ffe135',
  '#ff6bd6',
  '#4ade80',
  '#38bdf8',
  '#fb923c',
  '#c084fc',
  '#fef08a',
  '#ffffff',
];

export function SpinWinScreen({
  state,
  onNavigate,
  onSupport,
  onRecordSpinWin,
  onWatchAdBonusSpin,
}: {
  state: AppState;
  onNavigate: (route: RouteId) => void;
  onSupport: () => void;
  onRecordSpinWin: (slice: SpinSlice) => void;
  onWatchAdBonusSpin: () => void;
}) {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [wonSlice, setWonSlice] = useState<SpinSlice | null>(null);
  const tickTimersRef = useRef<number[]>([]);
  const finishTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      tickTimersRef.current.forEach((id) => window.clearTimeout(id));
      if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
    };
  }, []);

  const bulbs = useMemo(() => {
    const count = 24;
    return Array.from({ length: count }, (_, idx) => {
      const deg = (idx * 360) / count;
      const rad = ((deg - 90) * Math.PI) / 180;
      return {
        idx,
        x: 150 + 137.5 * Math.cos(rad),
        y: 150 + 137.5 * Math.sin(rad),
      };
    });
  }, []);

  const studs = useMemo(() => {
    const count = Math.max(1, state.spinSlices.length);
    return Array.from({ length: count }, (_, idx) => {
      const deg = (idx * 360) / count;
      const rad = ((deg - 90) * Math.PI) / 180;
      return {
        idx,
        x: 150 + 123 * Math.cos(rad),
        y: 150 + 123 * Math.sin(rad),
      };
    });
  }, [state.spinSlices.length]);

  const confettiPieces = useMemo(() => {
    return Array.from({ length: 28 }, (_, i) => ({
      id: i,
      left: `${6 + ((i * 3.3) % 88)}%`,
      delay: `${(i % 7) * 0.11}s`,
      duration: `${1.8 + (i % 5) * 0.25}s`,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      size: i % 3 === 0 ? 'h-3 w-3 rounded-full' : 'h-2.5 w-4 rounded-sm',
    }));
  }, []);

  const slices = state.spinSlices;
  const sliceCount = Math.max(1, slices.length);
  const sliceAngle = 360 / sliceCount;

  const handleSpin = () => {
    if (spinning || state.spinsLeft <= 0 || slices.length === 0) return;
    const winningIdx = pickWeightedSliceIndex(slices);
    const slice = slices[winningIdx];

    // Slice center sits at winningIdx * sliceAngle + sliceAngle / 2 clockwise from top
    const targetMod = (360 - (winningIdx * sliceAngle + sliceAngle / 2)) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    let delta = targetMod - currentMod;
    if (delta < 0) delta += 360;
    const nextRotation = rotation + 360 * 6 + delta;

    setSpinning(true);
    setRotation(nextRotation);

    // Decelerating tick schedule matching wheel easing curve
    tickTimersRef.current.forEach((id) => window.clearTimeout(id));
    tickTimersRef.current = [];
    let elapsed = 80;
    let gap = 75;
    while (elapsed < 4250) {
      const id = window.setTimeout(() => {
        playTick(state.settings.soundEffects);
      }, elapsed);
      tickTimersRef.current.push(id);
      elapsed += gap;
      gap = Math.min(340, gap * 1.11);
    }

    if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
    finishTimerRef.current = window.setTimeout(() => {
      setSpinning(false);
      setWonSlice(slice);
      playWinChime(state.settings.soundEffects);
      onRecordSpinWin(slice);
    }, 4600);
  };

  return (
    <div className="pb-8 purple-hero-bg min-h-screen lg:min-h-[calc(100vh-2rem)] lg:rounded-3xl text-white overflow-hidden">
      <PageHeader
        title="Spin & Win"
        onBack={() => onNavigate('home')}
        onSupport={onSupport}
      />

      <div className="p-3 lg:p-6 space-y-4">
        {/* Top Balance Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="purple-card-glossy flex items-center gap-3 rounded-2xl p-3.5 border border-purple-300/35">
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

          <div className="purple-card-glossy flex items-center gap-3 rounded-2xl p-3.5 border border-amber-300/45 shadow-[0_0_24px_-6px_rgba(255,215,0,0.45)]">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-300/20 border border-amber-200/40">
              <Gift className="h-6 w-6 text-amber-200" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-purple-100 truncate">Spin Earnings</p>
              <p className="font-display text-lg sm:text-xl font-extrabold tabular-nums truncate text-gold-gradient">
                {formatINR(state.spinEarnings)}
              </p>
            </div>
          </div>
        </div>

        {/* Desktop 2-column split */}
        <div className="space-y-4 lg:grid lg:grid-cols-12 lg:gap-6 lg:space-y-0 lg:items-center">
          {/* Wheel Showcase */}
          <div className="lg:col-span-7 flex flex-col items-center">
            <div className="relative flex items-center justify-center w-full max-w-[356px] aspect-square my-1">
              {/* Rotating Golden Sunburst Rays */}
              <div
                className={`pointer-events-none absolute -inset-4 rounded-full opacity-55 ${
                  spinning ? 'animate-sunburst-fast' : 'animate-sunburst'
                }`}
                style={{
                  background:
                    'repeating-conic-gradient(from 0deg, rgba(255,224,71,0.34) 0deg 10deg, transparent 10deg 24deg)',
                  WebkitMaskImage:
                    'radial-gradient(circle, rgba(0,0,0,0.95) 28%, rgba(0,0,0,0.5) 56%, transparent 72%)',
                  maskImage:
                    'radial-gradient(circle, rgba(0,0,0,0.95) 28%, rgba(0,0,0,0.5) 56%, transparent 72%)',
                }}
              />

              {/* Pulsing Outer Halo Aura */}
              <div className="animate-halo-pulse pointer-events-none absolute inset-1 rounded-full bg-[radial-gradient(circle,rgba(255,215,0,0.62)_0%,rgba(192,132,252,0.42)_52%,transparent_73%)]" />

              {/* Twinkling Sparkles */}
              <SparkleStar className="animate-sparkle pointer-events-none absolute left-4 top-2 h-6 w-6 drop-shadow-[0_0_8px_#fff59e]" />
              <SparkleStar
                className="animate-sparkle pointer-events-none absolute right-5 top-1 h-7 w-7 drop-shadow-[0_0_10px_#ffe135]"
                style={{ animationDelay: '0.7s' }}
              />
              <SparkleStar
                className="animate-sparkle pointer-events-none absolute -left-1 top-1/2 h-5 w-5 drop-shadow-[0_0_8px_#fff59e]"
                style={{ animationDelay: '1.2s' }}
              />
              <SparkleStar
                className="animate-sparkle pointer-events-none absolute right-0 top-1/2 h-6 w-6 drop-shadow-[0_0_10px_#ffe135]"
                style={{ animationDelay: '0.4s' }}
              />
              <SparkleStar
                className="animate-sparkle pointer-events-none absolute left-8 bottom-3 h-5 w-5 drop-shadow-[0_0_8px_#fff59e]"
                style={{ animationDelay: '1.6s' }}
              />
              <SparkleStar
                className="animate-sparkle pointer-events-none absolute right-7 bottom-2 h-7 w-7 drop-shadow-[0_0_10px_#ffe135]"
                style={{ animationDelay: '0.95s' }}
              />

              {/* Decorative Floating Glossy ₹ Coins */}
              <div className="animate-float-coin pointer-events-none absolute left-0 top-10 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-yellow-100 via-yellow-300 to-amber-500 border-2 border-amber-700 font-display font-black text-amber-900 text-base shadow-[0_6px_18px_rgba(255,215,0,0.55)]">
                ₹
              </div>
              <div
                className="animate-float-coin pointer-events-none absolute right-1 top-12 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-yellow-100 via-yellow-300 to-amber-500 border-2 border-amber-700 font-display font-black text-amber-900 text-sm shadow-[0_6px_18px_rgba(255,215,0,0.55)]"
                style={{ animationDelay: '0.8s' }}
              >
                ₹
              </div>
              <div
                className="animate-float-coin pointer-events-none absolute left-1 bottom-12 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-yellow-100 via-yellow-300 to-amber-500 border-2 border-amber-700 font-display font-black text-amber-900 text-sm shadow-[0_6px_18px_rgba(255,215,0,0.55)]"
                style={{ animationDelay: '1.4s' }}
              >
                ₹
              </div>
              <div
                className="animate-float-coin pointer-events-none absolute right-0 bottom-14 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-yellow-100 via-yellow-300 to-amber-500 border-2 border-amber-700 font-display font-black text-amber-900 text-base shadow-[0_6px_18px_rgba(255,215,0,0.55)]"
                style={{ animationDelay: '2.1s' }}
              >
                ₹
              </div>

              {/* Glossy Ruby & Gold Pointer Marker at Top */}
              <div
                className={`absolute -top-2 z-20 drop-shadow-[0_6px_12px_rgba(0,0,0,0.6)] ${
                  spinning ? 'animate-pointer-kick' : ''
                }`}
              >
                <svg viewBox="0 0 44 52" className="h-12 w-11" aria-hidden="true">
                  <defs>
                    <linearGradient id="pointerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#ff6b6b" />
                      <stop offset="48%" stopColor="#dc2626" />
                      <stop offset="100%" stopColor="#7f1d1d" />
                    </linearGradient>
                    <radialGradient id="pointerGem" cx="35%" cy="30%" r="70%">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="40%" stopColor="#fef08a" />
                      <stop offset="100%" stopColor="#f59e0b" />
                    </radialGradient>
                  </defs>
                  <path
                    d="M22 49 L5 19 A17 17 0 1 1 39 19 Z"
                    fill="url(#pointerGrad)"
                    stroke="#fef08a"
                    strokeWidth="2.8"
                  />
                  <circle cx="22" cy="18" r="6.5" fill="url(#pointerGem)" stroke="#b45309" strokeWidth="1.2" />
                </svg>
              </div>

              {/* Outer Marquee Gold Bezel & Jewel Wheel */}
              <svg
                viewBox="0 0 300 300"
                className="relative z-10 w-full h-full drop-shadow-[0_18px_36px_rgba(16,0,50,0.72)]"
              >
                <defs>
                  <linearGradient id="rimGold" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fff9c4" />
                    <stop offset="28%" stopColor="#fde047" />
                    <stop offset="56%" stopColor="#f59e0b" />
                    <stop offset="82%" stopColor="#fef08a" />
                    <stop offset="100%" stopColor="#92400e" />
                  </linearGradient>
                  <linearGradient id="innerRimGold" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#92400e" />
                    <stop offset="50%" stopColor="#fef08a" />
                    <stop offset="100%" stopColor="#b45309" />
                  </linearGradient>
                  <radialGradient id="hubGold" cx="38%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="25%" stopColor="#fff59e" />
                    <stop offset="62%" stopColor="#facc15" />
                    <stop offset="100%" stopColor="#b45309" />
                  </radialGradient>
                  <radialGradient id="sliceSheen" cx="50%" cy="22%" r="78%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.34)" />
                    <stop offset="50%" stopColor="rgba(255,255,255,0.06)" />
                    <stop offset="100%" stopColor="rgba(0,0,0,0.18)" />
                  </radialGradient>
                  <linearGradient id="glassDome" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.42)" />
                    <stop offset="42%" stopColor="rgba(255,255,255,0.06)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                  </linearGradient>
                  <filter id="bulbGlow" x="-80%" y="-80%" width="260%" height="260%">
                    <feGaussianBlur stdDeviation="2.1" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <filter id="textShadow" x="-30%" y="-30%" width="160%" height="160%">
                    <feDropShadow dx="0" dy="1.4" stdDeviation="1.1" floodColor="#18023b" floodOpacity="0.85" />
                  </filter>
                </defs>

                {/* Outer multi-bevel gold frame */}
                <circle cx="150" cy="150" r="148" fill="url(#rimGold)" stroke="#78350f" strokeWidth="2" />
                <circle cx="150" cy="150" r="141" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.2" />
                <circle cx="150" cy="150" r="133" fill="#2c0270" stroke="url(#innerRimGold)" strokeWidth="2.5" />
                <circle cx="150" cy="150" r="127" fill="url(#innerRimGold)" />
                <circle cx="150" cy="150" r="124" fill="#220256" />

                {/* Rotating Slices Group */}
                <g
                  style={{
                    transform: `rotate(${rotation}deg)`,
                    transformOrigin: '150px 150px',
                    transition: spinning
                      ? 'transform 4.5s cubic-bezier(0.12, 0.88, 0.16, 1)'
                      : 'none',
                  }}
                >
                  {slices.map((slice, i) => {
                    const startDeg = i * sliceAngle;
                    const endDeg = startDeg + sliceAngle;
                    const midDeg = startDeg + sliceAngle / 2;
                    return (
                      <g key={slice.id}>
                        <path
                          d={slicePath(150, 150, 123, startDeg, endDeg)}
                          fill={slice.color}
                          stroke="#fde047"
                          strokeWidth="2.2"
                        />
                        <path
                          d={slicePath(150, 150, 123, startDeg, endDeg)}
                          fill="url(#sliceSheen)"
                          pointerEvents="none"
                        />
                        <g transform={`rotate(${midDeg} 150 150)`} filter="url(#textShadow)">
                          <text
                            x="150"
                            y="63"
                            textAnchor="middle"
                            fill="#fff59e"
                            fontSize="16"
                            fontFamily="Outfit, sans-serif"
                          >
                            {slice.icon === 'diamond' ? '◆' : slice.icon === 'gift' ? '🎁' : '✦'}
                          </text>
                          <text
                            x="150"
                            y="92"
                            textAnchor="middle"
                            fill="#ffffff"
                            fontSize="18"
                            fontWeight="900"
                            fontFamily="Outfit, sans-serif"
                          >
                            {slice.label}
                          </text>
                        </g>
                      </g>
                    );
                  })}

                  {/* Metallic rim peg studs at each slice boundary */}
                  {studs.map((st) => (
                    <circle
                      key={st.idx}
                      cx={st.x}
                      cy={st.y}
                      r="3.2"
                      fill="#fff7a8"
                      stroke="#92400e"
                      strokeWidth="1"
                    />
                  ))}
                </g>

                {/* Glossy Glass Dome Reflection across Top Half */}
                <path
                  d="M 38 148 A 112 112 0 0 1 262 148 Q 150 112 38 148 Z"
                  fill="url(#glassDome)"
                  pointerEvents="none"
                />

                {/* 24 Glowing Chasing Marquee LED Bulbs */}
                {bulbs.map((b) => (
                  <circle
                    key={b.idx}
                    cx={b.x}
                    cy={b.y}
                    r={b.idx % 2 === 0 ? '4.1' : '3.3'}
                    fill={b.idx % 2 === 0 ? '#ffffff' : '#fde047'}
                    filter="url(#bulbGlow)"
                    className={
                      spinning
                        ? 'wheel-bulb-chase'
                        : b.idx % 2 === 0
                          ? 'wheel-bulb-even'
                          : 'wheel-bulb-odd'
                    }
                    style={
                      spinning
                        ? { animationDelay: `${(b.idx * 0.035).toFixed(3)}s` }
                        : undefined
                    }
                  />
                ))}

                {/* Center 3D Glowing SPIN Hub */}
                <g
                  className={`cursor-pointer ${
                    !spinning && state.spinsLeft > 0 ? 'animate-hub-glow' : ''
                  }`}
                  onClick={handleSpin}
                >
                  <circle cx="150" cy="150" r="42" fill="url(#rimGold)" stroke="#92400e" strokeWidth="1.5" />
                  <circle cx="150" cy="150" r="36" fill="url(#hubGold)" stroke="#ffffff" strokeWidth="2.8" />
                  <ellipse cx="150" cy="134" rx="22" ry="9" fill="rgba(255,255,255,0.52)" pointerEvents="none" />
                </g>
                <text
                  x="150"
                  y="156"
                  textAnchor="middle"
                  fill="#2b0c59"
                  fontSize="18"
                  fontWeight="900"
                  fontFamily="Outfit, sans-serif"
                  className="pointer-events-none select-none"
                >
                  {spinning ? '•••' : 'SPIN'}
                </text>
              </svg>
            </div>

            {/* Banner pill */}
            <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#35058a]/90 border border-amber-300/45 px-4 py-1.5 text-xs sm:text-sm font-bold text-white shadow-[0_6px_18px_rgba(0,0,0,0.3)]">
              <Sparkles className="h-4 w-4 text-amber-300 shrink-0" />
              <span>
                Spin Now &amp; Win Instant Cash ·{' '}
                <strong className="text-amber-300">{state.spinsLeft} left</strong>
              </span>
            </div>

            {/* Main Shimmering Gold CTA Button */}
            <div className="w-full max-w-xs mt-3 space-y-2">
              <button
                type="button"
                disabled={spinning || state.spinsLeft <= 0}
                onClick={handleSpin}
                className="gold-btn-glossy btn-shimmer w-full rounded-full py-3.5 text-lg font-display font-black text-[#2b0c59] shadow-[0_10px_28px_-4px_rgba(250,204,21,0.7)] border border-yellow-200/80 disabled:opacity-55 disabled:cursor-not-allowed transition cursor-pointer"
              >
                {spinning
                  ? '✨ Spinning Luck...'
                  : state.spinsLeft > 0
                    ? 'Spin Now'
                    : 'No Spins Left'}
              </button>

              {state.spinsLeft === 0 && (
                <button
                  type="button"
                  onClick={onWatchAdBonusSpin}
                  className="w-full rounded-full bg-white/15 border border-amber-200/50 py-2.5 text-xs font-extrabold text-amber-200 hover:bg-white/25 transition cursor-pointer"
                >
                  🎁 Claim 1 Daily Bonus Spin
                </button>
              )}
            </div>
          </div>

          {/* Right column: How It Works + Reward History */}
          <div className="lg:col-span-5 space-y-4">
            {/* How It Works Card */}
            <div className="rounded-2xl bg-[#3c0994]/90 border border-purple-300/45 p-4 shadow-lg">
              <h2 className="font-display text-lg font-extrabold text-white text-center mb-3">
                How It Works?
              </h2>
              <div className="flex items-center justify-between gap-2">
                <ul className="space-y-2.5 text-xs sm:text-sm font-semibold text-purple-50">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 fill-[#22c55e] text-white shrink-0" />
                    <span>Click on Spin Button</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 fill-[#22c55e] text-white shrink-0" />
                    <span>Spin the Wheel</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 fill-[#22c55e] text-white shrink-0" />
                    <span>Win Rewards Instantly</span>
                  </li>
                </ul>
                <GoldTrophyGraphic className="h-20 w-24 shrink-0" />
              </div>
            </div>

            {/* Reward History Card */}
            <div className="rounded-2xl bg-white text-[#1f0647] p-4 shadow-lg border border-purple-200">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <History className="h-5 w-5 text-[#5b0ee3]" />
                  <h3 className="font-display text-base font-extrabold">Reward History</h3>
                </div>
                <span className="text-xs font-bold text-purple-700 tabular-nums">
                  {state.spinHistory.length} spins
                </span>
              </div>

              {state.spinHistory.length === 0 ? (
                <div className="rounded-xl bg-purple-50 py-6 px-3 text-center">
                  <Diamond className="mx-auto h-7 w-7 text-purple-400 mb-1.5" />
                  <p className="text-xs font-semibold text-purple-900">No rewards yet</p>
                  <p className="text-[11px] text-purple-700/80 mt-0.5">
                    Tap &ldquo;Spin Now&rdquo; to unlock your first prize!
                  </p>
                </div>
              ) : (
                <ul className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {state.spinHistory.map((rec) => (
                    <li
                      key={rec.id}
                      className="flex items-center justify-between rounded-xl bg-purple-50 px-3 py-2 border border-purple-100"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg purple-card-glossy text-amber-300">
                          <Sparkles className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#1f0647] truncate">Lucky Spin Prize</p>
                          <p className="text-[10px] text-purple-700 truncate">{rec.timestamp}</p>
                        </div>
                      </div>
                      <span className="font-display text-sm font-black text-emerald-700 tabular-nums shrink-0">
                        +{formatINR(rec.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sparkling Confetti Win Celebration Modal */}
      {wonSlice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-hidden"
          onClick={() => setWonSlice(null)}
        >
          {/* Confetti Shower */}
          <div className="pointer-events-none fixed inset-0 overflow-hidden">
            {confettiPieces.map((piece) => (
              <span
                key={piece.id}
                className={`animate-confetti absolute -top-4 ${piece.size}`}
                style={{
                  left: piece.left,
                  backgroundColor: piece.color,
                  animationDelay: piece.delay,
                  animationDuration: piece.duration,
                  boxShadow: `0 0 8px ${piece.color}`,
                }}
              />
            ))}
          </div>

          <div
            className="animate-sheet-up relative w-full max-w-xs overflow-hidden rounded-3xl purple-hero-bg p-6 text-center text-white border-2 border-yellow-300 shadow-[0_0_50px_-4px_rgba(250,204,21,0.65)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Rotating Sunburst behind Trophy */}
            <div
              className="animate-sunburst-fast pointer-events-none absolute -top-12 left-1/2 -ml-32 h-64 w-64 rounded-full opacity-45"
              style={{
                background:
                  'repeating-conic-gradient(from 0deg, rgba(255,224,71,0.5) 0deg 14deg, transparent 14deg 30deg)',
                WebkitMaskImage:
                  'radial-gradient(circle, rgba(0,0,0,1) 20%, transparent 70%)',
                maskImage:
                  'radial-gradient(circle, rgba(0,0,0,1) 20%, transparent 70%)',
              }}
            />

            <button
              type="button"
              onClick={() => setWonSlice(null)}
              aria-label="Close reward popup"
              className="absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative z-10">
              <GoldTrophyGraphic className="mx-auto h-24 w-28 mb-1 drop-shadow-[0_0_18px_rgba(255,224,71,0.75)]" />
              <p className="text-xs font-extrabold uppercase tracking-widest text-amber-200">
                ✨ Congratulations! ✨
              </p>
              <h3 className="animate-prize-pop font-display text-4xl font-black text-gold-gradient mt-1 tabular-nums drop-shadow">
                {formatINR(wonSlice.amount)}
              </h3>
              <p className="text-xs font-semibold text-purple-100 mt-1.5">
                Instant Win! Added to your Spin Earnings &amp; Recharge Balance.
              </p>
              <button
                type="button"
                onClick={() => setWonSlice(null)}
                className="gold-btn-glossy btn-shimmer mt-5 w-full rounded-full py-3 text-sm font-extrabold text-[#2b0c59] border border-yellow-200/80 cursor-pointer"
              >
                Awesome, Collect Reward
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
