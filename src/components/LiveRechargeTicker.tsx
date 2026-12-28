import React, { useEffect, useState } from 'react';
import { ArrowDownLeft, CheckCircle2 } from 'lucide-react';
import { formatINR } from '../data/initialData';

interface LiveRechargeItem {
  id: number;
  name: string;
  amount: number;
  method: 'PhonePe' | 'GPay' | 'Paytm' | 'UPI';
  secondsAgo: number;
}

const NAMES = [
  'Aman Verma',
  'Priya Sharma',
  'Sandeep Yadav',
  'Kavita Kumari',
  'Rohit Patel',
  'Neha Tiwari',
  'Deepak Maurya',
  'Pooja Gupta',
  'Vikash Singh',
  'Anjali Dubey',
  'Suresh Bind',
  'Rinki Nishad',
  'Manish Rajpoot',
  'Sunita Chauhan',
  'Karan Jaiswal',
  'Divya Pandey',
  'Ramesh Kushwaha',
  'Swati Mishra',
  'Nitin Lodhi',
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
  'Arjun Harijan',
  'Mohit Rai',
];

const AMOUNTS = [
  100, 200, 300, 415, 500, 550, 710, 850, 1000, 1200,
  1499, 1500, 2000, 2500, 3000, 3500, 4000, 5000, 650, 1100,
];

const METHODS: LiveRechargeItem['method'][] = ['PhonePe', 'GPay', 'Paytm', 'UPI'];

function randomItem(id: number, secondsAgo: number): LiveRechargeItem {
  const name = NAMES[Math.floor(Math.random() * NAMES.length)];
  const amount = AMOUNTS[Math.floor(Math.random() * AMOUNTS.length)];
  const method = METHODS[Math.floor(Math.random() * METHODS.length)];
  return { id, name, amount, method, secondsAgo };
}

function buildInitialFeed(count: number): LiveRechargeItem[] {
  const used = new Set<string>();
  const items: LiveRechargeItem[] = [];
  for (let i = 0; i < count; i += 1) {
    let candidate = randomItem(i + 1, i * 8 + 2);
    while (used.has(candidate.name) && used.size < NAMES.length) {
      candidate = randomItem(i + 1, i * 8 + 2);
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

export function LiveRechargeTicker({
  variant = 'card',
}: {
  variant?: 'compact' | 'card' | 'full';
}) {
  const maxItems = variant === 'full' ? 8 : 4;
  const [feed, setFeed] = useState<LiveRechargeItem[]>(() => buildInitialFeed(maxItems));

  useEffect(() => {
    let counter = 2000;
    const intervalMs = variant === 'full' ? 2500 : 3200;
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
            <span className="font-extrabold text-[#1f0647]">{top.name}</span> recharged{' '}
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
            Live Recharges
          </h3>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
          <ArrowDownLeft className="h-3 w-3" />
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
                : 'bg-white/90 border-emerald-100'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <CheckCircle2 className="h-4 w-4 fill-emerald-500 text-white shrink-0" />
              <div className="min-w-0">
                <p className="font-extrabold text-[#1f0647] truncate">
                  {item.name}
                </p>
                <p className="text-[10px] font-semibold text-emerald-700 truncate">
                  Recharge Successful · {item.method} · {formatAge(item.secondsAgo)}
                </p>
              </div>
            </div>
            <span className="font-display text-sm font-black text-emerald-700 tabular-nums shrink-0">
              +{formatINR(item.amount).replace('.00', '')}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
