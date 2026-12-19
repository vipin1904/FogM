import { Info } from 'lucide-react';
import type { ConfidenceLevel, RiskLevel } from '../types/fogm';
import { RISK_STYLES } from '../utils/format';

export function RiskBadge({
  level,
  showTechnical = false,
}: {
  level: RiskLevel;
  showTechnical?: boolean;
}) {
  const style = RISK_STYLES[level];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${style.badge}`}
    >
      <span className={`w-2 h-2 rounded-full ${style.dot}`} />
      {style.label}
      {showTechnical && (
        <span className="text-[10px] font-medium opacity-70">({style.technicalLabel})</span>
      )}
    </span>
  );
}

export function ConfidenceBadge({
  score,
  level,
}: {
  score: number;
  level: ConfidenceLevel;
}) {
  const color =
    level === 'HIGH'
      ? 'bg-brand-soft text-navy-900 border-blue-200'
      : level === 'MEDIUM'
        ? 'bg-amber-50 text-amber-800 border-amber-200'
        : 'bg-red-50 text-red-800 border-red-200';

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${color}`}
      title="Confidence depends on how fresh and reliable the train update is, and whether platform/station transfer times are estimated. It is never a guarantee."
    >
      <Info className="w-3 h-3 shrink-0" />
      {score}% confidence
    </span>
  );
}
