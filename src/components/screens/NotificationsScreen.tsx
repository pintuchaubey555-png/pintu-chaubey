import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  CheckCheck,
  Gift,
  Info,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { AppState, NotificationItem, RouteId } from '../../types';
import { PageHeader } from '../Layout';

type FilterKind = 'all' | NotificationItem['category'];
const LONG_PRESS_MS = 2000;

export function NotificationsScreen({
  state,
  onNavigate,
  onSupport,
  onMarkRead,
  onMarkAllRead,
  onDeleteNotification,
  onClearAll,
}: {
  state: AppState;
  onNavigate: (route: RouteId) => void;
  onSupport: () => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onDeleteNotification: (id: string) => void;
  onClearAll: () => void;
}) {
  const [filter, setFilter] = useState<FilterKind>('all');
  const [holdingId, setHoldingId] = useState<string | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const startPosRef = useRef<{ x: number; y: number } | null>(null);
  const longPressedRef = useRef(false);

  const clearHold = () => {
    if (holdTimerRef.current) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setHoldingId(null);
    startPosRef.current = null;
  };

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
    };
  }, []);

  const handlePressStart = (id: string, e: React.PointerEvent<HTMLLIElement>) => {
    if (deleteTargetId === id) return;
    longPressedRef.current = false;
    startPosRef.current = { x: e.clientX, y: e.clientY };
    setHoldingId(id);
    if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
    holdTimerRef.current = window.setTimeout(() => {
      longPressedRef.current = true;
      setHoldingId(null);
      setDeleteTargetId(id);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(40);
        } catch {
          // Ignore if vibration not allowed
        }
      }
    }, LONG_PRESS_MS);
  };

  const handlePressMove = (e: React.PointerEvent<HTMLLIElement>) => {
    if (!startPosRef.current) return;
    const dx = Math.abs(e.clientX - startPosRef.current.x);
    const dy = Math.abs(e.clientY - startPosRef.current.y);
    if (dx > 12 || dy > 12) {
      clearHold();
    }
  };

  const items = state.notifications.filter((n) => (filter === 'all' ? true : n.category === filter));
  const unread = state.notifications.filter((n) => !n.read).length;

  const iconFor = (cat: NotificationItem['category']) => {
    if (cat === 'rewards') return <Gift className="h-5 w-5 text-amber-600" />;
    if (cat === 'transactions') return <Wallet className="h-5 w-5 text-emerald-600" />;
    return <Info className="h-5 w-5 text-[#5b0ee3]" />;
  };

  return (
    <div className="pb-8">
      <PageHeader
        title="Notifications"
        onBack={() => onNavigate('home')}
        onSupport={onSupport}
      />

      <div className="p-3 lg:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {(['all', 'rewards', 'transactions', 'system'] as FilterKind[]).map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => {
                  setFilter(kind);
                  setDeleteTargetId(null);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold capitalize whitespace-nowrap transition cursor-pointer ${
                  filter === kind
                    ? 'purple-card-glossy text-white'
                    : 'bg-white border border-purple-200 text-[#370394] hover:bg-purple-50'
                }`}
              >
                {kind}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {unread > 0 && !deleteTargetId && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-3 py-1.5 text-xs font-extrabold text-[#4c0bce] hover:bg-purple-200 cursor-pointer"
              >
                <CheckCheck className="h-4 w-4" />
                <span>Mark all read</span>
              </button>
            )}
            {deleteTargetId && state.notifications.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setDeleteTargetId(null);
                }}
                className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-rose-700 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete all</span>
              </button>
            )}
          </div>
        </div>

        {items.length > 0 && !deleteTargetId && (
          <p className="text-[11px] font-semibold text-purple-700/80 px-1">
            Delete karne ke liye kisi bhi message ko 2 second daba kar rakhein.
          </p>
        )}

        {items.length === 0 ? (
          <div className="soft-white-card rounded-3xl p-8 text-center">
            <Bell className="mx-auto h-10 w-10 text-purple-300 mb-2" />
            <p className="font-display text-base font-bold text-[#1f0647]">All caught up</p>
            <p className="text-xs text-purple-700 mt-0.5">No notifications in this category yet.</p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {items.map((n) => {
              const isHolding = holdingId === n.id;
              const isSelectedForDelete = deleteTargetId === n.id;
              return (
                <li
                  key={n.id}
                  onPointerDown={(e) => handlePressStart(n.id, e)}
                  onPointerMove={handlePressMove}
                  onPointerUp={clearHold}
                  onPointerLeave={clearHold}
                  onPointerCancel={clearHold}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    clearHold();
                    setDeleteTargetId(n.id);
                  }}
                  onClick={() => {
                    if (longPressedRef.current) {
                      longPressedRef.current = false;
                      return;
                    }
                    if (isSelectedForDelete) return;
                    if (deleteTargetId) {
                      setDeleteTargetId(null);
                      return;
                    }
                    onMarkRead(n.id);
                  }}
                  className={`relative overflow-hidden soft-white-card rounded-2xl p-4 select-none cursor-pointer transition ${
                    isSelectedForDelete
                      ? 'border-2 border-rose-400 bg-rose-50/70 shadow-md'
                      : isHolding
                        ? 'scale-[0.985] border-rose-300 bg-rose-50/35'
                        : !n.read
                          ? 'border-[#7c22f7] bg-white shadow-md hover:border-purple-400'
                          : 'opacity-85 hover:border-purple-300'
                  }`}
                >
                  {/* 2-second hold progress bar */}
                  {isHolding && (
                    <span
                      className="pointer-events-none absolute bottom-0 left-0 h-1 bg-gradient-to-r from-rose-400 to-rose-600"
                      style={{
                        width: '100%',
                        transformOrigin: 'left center',
                        animation: `holdProgress ${LONG_PRESS_MS}ms linear forwards`,
                      }}
                    />
                  )}

                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 border border-purple-100">
                      {iconFor(n.category)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-sm sm:text-base font-extrabold text-[#1f0647] leading-snug">
                          {n.title}
                        </h3>
                        {!n.read && !isSelectedForDelete && (
                          <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#ef4444]" />
                        )}
                      </div>
                      <p className="text-xs text-purple-900/80 mt-1 leading-relaxed">{n.body}</p>
                      <p className="text-[10px] font-bold text-purple-600 mt-1.5">{n.timestamp}</p>
                    </div>
                  </div>

                  {/* Delete option revealed ONLY after 2-second press & hold */}
                  {isSelectedForDelete && (
                    <div className="mt-3 pt-2.5 border-t border-rose-200 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteNotification(n.id);
                          setDeleteTargetId(null);
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 py-2 text-xs font-extrabold text-white hover:bg-rose-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteTargetId(null);
                        }}
                        className="inline-flex items-center justify-center gap-1 rounded-xl bg-white border border-purple-200 px-4 py-2 text-xs font-extrabold text-purple-900 hover:bg-purple-50 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Cancel</span>
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
