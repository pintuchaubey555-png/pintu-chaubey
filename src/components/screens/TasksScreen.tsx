import React from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronRight,
  Gift,
  Sparkles,
} from 'lucide-react';
import { AppState, RouteId } from '../../types';
import { formatINR } from '../../data/initialData';
import { TaskClipboardGraphic } from '../Graphics';
import { PageHeader } from '../Layout';

export function TasksScreen({
  state,
  onNavigate,
  onSupport,
  onCompleteTask,
}: {
  state: AppState;
  onNavigate: (route: RouteId) => void;
  onSupport: () => void;
  onCompleteTask: (taskId: string) => void;
}) {
  const doneCount = state.tasks.filter((t) => t.completed).length;
  const totalCount = state.tasks.length;
  const progressPct = Math.round((doneCount / totalCount) * 100);
  const potentialTotal = state.tasks.reduce((sum, t) => sum + t.reward, 0);

  return (
    <div className="pb-8">
      <PageHeader
        title="Today's Task"
        onBack={() => onNavigate('home')}
        onSupport={onSupport}
      />

      <div className="p-3 lg:p-6 space-y-4">
        {/* Summary Hero */}
        <div className="purple-card-glossy rounded-3xl p-5 text-white space-y-4 border border-purple-300/35">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <TaskClipboardGraphic />
              <div>
                <p className="text-xs font-semibold text-purple-100">Daily Reward Checklist</p>
                <h2 className="font-display text-2xl font-black text-[#ffe135] tabular-nums">
                  {doneCount} / {totalCount} Completed
                </h2>
                <p className="text-xs text-purple-100">
                  Earn up to {formatINR(potentialTotal)} today
                </p>
              </div>
            </div>
            <div className="text-right hidden sm:block">
              <p className="text-xs text-purple-100">Today Earned</p>
              <p className="font-display text-2xl font-black text-white tabular-nums">
                {formatINR(state.todayEarned)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-white/12 py-2 px-1">
              <CheckCircle2 className="mx-auto h-4 w-4 text-emerald-300 mb-0.5" />
              <p className="font-display text-sm font-black tabular-nums">{doneCount}/{totalCount}</p>
              <p className="text-[10px] text-purple-100">Tasks Done</p>
            </div>
            <div className="rounded-xl bg-white/12 py-2 px-1">
              <Gift className="mx-auto h-4 w-4 text-amber-300 mb-0.5" />
              <p className="font-display text-sm font-black tabular-nums">{formatINR(state.todayEarned)}</p>
              <p className="text-[10px] text-purple-100">Today Earn</p>
            </div>
            <div className="rounded-xl bg-white/12 py-2 px-1">
              <Calendar className="mx-auto h-4 w-4 text-sky-300 mb-0.5" />
              <p className="font-display text-sm font-black tabular-nums">{state.streakDays} Days</p>
              <p className="text-[10px] text-purple-100">Streak</p>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-purple-100 mb-1">
              <span>Daily Progress</span>
              <span className="tabular-nums">{progressPct}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#ffe45e] to-[#22c55e] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Task List */}
        <div className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-3.5 lg:space-y-0">
          {state.tasks.map((task) => (
            <div
              key={task.id}
              className={`soft-white-card rounded-2xl p-4 flex flex-col justify-between gap-3 ${
                task.completed ? 'opacity-85 bg-emerald-50/40' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                      task.completed
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'purple-card-glossy text-amber-300'
                    }`}
                  >
                    {task.completed ? (
                      <CheckCircle2 className="h-6 w-6 fill-emerald-600 text-white" />
                    ) : (
                      <Sparkles className="h-5 w-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-extrabold text-[#1f0647] leading-snug">
                      {task.title}
                    </h3>
                    <p className="text-xs text-purple-900/75 mt-0.5 leading-relaxed">
                      {task.description}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-black text-amber-800 tabular-nums shrink-0">
                  +{formatINR(task.reward).replace('.00', '')}
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1 border-t border-purple-100">
                {task.actionRoute && !task.completed && (
                  <button
                    type="button"
                    onClick={() => onNavigate(task.actionRoute!)}
                    className="flex items-center gap-0.5 rounded-full bg-purple-100 px-3.5 py-2 text-xs font-bold text-[#4c0bce] hover:bg-purple-200 cursor-pointer"
                  >
                    <span>{task.actionLabel || 'Open'}</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                )}

                {task.completed ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-4 py-2 text-xs font-extrabold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Claimed</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onCompleteTask(task.id)}
                    className="purple-btn-glossy rounded-full px-5 py-2 text-xs font-extrabold text-white cursor-pointer"
                  >
                    Claim Reward
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
