import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, ShieldCheck } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { RiskBadge } from '../components/RiskBadge';
import { api } from '../services/api';
import { formatDateTime } from '../utils/format';
export function NotificationsPage() {
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const loadAlerts = useCallback(async () => {
        try {
            const res = await api.listNotifications();
            setAlerts(res.alerts);
        }
        finally {
            setLoading(false);
        }
    }, []);
    useEffect(() => {
        void loadAlerts();
    }, [loadAlerts]);
    const handleMarkRead = async (id) => {
        await api.markNotificationRead(id);
        await loadAlerts();
    };
    const handleMarkAll = async () => {
        await api.markAllNotificationsRead();
        await loadAlerts();
    };
    const unreadCount = alerts.filter((a) => !a.read).length;
    return (_jsx(AppLayout, { unreadAlertsCount: unreadCount, children: _jsxs("div", { className: "max-w-4xl mx-auto", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-4 mb-6", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold text-slate-900", children: "Notification Center" }), _jsx("p", { className: "text-sm text-slate-500", children: "Deduplicated, actionable alerts \u2014 FogM suppresses duplicate notifications for the same risk state." })] }), unreadCount > 0 && (_jsxs("button", { onClick: () => void handleMarkAll(), className: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50", children: [_jsx(CheckCheck, { className: "w-4 h-4" }), "Mark All Read"] }))] }), loading ? (_jsx("div", { className: "bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500", children: "Loading notifications..." })) : alerts.length === 0 ? (_jsxs("div", { className: "bg-white rounded-2xl border border-slate-200 p-10 text-center", children: [_jsx(Bell, { className: "w-8 h-8 text-slate-400 mx-auto mb-2" }), _jsx("h2", { className: "font-semibold text-slate-900 mb-1", children: "No alerts yet" }), _jsx("p", { className: "text-sm text-slate-500", children: "Alerts appear here when a connection escalates to High/Critical risk, recovers, or finds a reachable alternative." })] })) : (_jsx("div", { className: "space-y-3", children: alerts.map((alert) => (_jsxs("div", { className: `rounded-2xl border p-4 transition-colors ${alert.read
                            ? 'bg-white border-slate-200'
                            : 'bg-sky-50/50 border-sky-200 shadow-sm'}`, children: [_jsxs("div", { className: "flex flex-wrap items-start justify-between gap-2 mb-2", children: [_jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [_jsx(RiskBadge, { level: alert.riskLevel }), _jsx("span", { className: "text-xs font-semibold text-slate-900", children: alert.title }), alert.isSimulated && (_jsx("span", { className: "px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-100 text-amber-800", children: "Demo" }))] }), _jsx("span", { className: "text-xs text-slate-400", children: formatDateTime(alert.createdAtIso) })] }), _jsx("p", { className: "text-sm text-slate-700 mb-2", children: alert.message }), _jsxs("p", { className: "text-xs text-slate-600 mb-3", children: [_jsx("strong", { children: "Action:" }), " ", alert.recommendedAction] }), _jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs", children: [_jsxs("div", { className: "flex items-center gap-3 text-slate-500", children: [_jsx(Link, { to: `/journeys/${alert.journeyId}`, className: "text-sky-600 font-medium hover:underline", children: alert.journeyTitle }), _jsxs("span", { className: "inline-flex items-center gap-1", children: [_jsx(ShieldCheck, { className: "w-3.5 h-3.5 text-emerald-600" }), alert.snsPublished ? 'Published to Amazon SNS' : 'In-App Center'] })] }), !alert.read && (_jsx("button", { onClick: () => void handleMarkRead(alert.alertId), className: "text-xs font-semibold text-navy-900 hover:underline", children: "Mark as read" }))] })] }, alert.alertId))) }))] }) }));
}
