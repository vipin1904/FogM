import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, CheckCircle2, Clock, Info, RefreshCw, TrainFront, } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { DemoControlPanel } from '../components/DemoControlPanel';
import { JourneyTimeline } from '../components/JourneyTimeline';
import { ConfidenceBadge, RiskBadge } from '../components/RiskBadge';
import { api } from '../services/api';
import { formatDateTime, formatTime, RISK_STYLES } from '../utils/format';
export function JourneyDetailsPage() {
    const { id } = useParams();
    const [journey, setJourney] = useState(null);
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [simulating, setSimulating] = useState(false);
    const [error, setError] = useState(null);
    const loadJourney = useCallback(async () => {
        if (!id)
            return;
        try {
            const [jRes, aRes] = await Promise.all([api.getJourney(id), api.listNotifications()]);
            setJourney(jRes.journey);
            setAlerts(aRes.alerts);
            setError(null);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load journey');
        }
        finally {
            setLoading(false);
        }
    }, [id]);
    useEffect(() => {
        void loadJourney();
        const timer = setInterval(() => void loadJourney(), 10_000);
        return () => clearInterval(timer);
    }, [loadJourney]);
    const handleSimulate = async (action) => {
        if (!id)
            return;
        setSimulating(true);
        try {
            const res = await api.simulateJourney(id, action);
            setJourney(res.journey);
            const aRes = await api.listNotifications();
            setAlerts(aRes.alerts);
        }
        finally {
            setSimulating(false);
        }
    };
    const unreadCount = alerts.filter((a) => !a.read).length;
    return (_jsxs(AppLayout, { unreadAlertsCount: unreadCount, children: [_jsx("div", { className: "mb-4", children: _jsxs(Link, { to: "/dashboard", className: "inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900", children: [_jsx(ArrowLeft, { className: "w-3.5 h-3.5" }), "Back to Dashboard"] }) }), loading ? (_jsx("div", { className: "bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500", children: "Loading journey analysis..." })) : error || !journey ? (_jsx("div", { className: "bg-red-50 border border-red-200 rounded-xl p-6 text-sm text-red-700", children: error || 'Journey not found' })) : (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4", children: [_jsxs("div", { children: [_jsxs("div", { className: "flex flex-wrap items-center gap-2 mb-1", children: [_jsx("h1", { className: "text-2xl font-bold text-slate-900", children: journey.title }), _jsx(RiskBadge, { level: journey.overallRiskLevel })] }), _jsxs("p", { className: "text-xs text-slate-500", children: [journey.passengerCount, " passenger", journey.passengerCount > 1 ? 's' : '', " \u00B7 Safety buffer: ", journey.preferredBufferMinutes, "m \u00B7 Last monitored:", ' ', formatDateTime(journey.lastMonitoredIso)] })] }), _jsxs("button", { onClick: () => void loadJourney(), className: "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50", children: [_jsx(RefreshCw, { className: "w-3.5 h-3.5" }), "Refresh Status"] })] }), _jsx(DemoControlPanel, { onSimulate: handleSimulate, loading: simulating }), _jsxs("section", { children: [_jsx("h2", { className: "text-lg font-bold text-slate-900 mb-3", children: "Journey Timeline" }), _jsx(JourneyTimeline, { journey: journey })] }), journey.connections.map((conn) => {
                        const style = RISK_STYLES[conn.risk.riskLevel];
                        return (_jsxs("section", { className: "space-y-4", children: [_jsxs("div", { className: `rounded-2xl border-2 ${style.border} bg-white p-5 shadow-sm`, children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2 mb-3", children: [_jsx("h2", { className: "text-lg font-bold text-slate-900", children: conn.risk.headline }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(RiskBadge, { level: conn.risk.riskLevel }), _jsx(ConfidenceBadge, { score: conn.risk.confidence.score, level: conn.risk.confidence.level })] })] }), _jsx("p", { className: "text-sm text-slate-800 mb-3", children: conn.risk.explanation }), _jsxs("div", { className: `p-3.5 rounded-xl ${style.bgSoft} text-sm text-slate-900 mb-4`, children: [_jsx("strong", { children: "Recommended Action:" }), " ", conn.risk.recommendedAction] }), _jsxs("div", { className: "grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs mb-4", children: [_jsxs("div", { className: "p-2.5 rounded-lg bg-slate-50 border border-slate-200", children: [_jsx("span", { className: "text-slate-500 block", children: "Available Time" }), _jsxs("span", { className: "font-bold text-slate-900", children: [conn.risk.availableTransferMinutes, " min"] })] }), _jsxs("div", { className: "p-2.5 rounded-lg bg-slate-50 border border-slate-200", children: [_jsxs("span", { className: "text-slate-500 block", children: ["Station Transfer ", conn.risk.isTransferTimeEstimated ? '(Est.)' : ''] }), _jsxs("span", { className: "font-bold text-slate-900", children: [conn.risk.baseStationTransferMinutes, " min"] })] }), _jsxs("div", { className: "p-2.5 rounded-lg bg-slate-50 border border-slate-200", children: [_jsxs("span", { className: "text-slate-500 block", children: ["Platform Change ", conn.risk.isPlatformEstimated ? '(Est.)' : ''] }), _jsxs("span", { className: "font-bold text-slate-900", children: ["+", conn.risk.platformChangePenaltyMinutes, " min"] })] }), _jsxs("div", { className: "p-2.5 rounded-lg bg-slate-50 border border-slate-200", children: [_jsx("span", { className: "text-slate-500 block", children: "Safety Buffer + Trend" }), _jsxs("span", { className: "font-bold text-slate-900", children: ["+", conn.risk.bufferMinutes + conn.risk.trendAdjustmentMinutes, " min"] })] }), _jsxs("div", { className: "p-2.5 rounded-lg bg-slate-50 border border-slate-200", children: [_jsx("span", { className: "text-slate-500 block", children: "Remaining Margin" }), _jsx("span", { className: `font-bold ${style.text}`, children: conn.risk.remainingMarginMinutes >= 0
                                                                ? `+${conn.risk.remainingMarginMinutes} min`
                                                                : `${conn.risk.remainingMarginMinutes} min` })] })] }), _jsxs("div", { className: "flex flex-wrap items-center gap-2 text-xs text-slate-500", children: [_jsx(Info, { className: "w-3.5 h-3.5 shrink-0" }), _jsxs("span", { children: ["Confidence factors: ", conn.risk.confidence.reasons.join(' · ')] })] })] }), conn.risk.shouldShowAlternatives && (_jsxs("div", { className: "bg-white rounded-2xl border border-slate-200 p-5 shadow-sm", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2 mb-3", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(AlertTriangle, { className: "w-5 h-5 text-orange-500" }), _jsx("h3", { className: "text-base font-bold text-slate-900", children: "Alternative Train Suggestions" })] }), _jsx("span", { className: "px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-100 text-amber-800", children: "Simulated Demo Data \u00B7 Verify on NTES/IRCTC" })] }), conn.alternatives.length === 0 ? (_jsx("p", { className: "text-sm text-slate-600", children: "No alternative trains were found in the current data source for this corridor." })) : (_jsx("div", { className: "space-y-2.5", children: conn.alternatives.map((alt) => (_jsxs("div", { className: `p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${alt.isReachable
                                                    ? 'border-emerald-200 bg-emerald-50/40'
                                                    : 'border-slate-200 bg-slate-50 opacity-75'}`, children: [_jsxs("div", { className: "flex items-start gap-3", children: [_jsx(TrainFront, { className: "w-5 h-5 text-navy-900 mt-0.5 shrink-0" }), _jsxs("div", { children: [_jsxs("div", { className: "font-semibold text-sm text-slate-900", children: [alt.trainNumber, " \u00B7 ", alt.trainName] }), _jsxs("div", { className: "text-xs text-slate-600", children: ["Departs ", alt.fromStationCode, " at", ' ', formatTime(alt.scheduledDepartureIso), " \u2192 Arrives", ' ', alt.toStationCode, " at ", formatTime(alt.estimatedArrivalIso), " (", alt.durationMinutes, "m)"] }), _jsx("div", { className: "text-[11px] text-slate-500 mt-0.5", children: alt.notes })] })] }), _jsx("div", { className: "text-right", children: alt.isReachable ? (_jsxs("span", { className: "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800", children: [_jsx(CheckCircle2, { className: "w-3.5 h-3.5" }), "Reachable \u00B7 ", alt.waitingMinutes, "m wait"] })) : (_jsxs("span", { className: "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-200 text-slate-700", children: [_jsx(Clock, { className: "w-3.5 h-3.5" }), "Not Reachable"] })) })] }, alt.trainNumber))) }))] }))] }, conn.connectionId));
                    })] }))] }));
}
