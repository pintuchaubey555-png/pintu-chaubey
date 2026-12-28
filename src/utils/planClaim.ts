import { OwnedPlan } from '../types';

function getLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getTodayEnInDatePrefix(now: Date): string {
  return now
    .toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
    .trim()
    .toLowerCase();
}

export function isPlanClaimedToday(plan: OwnedPlan, now = new Date()): boolean {
  if (plan.lastClaimedIso) {
    const parsedIso = new Date(plan.lastClaimedIso);
    if (!Number.isNaN(parsedIso.getTime())) {
      return getLocalDateKey(parsedIso) === getLocalDateKey(now);
    }
  }

  if (plan.lastClaimedAt && plan.lastClaimedAt.trim()) {
    const datePart = plan.lastClaimedAt.split(',')[0].trim();
    if (datePart.toLowerCase() === getTodayEnInDatePrefix(now)) {
      return true;
    }
    const parsed = new Date(datePart);
    if (!Number.isNaN(parsed.getTime())) {
      return getLocalDateKey(parsed) === getLocalDateKey(now);
    }
  }

  return false;
}

export function getNextClaimCountdown(now = new Date()): string {
  const nextMidnight = new Date(now);
  nextMidnight.setHours(24, 0, 0, 0);
  const diffMs = Math.max(0, nextMidnight.getTime() - now.getTime());
  const totalMinutes = Math.ceil(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours <= 0) return `${minutes}m`;
  return `${hours}h ${String(minutes).padStart(2, '0')}m`;
}
