import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronUp, Plus, Trash2, TrainFront } from 'lucide-react';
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

export function CreateJourneyPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('Delhi → Haridwar → Dehradun');
  const [passengerCount, setPassengerCount] = useState(1);
  const [preferredBufferMinutes, setPreferredBufferMinutes] = useState(10);
  const [customTransfer, setCustomTransfer] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [legs, setLegs] = useState<LegForm[]>(() => buildPresetLegs('DEL_DDN'));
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

    // Friendly client-side validation
    for (let i = 0; i < legs.length; i++) {
      const l = legs[i];
      if (!l.fromStationName.trim() || !l.toStationName.trim()) {
        setError(`Please enter station names for Train ${i + 1}.`);
        return;
      }
      if (Date.parse(l.scheduledArrivalLocal) <= Date.parse(l.scheduledDepartureLocal)) {
        setError(`Train ${i + 1}: Arrival time must be after departure time.`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await api.createJourney({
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
      });
      navigate(`/journeys/${res.journey.journeyId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your journey. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-navy-900">
            Where are you travelling?
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Pick a popular route below or fill in your connecting trains.
          </p>
        </div>

        {/* 1-Click Route Presets */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6 shadow-sm">
          <div className="text-xs font-semibold text-slate-600 mb-2.5">
            Quick fill a sample route
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['DEL_DDN', 'Delhi → Haridwar → Dehradun'],
                ['BOM_ADI', 'Mumbai → Vadodara → Ahmedabad'],
                ['HWH_NDLS', 'Howrah → Kanpur → New Delhi'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setTitle(label);
                  setLegs(buildPresetLegs(key));
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                  title === label
                    ? 'bg-brand-soft text-brand-accent border-blue-200'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
          {legs.map((leg, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-navy-900">
                  <div className="w-8 h-8 rounded-lg bg-brand-soft text-brand-accent flex items-center justify-center">
                    <TrainFront className="w-4 h-4" />
                  </div>
                  <span>{idx === 0 ? 'First train' : `Connecting train ${idx}`}</span>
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {idx === 0 ? 'Starting station' : 'Connecting station'}
                  </label>
                  <input
                    required
                    value={leg.fromStationName}
                    onChange={(e) => updateLeg(idx, 'fromStationName', e.target.value)}
                    placeholder={idx === 0 ? 'Enter your starting station' : 'Enter connecting station'}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Station code
                  </label>
                  <input
                    required
                    value={leg.fromStationCode}
                    onChange={(e) => updateLeg(idx, 'fromStationCode', e.target.value)}
                    placeholder="e.g., NDLS"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-brand-accent"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {idx === legs.length - 1 ? 'Destination station' : 'Next station (change here)'}
                  </label>
                  <input
                    required
                    value={leg.toStationName}
                    onChange={(e) => updateLeg(idx, 'toStationName', e.target.value)}
                    placeholder={idx === legs.length - 1 ? 'Enter your destination' : 'Enter connecting station'}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Station code
                  </label>
                  <input
                    required
                    value={leg.toStationCode}
                    onChange={(e) => updateLeg(idx, 'toStationCode', e.target.value)}
                    placeholder="e.g., HW"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-brand-accent"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Train number
                  </label>
                  <input
                    required
                    value={leg.trainNumber}
                    onChange={(e) => updateLeg(idx, 'trainNumber', e.target.value)}
                    placeholder={
                      idx === 0 ? 'Enter your first train number' : 'Enter your connecting train number'
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Train name
                  </label>
                  <input
                    required
                    value={leg.trainName}
                    onChange={(e) => updateLeg(idx, 'trainName', e.target.value)}
                    placeholder="e.g., Dehradun Shatabdi Express"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Departure time
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={leg.scheduledDepartureLocal}
                    onChange={(e) => updateLeg(idx, 'scheduledDepartureLocal', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Arrival time
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={leg.scheduledArrivalLocal}
                    onChange={(e) => updateLeg(idx, 'scheduledArrivalLocal', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent"
                  />
                </div>

                {showAdvanced && (
                  <>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Departure platform (optional)
                      </label>
                      <input
                        value={leg.departurePlatform}
                        onChange={(e) => updateLeg(idx, 'departurePlatform', e.target.value)}
                        placeholder="e.g., 2"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Arrival platform (optional)
                      </label>
                      <input
                        value={leg.arrivalPlatform}
                        onChange={(e) => updateLeg(idx, 'arrivalPlatform', e.target.value)}
                        placeholder="e.g., 1"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}

          {/* Collapsible Advanced Journey Settings */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="w-full px-5 py-4 flex items-center justify-between text-sm font-semibold text-navy-900 hover:bg-slate-50 transition-colors"
            >
              <span>Advanced journey settings (optional)</span>
              {showAdvanced ? (
                <ChevronUp className="w-4 h-4 text-slate-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500" />
              )}
            </button>

            {showAdvanced && (
              <div className="px-5 pb-5 pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Trip nickname
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Delhi → Haridwar → Dehradun"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Number of passengers
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={passengerCount}
                    onChange={(e) => setPassengerCount(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Extra safety buffer (minutes)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={90}
                    value={preferredBufferMinutes}
                    onChange={(e) => setPreferredBufferMinutes(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Custom station walking time (minutes, optional)
                  </label>
                  <input
                    type="number"
                    min={3}
                    max={60}
                    value={customTransfer}
                    onChange={(e) => setCustomTransfer(e.target.value)}
                    placeholder="Leave empty to use FogM's station estimate"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            {legs.length < 5 ? (
              <button
                type="button"
                onClick={addConnectingLeg}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <Plus className="w-4 h-4" />
                Add another connecting train
              </button>
            ) : (
              <span />
            )}

            <button
              type="submit"
              disabled={submitting}
              className="px-7 py-3.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-base font-semibold shadow-sm transition-colors disabled:opacity-50"
            >
              {submitting ? 'Setting up protection...' : 'Start Protecting My Journey'}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
