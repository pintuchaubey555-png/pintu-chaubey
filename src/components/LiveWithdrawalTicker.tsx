import React, { useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { formatINR } from '../data/initialData';

interface LivePayoutItem {
  id: number;
  name: string;
  amount: number;
  method: 'UPI' | 'PhonePe' | 'GPay' | 'Paytm' | 'Bank';
  secondsAgo: number;
}

const NAMES = [
  'Rahul Sharma',
  'Priya Kumari',
  'Vikash Maurya',
  'Anjali Patel',
  'Rohit Tiwari',
  'Sandeep Yadav',
  'Neha Gupta',
  'Amit Dubey',
  'Deepak Rajpoot',
  'Pooja Verma',
  'Suresh Bind',
  'Kavita Nishad',
  'Manish Chauhan',
  'Rinki Singh',
  'Karan Jaiswal',
  'Sunita Lodhi',
  'Arjun Harijan',
  'Ramesh Kushwaha',
  'Divya Mishra',
  'Nitin Pandey',
  'Swati Rai',
  'Gaurav Thakur',
  'Meera Agarwal',
  'Pankaj Dwivedi',
  'Alok Gautam',
  'Sneha Vishwakarma',
  'Vivek Bhatt',
  'Komal Srivastava',
  'Raju Pal',
  'Seema Chaubey',
  'Ajay Nishad',
  'Kiran Devi',
];

const AMOUNTS = [
  320, 480, 560, 740, 890, 1050, 1250, 1420, 1680, 1950,
  2100, 2450, 2800, 3150, 3600, 4200, 4750, 5200, 650, 1120,
  1540, 2290, 3840, 920, 1780, 2650,
];

const METHODS: LivePayoutItem['method'][] = ['PhonePe', 'GPay', 'Paytm', 'UPI', 'Bank'];

function randomItem(id: number, secondsAgo: number): LivePayoutItem {
  const name = NAMES[Math.floor(Math.random() * NAMES.length)];
  const amount = AMOUNTS[Math.floor(Math.random() * AMOUNTS.length)];
  const method = METHODS[Math.floor(Math.random() * METHODS.length)];
  return { id, name, amount, method, secondsAgo };
}

function buildInitialFeed(count: number): LivePayoutItem[] {
  const used = new Set<string>();
  const items: LivePayoutItem[] = [];
  for (let i = 0; i < count; i += 1) {
    let candidate = randomItem(i + 1, i * 9 + 2);
    while (used.has(candidate.name) && used.size < NAMES.length) {
      candidate = randomItem(i + 1, i * 9 + 2);
    }
    used.add(candidate.name);
    items.push(candidate);
  }
  return items;
}

function formatAge(seconds: number): string {
  if (seconds <= 3) return 'Just now';
  if (seconds < 60) return `${seconds}s ago`;
  const mins = Math.floor(seconds / 60);
  return `${mins}m ago`;
}

export function LiveWithdrawalTicker({
  variant = 'card',
}: {
  variant?: 'compact' | 'card' | 'full';
}) {
  const maxItems = variant === 'full' ? 10 : 4;
  const [feed, setFeed] = useState<LivePayoutItem[]>(() => buildInitialFeed(maxItems));

  useEffect(() => {
    let counter = 1000;
    const intervalMs = variant === 'full' ? 2400 : 3200;
    const timer = window.setInterval(() => {
      counter += 1;
      setFeed((prev) => {
        let next = randomItem(counter, 1);
        let guard = 0;
        while (prev.slice(0, 4).some((p) => p.name === next.name) && guard < 10) {
          next = randomItem(counter, 1);
          guard += 1;
        }
        return [
          next,
          ...prev.slice(0, maxItems - 1).map((item) => ({
            ...item,
            secondsAgo: item.secondsAgo + Math.round(intervalMs / 1000),
          })),
        ];
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [maxItems, variant]);

  const top = feed[0];

  if (variant === 'compact') {
    return (
      <div className="flex items-center justify-between gap-2 rounded-2xl bg-emerald-50/95 border border-emerald-200 px-3.5 py-2.5 shadow-sm overflow-hidden">
        <div className="flex items-center gap-2 min-w-0">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-600" />
          </span>
          <p className="text-xs font-bold text-emerald-950 truncate">
            <span className="font-extrabold text-[#1f0647]">{top.name}</span> withdrew{' '}
            <span className="font-display font-black text-emerald-700 tabular-nums">
              {formatINR(top.amount).replace('.00', '')}
            </span>{' '}
            <span className="text-[11px] font-semibold text-emerald-800/80">
              via {top.method}
            </span>
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-white border border-emerald-200 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700">
          Just now
        </span>
      </div>
    );
  }

  return (
    <div className="soft-white-card rounded-2xl p-3.5 space-y-2.5 border border-emerald-200/80 bg-gradient-to-b from-emerald-50/60 to-white">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-600" />
          </span>
          <h3 className="font-display text-sm sm:text-base font-extrabold text-[#1f0647]">
            Live Withdrawals
          </h3>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
          <ArrowUpRight className="h-3 w-3" />
          Real-time Updates
        </span>
      </div>

      <ul className="space-y-1.5">
        {feed.map((item, idx) => (
          <li
            key={item.id}
            className={`flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-xs transition-all border ${
              idx === 0
                ? 'bg-emerald-50 border-emerald-300 shadow-sm'
                : 'bg-white/90 border-purple-100'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <CheckCircle2 className="h-4 w-4 fill-emerald-500 text-white shrink-0" />
              <div className="min-w-0">
                <p className="font-extrabold text-[#1f0647] truncate">
                  {item.name}
                </p>
                <p className="text-[10px] font-semibold text-purple-700 truncate">
                  Withdrawal Successful · {item.method} · {formatAge(item.secondsAgo)}
                </p>
              </div>
            </div>
            <span className="font-display text-sm font-black text-emerald-700 tabular-nums shrink-0">
              {formatINR(item.amount).replace('.00', '')}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
