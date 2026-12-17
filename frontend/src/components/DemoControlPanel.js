import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { FlaskConical, RotateCcw } from 'lucide-react';
const SIMULATION_BUTTONS = [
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
export function DemoControlPanel({ onSimulate, loading }) {
    return (_jsxs("div", { className: "bg-white rounded-xl border border-slate-200 p-4 shadow-sm", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2 mb-3", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(FlaskConical, { className: "w-4 h-4 text-amber-600" }), _jsx("h3", { className: "text-sm font-semibold text-slate-900", children: "Demo Simulation Control Panel" }), _jsx("span", { className: "text-[11px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-medium", children: "Simulated Data" })] }), _jsxs("button", { disabled: loading, onClick: () => void onSimulate('RESET'), className: "inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-50", children: [_jsx(RotateCcw, { className: "w-3.5 h-3.5" }), "Reset Journey"] })] }), _jsx("p", { className: "text-xs text-slate-500 mb-3", children: "Trigger realistic Indian Railway delay & platform events to watch FogM recalculate connection feasibility, generate deduplicated alerts, and surface alternatives in real time." }), _jsx("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-2", children: SIMULATION_BUTTONS.map((btn) => (_jsxs("button", { disabled: loading, onClick: () => void onSimulate(btn.action), className: `text-left px-3 py-2 rounded-lg border text-xs transition-colors disabled:opacity-50 ${btn.tone}`, children: [_jsx("div", { className: "font-semibold", children: btn.label }), _jsx("div", { className: "text-[11px] opacity-80", children: btn.sub })] }, btn.action))) })] }));
}
