import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, ShieldCheck } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { RiskBadge } from '../components/RiskBadge';
import { api } from '../services/api';
import type { AlertNotification } from '../types/fogm';
import { formatDateTime } from '../utils/format';

export function NotificationsPage() {
  const [alerts, setAlerts] = useState<AlertNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAlerts = useCallback(async () => {
    try {
      const res = await api.listNotifications();
      setAlerts(res.alerts);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAlerts();
  }, [loadAlerts]);

  const handleMarkRead = async (id: string) => {
    await api.markNotificationRead(id);
    await loadAlerts();
  };

  const handleMarkAll = async () => {
    await api.markAllNotificationsRead();
    await loadAlerts();
  };

  const unreadCount = alerts.filter((a) => !a.read).length;

  return (
    <AppLayout unreadAlertsCount={unreadCount}>
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Notification Center</h1>
            <p className="text-sm text-slate-500">
              Deduplicated, actionable alerts — FogM suppresses duplicate notifications for the same
              risk state.
            </p>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={() => void handleMarkAll()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <CheckCheck className="w-4 h-4" />
              Mark All Read
            </button>
          )}
        </div>

        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
            Loading notifications...
          </div>
        ) : alerts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
            <Bell className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <h2 className="font-semibold text-slate-900 mb-1">No alerts yet</h2>
            <p className="text-sm text-slate-500">
              Alerts appear here when a connection escalates to High/Critical risk, recovers, or
              finds a reachable alternative.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div
                key={alert.alertId}
                className={`rounded-2xl border p-4 transition-colors ${
                  alert.read
                    ? 'bg-white border-slate-200'
                    : 'bg-sky-50/50 border-sky-200 shadow-sm'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <RiskBadge level={alert.riskLevel} />
                    <span className="text-xs font-semibold text-slate-900">{alert.title}</span>
                    {alert.isSimulated && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-100 text-amber-800">
                        Demo
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-400">
                    {formatDateTime(alert.createdAtIso)}
                  </span>
                </div>

                <p className="text-sm text-slate-700 mb-2">{alert.message}</p>
                <p className="text-xs text-slate-600 mb-3">
                  <strong>Action:</strong> {alert.recommendedAction}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                  <div className="flex items-center gap-3 text-slate-500">
                    <Link
                      to={`/journeys/${alert.journeyId}`}
                      className="text-sky-600 font-medium hover:underline"
                    >
                      {alert.journeyTitle}
                    </Link>
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      {alert.snsPublished ? 'Published to Amazon SNS' : 'In-App Center'}
                    </span>
                  </div>

                  {!alert.read && (
                    <button
                      onClick={() => void handleMarkRead(alert.alertId)}
                      className="text-xs font-semibold text-navy-900 hover:underline"
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
