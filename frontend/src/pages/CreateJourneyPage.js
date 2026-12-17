import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, TrainFront } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { api } from '../services/api';
function toLocalInput(date) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
function defaultLegs() {
    const base = new Date();
    base.setDate(base.getDate() + 1);
    base.setHours(6, 0, 0, 0);
    const l1Arr = new Date(base.getTime() + 180 * 60_000);
    const l2Dep = new Date(l1Arr.getTime() + 45 * 60_000);
    const l2Arr = new Date(l2Dep.getTime() + 110 * 60_000);
    return [
        {
            trainNumber: '12951',
            trainName: 'Mumbai Rajdhani Express',
            fromStationCode: 'MMCT',
            fromStationName: 'Mumbai Central',
            toStationCode: 'BRC',
            toStationName: 'Vadodara Junction',
            scheduledDepartureLocal: toLocalInput(base),
            scheduledArrivalLocal: toLocalInput(l1Arr),
            departurePlatform: '2',
            arrivalPlatform: '1',
        },
        {
            trainNumber: '12933',
            trainName: 'Karnavati Express',
            fromStationCode: 'BRC',
            fromStationName: 'Vadodara Junction',
            toStationCode: 'ADI',
            toStationName: 'Ahmedabad Junction',
            scheduledDepartureLocal: toLocalInput(l2Dep),
            scheduledArrivalLocal: toLocalInput(l2Arr),
            departurePlatform: '4',
            arrivalPlatform: '2',
        },
    ];
}
export function CreateJourneyPage() {
    const navigate = useNavigate();
    const [title, setTitle] = useState('');
    const [passengerCount, setPassengerCount] = useState(1);
    const [preferredBufferMinutes, setPreferredBufferMinutes] = useState(10);
    const [customTransfer, setCustomTransfer] = useState('');
    const [legs, setLegs] = useState(defaultLegs);
    const [error, setError] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const updateLeg = (idx, field, value) => {
        setLegs((prev) => prev.map((l, i) => (i === idx ? { ...l, [field]: value } : l)));
    };
    const addConnectingLeg = () => {
        const last = legs[legs.length - 1];
        const lastArr = new Date(last.scheduledArrivalLocal);
        const dep = new Date(lastArr.getTime() + 50 * 60_000);
        const arr = new Date(dep.getTime() + 120 * 60_000);
        setLegs((prev) => [
            ...prev,
            {
                trainNumber: '',
                trainName: '',
                fromStationCode: last.toStationCode,
                fromStationName: last.toStationName,
                toStationCode: '',
                toStationName: '',
                scheduledDepartureLocal: toLocalInput(dep),
                scheduledArrivalLocal: toLocalInput(arr),
                departurePlatform: '',
                arrivalPlatform: '',
            },
        ]);
    };
    const removeLeg = (idx) => {
        if (legs.length <= 2)
            return;
        setLegs((prev) => prev.filter((_, i) => i !== idx));
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSubmitting(true);
        try {
            const payload = {
                title: title.trim() || undefined,
                passengerCount,
                preferredBufferMinutes,
                customStationTransferMinutes: customTransfer ? Number(customTransfer) : undefined,
                isDemo: true,
                legs: legs.map((l) => ({
                    trainNumber: l.trainNumber,
                    trainName: l.trainName,
                    fromStationCode: l.fromStationCode,
                    fromStationName: l.fromStationName,
                    toStationCode: l.toStationCode,
                    toStationName: l.toStationName,
                    scheduledDepartureIso: new Date(l.scheduledDepartureLocal).toISOString(),
                    scheduledArrivalIso: new Date(l.scheduledArrivalLocal).toISOString(),
                    departurePlatform: l.departurePlatform || undefined,
                    arrivalPlatform: l.arrivalPlatform || undefined,
                })),
            };
            const res = await api.createJourney(payload);
            navigate(`/journeys/${res.journey.journeyId}`);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create journey');
        }
        finally {
            setSubmitting(false);
        }
    };
    return (_jsx(AppLayout, { children: _jsxs("div", { className: "max-w-3xl mx-auto", children: [_jsxs("div", { className: "mb-6", children: [_jsx("h1", { className: "text-2xl font-bold text-slate-900", children: "Plan Connecting Journey" }), _jsx("p", { className: "text-sm text-slate-500", children: "Enter your connecting Indian Railway trains. FogM will compute station transfer times, platform allowances, and connection risk." })] }), error && (_jsx("div", { className: "mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700", children: error })), _jsxs("form", { onSubmit: (e) => void handleSubmit(e), className: "space-y-6", children: [_jsxs("div", { className: "bg-white rounded-2xl border border-slate-200 p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-4", children: [_jsxs("div", { className: "sm:col-span-2", children: [_jsx("label", { className: "block text-xs font-medium text-slate-700 mb-1", children: "Journey Title (optional)" }), _jsx("input", { type: "text", value: title, onChange: (e) => setTitle(e.target.value), placeholder: "e.g., Mumbai \u2192 Vadodara \u2192 Ahmedabad", className: "w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-700 mb-1", children: "Passengers" }), _jsx("input", { type: "number", min: 1, max: 20, value: passengerCount, onChange: (e) => setPassengerCount(Number(e.target.value)), className: "w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-700 mb-1", children: "Preferred Safety Buffer (minutes)" }), _jsx("input", { type: "number", min: 0, max: 90, value: preferredBufferMinutes, onChange: (e) => setPreferredBufferMinutes(Number(e.target.value)), className: "w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" })] }), _jsxs("div", { className: "sm:col-span-2", children: [_jsx("label", { className: "block text-xs font-medium text-slate-700 mb-1", children: "Override Station Transfer Time (minutes, optional)" }), _jsx("input", { type: "number", min: 3, max: 60, value: customTransfer, onChange: (e) => setCustomTransfer(e.target.value), placeholder: "Leave blank to use FogM station profile / estimate", className: "w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" })] })] }), legs.map((leg, idx) => (_jsxs("div", { className: "bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-2 font-semibold text-slate-900", children: [_jsx(TrainFront, { className: "w-4 h-4 text-sky-600" }), _jsxs("span", { children: ["Train ", idx + 1] })] }), legs.length > 2 && (_jsxs("button", { type: "button", onClick: () => removeLeg(idx), className: "text-xs text-red-600 hover:underline inline-flex items-center gap-1", children: [_jsx(Trash2, { className: "w-3.5 h-3.5" }), "Remove"] }))] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-600 mb-1", children: "Train Number" }), _jsx("input", { required: true, value: leg.trainNumber, onChange: (e) => updateLeg(idx, 'trainNumber', e.target.value), placeholder: "12017", className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-600 mb-1", children: "Train Name" }), _jsx("input", { required: true, value: leg.trainName, onChange: (e) => updateLeg(idx, 'trainName', e.target.value), placeholder: "Dehradun Shatabdi Express", className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-600 mb-1", children: "From Station Code" }), _jsx("input", { required: true, value: leg.fromStationCode, onChange: (e) => updateLeg(idx, 'fromStationCode', e.target.value), placeholder: "NDLS", className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm uppercase" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-600 mb-1", children: "From Station Name" }), _jsx("input", { required: true, value: leg.fromStationName, onChange: (e) => updateLeg(idx, 'fromStationName', e.target.value), placeholder: "New Delhi", className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-600 mb-1", children: "To Station Code" }), _jsx("input", { required: true, value: leg.toStationCode, onChange: (e) => updateLeg(idx, 'toStationCode', e.target.value), placeholder: "HW", className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm uppercase" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-600 mb-1", children: "To Station Name" }), _jsx("input", { required: true, value: leg.toStationName, onChange: (e) => updateLeg(idx, 'toStationName', e.target.value), placeholder: "Haridwar Junction", className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-600 mb-1", children: "Scheduled Departure" }), _jsx("input", { type: "datetime-local", required: true, value: leg.scheduledDepartureLocal, onChange: (e) => updateLeg(idx, 'scheduledDepartureLocal', e.target.value), className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-600 mb-1", children: "Scheduled Arrival" }), _jsx("input", { type: "datetime-local", required: true, value: leg.scheduledArrivalLocal, onChange: (e) => updateLeg(idx, 'scheduledArrivalLocal', e.target.value), className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-600 mb-1", children: "Departure Platform (optional)" }), _jsx("input", { value: leg.departurePlatform, onChange: (e) => updateLeg(idx, 'departurePlatform', e.target.value), placeholder: "2", className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-600 mb-1", children: "Arrival Platform (optional)" }), _jsx("input", { value: leg.arrivalPlatform, onChange: (e) => updateLeg(idx, 'arrivalPlatform', e.target.value), placeholder: "1", className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" })] })] })] }, idx))), _jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [legs.length < 5 ? (_jsxs("button", { type: "button", onClick: addConnectingLeg, className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50", children: [_jsx(Plus, { className: "w-4 h-4" }), "Add Another Connecting Train"] })) : (_jsx("span", {})), _jsx("button", { type: "submit", disabled: submitting, className: "px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold disabled:opacity-50", children: submitting ? 'Creating...' : 'Save & Analyze Connection' })] })] })] }) }));
}
