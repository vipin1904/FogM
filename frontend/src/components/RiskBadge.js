import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { RISK_STYLES } from '../utils/format';
export function RiskBadge({ level }) {
    const style = RISK_STYLES[level];
    return (_jsxs("span", { className: `inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${style.badge}`, children: [_jsx("span", { className: `w-2 h-2 rounded-full ${style.dot}` }), style.label] }));
}
export function ConfidenceBadge({ score, level, }) {
    const color = level === 'HIGH'
        ? 'bg-slate-100 text-slate-800 border-slate-300'
        : level === 'MEDIUM'
            ? 'bg-amber-50 text-amber-800 border-amber-200'
            : 'bg-red-50 text-red-800 border-red-200';
    return (_jsxs("span", { className: `inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium border ${color}`, title: "Prediction confidence based on source reliability, data freshness, and station transfer certainty", children: [score, "% Confidence (", level, ")"] }));
}
