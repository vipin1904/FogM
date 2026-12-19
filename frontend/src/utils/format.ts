import type { RiskLevel } from '../types/fogm';

export function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '--:--';
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '--';
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatCountdown(targetIso: string): string {
  const diffMs = Date.parse(targetIso) - Date.now();
  if (Number.isNaN(diffMs)) return '--';
  if (diffMs <= 0) return 'Departed / Passed';
  const totalMinutes = Math.floor(diffMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours > 24) {
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h`;
  }
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
}

export const RISK_STYLES: Record<
  RiskLevel,
  {
    badge: string;
    border: string;
    bgSoft: string;
    text: string;
    dot: string;
    label: string;
    technicalLabel: string;
    emoji: string;
  }
> = {
  LOW: {
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    border: 'border-emerald-200',
    bgSoft: 'bg-emerald-50/70',
    text: 'text-emerald-700',
    dot: 'bg-emerald-500',
    label: 'Looking Good',
    technicalLabel: 'LOW RISK',
    emoji: '🟢',
  },
  MODERATE: {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    border: 'border-amber-200',
    bgSoft: 'bg-amber-50/70',
    text: 'text-amber-700',
    dot: 'bg-amber-500',
    label: 'Getting Tight',
    technicalLabel: 'MODERATE RISK',
    emoji: '🟡',
  },
  HIGH: {
    badge: 'bg-orange-50 text-orange-800 border-orange-200',
    border: 'border-orange-200',
    bgSoft: 'bg-orange-50/70',
    text: 'text-orange-700',
    dot: 'bg-orange-500',
    label: 'Connection at Risk',
    technicalLabel: 'HIGH RISK',
    emoji: '🟠',
  },
  CRITICAL: {
    badge: 'bg-red-50 text-red-800 border-red-200',
    border: 'border-red-200',
    bgSoft: 'bg-red-50/70',
    text: 'text-red-700',
    dot: 'bg-red-600',
    label: 'Action Needed',
    technicalLabel: 'CRITICAL RISK',
    emoji: '🔴',
  },
};
