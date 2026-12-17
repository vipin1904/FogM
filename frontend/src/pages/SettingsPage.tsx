import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api';
import type { NotificationPreferences } from '../types/fogm';

export function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [defaultBuffer, setDefaultBuffer] = useState(user?.defaultBufferMinutes ?? 10);
  const [prefs, setPrefs] = useState<NotificationPreferences>(
    user?.notificationPreferences ?? {
      inAppEnabled: true,
      snsEmailOrSmsEnabled: false,
      notifyOnModerate: false,
      notifyOnHigh: true,
      notifyOnCritical: true,
      notifyOnRecovery: true,
      notifyOnAlternatives: true,
    }
  );
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setDefaultBuffer(user.defaultBufferMinutes);
      setPrefs(user.notificationPreferences);
    }
  }, [user]);

  const togglePref = (key: keyof NotificationPreferences) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async (e: React.FormEvent) => {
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
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">User & Alert Settings</h1>
          <p className="text-sm text-slate-500">
            Configure your default transfer buffer and choose which risk events trigger alerts.
          </p>
        </div>

        <form onSubmit={(e) => void handleSave(e)} className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h2 className="font-semibold text-slate-900">Passenger Profile</h2>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Default Safety Buffer (minutes)
              </label>
              <input
                type="number"
                min={0}
                max={90}
                value={defaultBuffer}
                onChange={(e) => setDefaultBuffer(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <h2 className="font-semibold text-slate-900">Notification Preferences</h2>
            <p className="text-xs text-slate-500">
              Amazon SNS external email/SMS delivery is disabled by default in MVP to avoid
              unverified or paid SMS charges.
            </p>

            {(
              [
                ['inAppEnabled', 'Enable In-App Notification Center'],
                ['notifyOnHigh', 'Notify on HIGH RISK (likely missed connection)'],
                ['notifyOnCritical', 'Urgent alert on CRITICAL RISK'],
                ['notifyOnAlternatives', 'Notify when a reachable alternative train is found'],
                ['notifyOnRecovery', 'Notify when connection becomes safe again'],
                ['notifyOnModerate', 'Notify on MODERATE RISK (tight window)'],
                ['snsEmailOrSmsEnabled', 'Publish to configured Amazon SNS Topic (requires subscription)'],
              ] as Array<[keyof NotificationPreferences, string]>
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center justify-between gap-3 py-2 border-b border-slate-100 last:border-none cursor-pointer"
              >
                <span className="text-sm text-slate-700">{label}</span>
                <input
                  type="checkbox"
                  checked={prefs[key]}
                  onChange={() => togglePref(key)}
                  className="w-4 h-4 accent-navy-900"
                />
              </label>
            ))}
          </div>

          {savedMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
              {savedMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Preferences'}
          </button>
        </form>
      </div>
    </AppLayout>
  );
}
