import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api';
export function SettingsPage() {
    const { user, refreshUser } = useAuth();
    const [name, setName] = useState(user?.name || '');
    const [defaultBuffer, setDefaultBuffer] = useState(user?.defaultBufferMinutes ?? 10);
    const [prefs, setPrefs] = useState(user?.notificationPreferences ?? {
        inAppEnabled: true,
        snsEmailOrSmsEnabled: false,
        notifyOnModerate: false,
        notifyOnHigh: true,
        notifyOnCritical: true,
        notifyOnRecovery: true,
        notifyOnAlternatives: true,
    });
    const [saving, setSaving] = useState(false);
    const [savedMsg, setSavedMsg] = useState(null);
    useEffect(() => {
        if (user) {
            setName(user.name);
            setDefaultBuffer(user.defaultBufferMinutes);
            setPrefs(user.notificationPreferences);
        }
    }, [user]);
    const togglePref = (key) => {
        setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
    };
    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        setSavedMsg(null);
        try {
            await api.updateMe({
                name,
                defaultBufferMinutes: defaultBuffer,
                notificationPreferences: prefs,
            });
            await refreshUser();
            setSavedMsg('Preferences saved successfully.');
        }
        finally {
            setSaving(false);
        }
    };
    return (_jsx(AppLayout, { children: _jsxs("div", { className: "max-w-2xl mx-auto", children: [_jsxs("div", { className: "mb-6", children: [_jsx("h1", { className: "text-2xl font-bold text-slate-900", children: "User & Alert Settings" }), _jsx("p", { className: "text-sm text-slate-500", children: "Configure your default transfer buffer and choose which risk events trigger alerts." })] }), _jsxs("form", { onSubmit: (e) => void handleSave(e), className: "space-y-6", children: [_jsxs("div", { className: "bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4", children: [_jsx("h2", { className: "font-semibold text-slate-900", children: "Passenger Profile" }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-700 mb-1", children: "Full Name" }), _jsx("input", { type: "text", required: true, value: name, onChange: (e) => setName(e.target.value), className: "w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-700 mb-1", children: "Default Safety Buffer (minutes)" }), _jsx("input", { type: "number", min: 0, max: 90, value: defaultBuffer, onChange: (e) => setDefaultBuffer(Number(e.target.value)), className: "w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" })] })] }), _jsxs("div", { className: "bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3", children: [_jsx("h2", { className: "font-semibold text-slate-900", children: "Notification Preferences" }), _jsx("p", { className: "text-xs text-slate-500", children: "Amazon SNS external email/SMS delivery is disabled by default in MVP to avoid unverified or paid SMS charges." }), [
                                    ['inAppEnabled', 'Enable In-App Notification Center'],
                                    ['notifyOnHigh', 'Notify on HIGH RISK (likely missed connection)'],
                                    ['notifyOnCritical', 'Urgent alert on CRITICAL RISK'],
                                    ['notifyOnAlternatives', 'Notify when a reachable alternative train is found'],
                                    ['notifyOnRecovery', 'Notify when connection becomes safe again'],
                                    ['notifyOnModerate', 'Notify on MODERATE RISK (tight window)'],
                                    ['snsEmailOrSmsEnabled', 'Publish to configured Amazon SNS Topic (requires subscription)'],
                                ].map(([key, label]) => (_jsxs("label", { className: "flex items-center justify-between gap-3 py-2 border-b border-slate-100 last:border-none cursor-pointer", children: [_jsx("span", { className: "text-sm text-slate-700", children: label }), _jsx("input", { type: "checkbox", checked: prefs[key], onChange: () => togglePref(key), className: "w-4 h-4 accent-navy-900" })] }, key)))] }), savedMsg && (_jsx("div", { className: "p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800", children: savedMsg })), _jsxs("button", { type: "submit", disabled: saving, className: "inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold disabled:opacity-50", children: [_jsx(Save, { className: "w-4 h-4" }), saving ? 'Saving...' : 'Save Preferences'] })] })] }) }));
}
