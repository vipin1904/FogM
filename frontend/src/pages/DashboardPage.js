import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, Clock, PlusCircle, RefreshCw, Trash2, } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { ConfidenceBadge, RiskBadge } from '../components/RiskBadge';
import { api } from '../services/api';
import { formatCountdown, formatDateTime, formatTime, RISK_STYLES } from '../utils/format';
export function DashboardPage() {
    const [journeys, setJourneys] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const loadData = useCallback(async (quiet = false) => {
        if (!quiet)
            setRefreshing(true);
        try {
            const [jRes, aRes] = await Promise.all([api.listJourneys(), api.listNotifications()]);
            setJourneys(jRes.journeys);
            setAlerts(aRes.alerts);
        }
        finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);
    useEffect(() => {
        void loadData(true);
        // Lightweight 10-second polling for live monitoring without WebSockets/EC2 cost
        const timer = setInterval(() => void loadData(true), 10_000);
        return () => clearInterval(timer);
    }, [loadData]);
    const handleDelete = async (id) => {
        await api.deleteJourney(id);
        await loadData(true);
    };
    const unreadCount = alerts.filter((a) => !a.read).length;
    return (_jsxs(AppLayout, { unreadAlertsCount: unreadCount, children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-4 mb-6", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold text-slate-900", children: "Active Journeys" }), _jsx("p", { className: "text-sm text-slate-500", children: "Real-time connection feasibility monitoring \u00B7 Auto-refreshes every 10s" })] }), _jsxs("div", { className: "flex items-center gap-2.5", children: [_jsxs("button", { onClick: () => void loadData(false), disabled: refreshing, className: "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50", children: [_jsx(RefreshCw, { className: `w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}` }), "Refresh"] }), _jsxs(Link, { to: "/journeys/new", className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold", children: [_jsx(PlusCircle, { className: "w-4 h-4" }), "Plan Journey"] })] })] }), unreadCount > 0 && (_jsxs("div", { className: "mb-6 bg-orange-50 border border-orange-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3", children: [_jsxs("div", { className: "flex items-center gap-2.5 text-sm text-orange-900", children: [_jsx(AlertCircle, { className: "w-5 h-5 text-orange-600 shrink-0" }), _jsxs("span", { children: ["You have ", _jsx("strong", { children: unreadCount }), " unread connection alert", unreadCount > 1 ? 's' : '', "."] })] }), _jsx(Link, { to: "/notifications", className: "text-xs font-semibold text-orange-800 hover:underline", children: "View Notification Center \u2192" })] })), loading ? (_jsx("div", { className: "bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500", children: "Loading your journeys..." })) : journeys.length === 0 ? (_jsxs("div", { className: "bg-white rounded-xl border border-slate-200 p-10 text-center", children: [_jsx("h2", { className: "text-lg font-semibold text-slate-900 mb-2", children: "No active journeys yet" }), _jsx("p", { className: "text-sm text-slate-500 mb-5", children: "Add your connecting Indian Railway trains to start monitoring connection risk." }), _jsxs(Link, { to: "/journeys/new", className: "inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold", children: [_jsx(PlusCircle, { className: "w-4 h-4" }), "Create Your First Journey"] })] })) : (_jsx("div", { className: "grid grid-cols-1 gap-5", children: journeys.map((journey) => {
                    const primaryConn = journey.connections[0];
                    const firstLeg = journey.legs[0];
                    const nextLeg = journey.legs[1];
                    const style = RISK_STYLES[journey.overallRiskLevel];
                    return (_jsxs("div", { className: `bg-white rounded-2xl border-2 ${style.border} p-5 shadow-sm transition-shadow hover:shadow-md`, children: [_jsxs("div", { className: "flex flex-wrap items-start justify-between gap-3 mb-4", children: [_jsxs("div", { children: [_jsxs("div", { className: "flex flex-wrap items-center gap-2 mb-1", children: [_jsx("h2", { className: "text-lg font-bold text-slate-900", children: journey.title }), journey.isDemo && (_jsx("span", { className: "px-2 py-0.5 rounded-md text-[11px] font-medium bg-amber-100 text-amber-800", children: "Simulated Demo" }))] }), _jsxs("div", { className: "text-xs text-slate-500", children: [journey.passengerCount, " passenger", journey.passengerCount > 1 ? 's' : '', " \u00B7 Buffer: ", journey.preferredBufferMinutes, "m \u00B7 Last updated:", ' ', formatDateTime(journey.lastMonitoredIso)] })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(RiskBadge, { level: journey.overallRiskLevel }), primaryConn && (_jsx(ConfidenceBadge, { score: primaryConn.risk.confidence.score, level: primaryConn.risk.confidence.level }))] })] }), primaryConn && firstLeg && nextLeg && (_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-4 gap-3 mb-4", children: [_jsxs("div", { className: "p-3 rounded-xl bg-slate-50 border border-slate-200", children: [_jsx("div", { className: "text-[11px] text-slate-500 uppercase", children: "Predicted Arrival" }), _jsxs("div", { className: "text-sm font-semibold text-slate-900", children: [formatTime(firstLeg.predictedArrivalIso), " at ", firstLeg.toStationCode] }), _jsx("div", { className: "text-xs text-slate-600", children: firstLeg.delayMinutes > 0
                                                    ? `+${firstLeg.delayMinutes}m delay`
                                                    : 'On schedule' })] }), _jsxs("div", { className: "p-3 rounded-xl bg-slate-50 border border-slate-200", children: [_jsx("div", { className: "text-[11px] text-slate-500 uppercase", children: "Next Train" }), _jsxs("div", { className: "text-sm font-semibold text-slate-900", children: [nextLeg.trainNumber, " \u00B7 ", formatTime(nextLeg.predictedDepartureIso)] }), _jsx("div", { className: "text-xs text-slate-600 truncate", children: nextLeg.trainName })] }), _jsxs("div", { className: "p-3 rounded-xl bg-slate-50 border border-slate-200", children: [_jsx("div", { className: "text-[11px] text-slate-500 uppercase", children: "Transfer Window" }), _jsxs("div", { className: `text-sm font-bold ${style.text}`, children: [primaryConn.risk.availableTransferMinutes, "m available"] }), _jsxs("div", { className: "text-xs text-slate-600", children: ["Need ", primaryConn.risk.requiredTransferMinutes, "m"] })] }), _jsxs("div", { className: "p-3 rounded-xl bg-slate-50 border border-slate-200", children: [_jsx("div", { className: "text-[11px] text-slate-500 uppercase", children: "Connection Countdown" }), _jsxs("div", { className: "text-sm font-semibold text-slate-900 flex items-center gap-1.5", children: [_jsx(Clock, { className: "w-3.5 h-3.5 text-slate-500" }), formatCountdown(nextLeg.predictedDepartureIso)] }), _jsxs("div", { className: "text-xs text-slate-600", children: ["Until Train ", nextLeg.trainNumber] })] })] })), primaryConn && (_jsxs("div", { className: `p-3 rounded-xl ${style.bgSoft} text-xs text-slate-800 mb-4`, children: [_jsx("strong", { children: "Recommended Action:" }), " ", primaryConn.risk.recommendedAction] })), _jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100", children: [_jsxs("button", { onClick: () => void handleDelete(journey.journeyId), className: "inline-flex items-center gap-1 text-xs text-slate-400 hover:text-red-600", children: [_jsx(Trash2, { className: "w-3.5 h-3.5" }), "Delete"] }), _jsxs(Link, { to: `/journeys/${journey.journeyId}`, className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold", children: ["Open Risk Analysis & Demo Controls", _jsx(ArrowRight, { className: "w-3.5 h-3.5" })] })] })] }, journey.journeyId));
                }) }))] }));
}
