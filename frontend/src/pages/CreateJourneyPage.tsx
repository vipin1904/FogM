import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, TrainFront } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { api } from '../services/api';

interface LegForm {
  trainNumber: string;
  trainName: string;
  fromStationCode: string;
  fromStationName: string;
  toStationCode: string;
  toStationName: string;
  scheduledDepartureLocal: string;
  scheduledArrivalLocal: string;
  departurePlatform: string;
  arrivalPlatform: string;
}

function toLocalInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function buildPresetLegs(preset: 'DEL_DDN' | 'BOM_ADI' | 'HWH_NDLS'): LegForm[] {
  const base = new Date();
  base.setDate(base.getDate() + 1);

  if (preset === 'DEL_DDN') {
    base.setHours(4, 15, 0, 0);
    const l1Arr = new Date(base.getTime() + 195 * 60_000);
    const l2Dep = new Date(l1Arr.getTime() + 55 * 60_000);
    const l2Arr = new Date(l2Dep.getTime() + 85 * 60_000);
    return [
      {
        trainNumber: '12017',
        trainName: 'Dehradun Shatabdi Express',
        fromStationCode: 'NDLS',
        fromStationName: 'New Delhi',
        toStationCode: 'HW',
        toStationName: 'Haridwar Junction',
        scheduledDepartureLocal: toLocalInput(base),
        scheduledArrivalLocal: toLocalInput(l1Arr),
        departurePlatform: '2',
        arrivalPlatform: '1',
      },
      {
        trainNumber: '14119',
        trainName: 'Kathgodam - Dehradun Express',
        fromStationCode: 'HW',
        fromStationName: 'Haridwar Junction',
        toStationCode: 'DDN',
        toStationName: 'Dehradun',
        scheduledDepartureLocal: toLocalInput(l2Dep),
        scheduledArrivalLocal: toLocalInput(l2Arr),
        departurePlatform: '3',
        arrivalPlatform: '1',
      },
    ];
  }

  if (preset === 'HWH_NDLS') {
    base.setHours(16, 50, 0, 0);
    const l1Arr = new Date(base.getTime() + 620 * 60_000);
    const l2Dep = new Date(l1Arr.getTime() + 50 * 60_000);
    const l2Arr = new Date(l2Dep.getTime() + 330 * 60_000);
    return [
      {
        trainNumber: '12301',
        trainName: 'Howrah Rajdhani Express',
        fromStationCode: 'HWH',
        fromStationName: 'Howrah Junction',
        toStationCode: 'CNB',
        toStationName: 'Kanpur Central',
        scheduledDepartureLocal: toLocalInput(base),
        scheduledArrivalLocal: toLocalInput(l1Arr),
        departurePlatform: '9',
        arrivalPlatform: '4',
      },
      {
        trainNumber: '12451',
        trainName: 'Shram Shakti Express',
        fromStationCode: 'CNB',
        fromStationName: 'Kanpur Central',
        toStationCode: 'NDLS',
        toStationName: 'New Delhi',
        scheduledDepartureLocal: toLocalInput(l2Dep),
        scheduledArrivalLocal: toLocalInput(l2Arr),
        departurePlatform: '2',
        arrivalPlatform: '6',
      },
    ];
  }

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

function defaultLegs(): LegForm[] {
  return buildPresetLegs('BOM_ADI');
}

export function CreateJourneyPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [passengerCount, setPassengerCount] = useState(1);
  const [preferredBufferMinutes, setPreferredBufferMinutes] = useState(10);
  const [customTransfer, setCustomTransfer] = useState('');
  const [legs, setLegs] = useState<LegForm[]>(defaultLegs);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const updateLeg = (idx: number, field: keyof LegForm, value: string) => {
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

  const removeLeg = (idx: number) => {
    if (legs.length <= 2) return;
    setLegs((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create journey');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Plan Connecting Journey</h1>
          <p className="text-sm text-slate-500">
            Pick a quick route preset below or enter your own connecting Indian Railway trains.
          </p>
        </div>

        {/* 1-Click Popular Route Presets */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6 shadow-sm">
          <div className="text-xs font-semibold text-slate-700 mb-2">
            Quick Fill Popular Indian Railway Routes
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setTitle('Delhi → Haridwar → Dehradun');
                setLegs(buildPresetLegs('DEL_DDN'));
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors"
            >
              Delhi → Haridwar → Dehradun
            </button>
            <button
              type="button"
              onClick={() => {
                setTitle('Mumbai → Vadodara → Ahmedabad');
                setLegs(buildPresetLegs('BOM_ADI'));
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors"
            >
              Mumbai → Vadodara → Ahmedabad
            </button>
            <button
              type="button"
              onClick={() => {
                setTitle('Howrah → Kanpur → New Delhi');
                setLegs(buildPresetLegs('HWH_NDLS'));
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors"
            >
              Howrah → Kanpur → New Delhi
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Journey Title (optional)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Mumbai → Vadodara → Ahmedabad"
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Passengers</label>
              <input
                type="number"
                min={1}
                max={20}
                value={passengerCount}
                onChange={(e) => setPassengerCount(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Preferred Safety Buffer (minutes)
              </label>
              <input
                type="number"
                min={0}
                max={90}
                value={preferredBufferMinutes}
                onChange={(e) => setPreferredBufferMinutes(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Override Station Transfer Time (minutes, optional)
              </label>
              <input
                type="number"
                min={3}
                max={60}
                value={customTransfer}
                onChange={(e) => setCustomTransfer(e.target.value)}
                placeholder="Leave blank to use FogM station profile / estimate"
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          {legs.map((leg, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-semibold text-slate-900">
                  <TrainFront className="w-4 h-4 text-sky-600" />
                  <span>Train {idx + 1}</span>
                </div>
                {legs.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeLeg(idx)}
                    className="text-xs text-red-600 hover:underline inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Train Number</label>
                  <input
                    required
                    value={leg.trainNumber}
                    onChange={(e) => updateLeg(idx, 'trainNumber', e.target.value)}
                    placeholder="12017"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Train Name</label>
                  <input
                    required
                    value={leg.trainName}
                    onChange={(e) => updateLeg(idx, 'trainName', e.target.value)}
                    placeholder="Dehradun Shatabdi Express"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">From Station Code</label>
                  <input
                    required
                    value={leg.fromStationCode}
                    onChange={(e) => updateLeg(idx, 'fromStationCode', e.target.value)}
                    placeholder="NDLS"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">From Station Name</label>
                  <input
                    required
                    value={leg.fromStationName}
                    onChange={(e) => updateLeg(idx, 'fromStationName', e.target.value)}
                    placeholder="New Delhi"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">To Station Code</label>
                  <input
                    required
                    value={leg.toStationCode}
                    onChange={(e) => updateLeg(idx, 'toStationCode', e.target.value)}
                    placeholder="HW"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">To Station Name</label>
                  <input
                    required
                    value={leg.toStationName}
                    onChange={(e) => updateLeg(idx, 'toStationName', e.target.value)}
                    placeholder="Haridwar Junction"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Scheduled Departure</label>
                  <input
                    type="datetime-local"
                    required
                    value={leg.scheduledDepartureLocal}
                    onChange={(e) => updateLeg(idx, 'scheduledDepartureLocal', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Scheduled Arrival</label>
                  <input
                    type="datetime-local"
                    required
                    value={leg.scheduledArrivalLocal}
                    onChange={(e) => updateLeg(idx, 'scheduledArrivalLocal', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">
                    Departure Platform (optional)
                  </label>
                  <input
                    value={leg.departurePlatform}
                    onChange={(e) => updateLeg(idx, 'departurePlatform', e.target.value)}
                    placeholder="2"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">
                    Arrival Platform (optional)
                  </label>
                  <input
                    value={leg.arrivalPlatform}
                    onChange={(e) => updateLeg(idx, 'arrivalPlatform', e.target.value)}
                    placeholder="1"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>
            </div>
          ))}

          <div className="flex flex-wrap items-center justify-between gap-3">
            {legs.length < 5 ? (
              <button
                type="button"
                onClick={addConnectingLeg}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <Plus className="w-4 h-4" />
                Add Another Connecting Train
              </button>
            ) : (
              <span />
            )}

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold disabled:opacity-50"
            >
              {submitting ? 'Creating...' : 'Save & Analyze Connection'}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
