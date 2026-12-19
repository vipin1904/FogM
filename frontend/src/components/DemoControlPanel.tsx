import { FlaskConical, RotateCcw } from 'lucide-react';
import type { DemoSimulationAction } from '../types/fogm';

interface DemoControlPanelProps {
  onSimulate: (action: DemoSimulationAction) => Promise<void>;
  loading: boolean;
}

const SIMULATION_BUTTONS: Array<{
  action: DemoSimulationAction;
  label: string;
  sub: string;
  tone: string;
}> = [
  {
    action: 'ON_TIME',
    label: 'On Time',
    sub: '0m delay (LOW)',
    tone: 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100',
  },
  {
    action: 'DELAY_10',
    label: '+10m Delay',
    sub: 'Minor slip',
    tone: 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50',
  },
  {
    action: 'DELAY_25',
    label: '+25m Delay',
    sub: 'Tight window (MODERATE)',
    tone: 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100',
  },
  {
    action: 'DELAY_45',
    label: '+45m Delay',
    sub: 'Actionable alert',
    tone: 'border-orange-200 bg-orange-50 text-orange-800 hover:bg-orange-100',
  },
  {
    action: 'CRITICAL_DELAY',
    label: 'Critical Delay',
    sub: '+52m + worsening trend',
    tone: 'border-red-200 bg-red-50 text-red-800 hover:bg-red-100',
  },
  {
    action: 'CONNECTING_DELAYED',
    label: 'Train 2 Delayed',
    sub: '+25m connecting delay',
    tone: 'border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100',
  },
  {
    action: 'PLATFORM_CHANGE',
    label: 'Platform Change',
    sub: 'PF 8 → PF 1 transfer',
    tone: 'border-purple-200 bg-purple-50 text-purple-800 hover:bg-purple-100',
  },
  {
    action: 'ALTERNATIVE_AVAILABLE',
    label: 'Add Alternative',
    sub: 'Relief train available',
    tone: 'border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100',
  },
];

export function DemoControlPanel({ onSimulate, loading }: DemoControlPanelProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <FlaskConical className="w-4 h-4 text-amber-600" />
          <h3 className="text-sm font-semibold text-slate-900">
            Demo Simulation Control Panel
          </h3>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-medium">
            Simulated Data
          </span>
        </div>
        <button
          disabled={loading}
          onClick={() => void onSimulate('RESET')}
          className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Journey
        </button>
      </div>

      <p className="text-xs text-slate-600 mb-3">
        <strong>Try the 3-step demo:</strong> Click <strong>1. On Time</strong> →{' '}
        <strong>2. +25m Delay</strong> → <strong>3. +45m Delay</strong> to watch FogM recalculate
        your transfer window, generate a deduplicated alert, and suggest alternative trains.
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {SIMULATION_BUTTONS.map((btn) => (
          <button
            key={btn.action}
            disabled={loading}
            onClick={() => void onSimulate(btn.action)}
            className={`text-left px-3 py-2 rounded-lg border text-xs transition-colors disabled:opacity-50 ${btn.tone}`}
          >
            <div className="font-semibold">{btn.label}</div>
            <div className="text-[11px] opacity-80">{btn.sub}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
