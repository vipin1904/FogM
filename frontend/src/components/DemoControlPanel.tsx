import { FlaskConical, RotateCcw } from 'lucide-react';
import type { DemoSimulationAction, RiskLevel } from '../types/fogm';
import { RISK_STYLES } from '../utils/format';

interface DemoControlPanelProps {
  onSimulate: (action: DemoSimulationAction) => Promise<void>;
  loading: boolean;
  currentRiskLevel?: RiskLevel;
  previousRiskLevel?: RiskLevel | null;
  lastActionLabel?: string | null;
}

const SIMULATION_BUTTONS: Array<{
  action: DemoSimulationAction;
  label: string;
  sub: string;
  tone: string;
}> = [
  {
    action: 'ON_TIME',
    label: 'On time',
    sub: 'Both trains on schedule',
    tone: 'border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100',
  },
  {
    action: 'DELAY_10',
    label: '10 minutes late',
    sub: 'Small delay',
    tone: 'border-slate-200 bg-white text-slate-900 hover:bg-slate-50',
  },
  {
    action: 'DELAY_25',
    label: '25 minutes late',
    sub: 'Getting tight',
    tone: 'border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100',
  },
  {
    action: 'DELAY_45',
    label: '45 minutes late',
    sub: 'Heavy fog delay',
    tone: 'border-orange-200 bg-orange-50 text-orange-900 hover:bg-orange-100',
  },
  {
    action: 'CONNECTING_DELAYED',
    label: 'Connecting train delayed',
    sub: 'Gives extra transfer time',
    tone: 'border-blue-200 bg-brand-soft text-navy-900 hover:bg-blue-100',
  },
  {
    action: 'PLATFORM_CHANGE',
    label: 'Platform changed',
    sub: 'Extra walking time needed',
    tone: 'border-purple-200 bg-purple-50 text-purple-900 hover:bg-purple-100',
  },
];

/**
 * Simple What-If Simulator / Demo Control Panel.
 * Uses the existing backend risk engine & alerts (clearly labeled as Demonstration Simulation).
 */
export function DemoControlPanel({
  onSimulate,
  loading,
  currentRiskLevel,
  previousRiskLevel,
  lastActionLabel,
}: DemoControlPanelProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <FlaskConical className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-navy-900">
              What if your train gets delayed?
            </h3>
            <p className="text-xs text-slate-500">
              Demonstration simulation — tap any button to see what happens.
            </p>
          </div>
        </div>
        <button
          disabled={loading}
          onClick={() => void onSimulate('RESET')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 mt-4">
        {SIMULATION_BUTTONS.map((btn) => (
          <button
            key={btn.action}
            disabled={loading}
            onClick={() => void onSimulate(btn.action)}
            className={`text-left px-4 py-3 rounded-xl border text-sm transition-all disabled:opacity-50 ${btn.tone}`}
          >
            <div className="font-semibold">{btn.label}</div>
            <div className="text-xs opacity-75">{btn.sub}</div>
          </button>
        ))}
      </div>

      {/* Before and after comparison */}
      {previousRiskLevel && currentRiskLevel && lastActionLabel && (
        <div className="mt-4 rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-slate-600">
            Simulated: <strong className="text-navy-900">{lastActionLabel}</strong>
          </span>
          <div className="flex items-center gap-2 font-semibold">
            <span className={RISK_STYLES[previousRiskLevel].text}>
              Before: {RISK_STYLES[previousRiskLevel].emoji} {RISK_STYLES[previousRiskLevel].label}
            </span>
            <span className="text-slate-400">→</span>
            <span className={RISK_STYLES[currentRiskLevel].text}>
              After: {RISK_STYLES[currentRiskLevel].emoji} {RISK_STYLES[currentRiskLevel].label}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
