import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, ShieldCheck } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { RiskBadge } from '../components/RiskBadge';
import { api } from '../services/api';
import type { AlertNotification } from '../types/fogm';
import { formatDateTime, RISK_STYLES } from '../utils/format';

function friendlyHeading(alert: AlertNotification): string {
  switch (alert.eventType) {
    case 'CONNECTION_RECOVERED':
      return 'Good news! Your connection looks safe again.';
    case 'ALTERNATIVE_FOUND':
      return 'An alternative journey option has been identified.';
    case 'RISK_CRITICAL':
      return 'Your connection needs urgent attention.';
    case 'RISK_HIGH':
      return 'Your connection needs attention.';
    case 'RISK_MODERATE':
    default:
      return 'Your available transfer time has become shorter.';
  }
}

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
      <div className="max-w-3xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-navy-900">Notifications</h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Only important updates — no duplicate alerts or buzzing for tiny slips.
            </p>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={() => void handleMarkAll()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-navy-900 hover:bg-slate-50"
            >
              <CheckCheck className="w-4 h-4" />
              Mark all read
            </button>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">
            <div className="h-28 rounded-2xl bg-white border border-slate-200 animate-pulse" />
            <div className="h-28 rounded-2xl bg-white border border-slate-200 animate-pulse" />
          </div>
        ) : alerts.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center shadow-sm">
            <Bell className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <h2 className="font-bold text-navy-900 mb-1">All quiet right now</h2>
            <p className="text-sm text-slate-600">
              We&apos;ll notify you here if your transfer time shrinks, a backup train is found, or
              your connection becomes safe again.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {alerts.map((alert) => {
              const style = RISK_STYLES[alert.riskLevel];
              return (
                <div
                  key={alert.alertId}
                  className={`rounded-2xl border-2 p-5 transition-colors ${
                    alert.read ? 'bg-white border-slate-200' : `${style.bgSoft} ${style.border}`
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <RiskBadge level={alert.riskLevel} />
                      {alert.isSimulated && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-50 text-amber-800 border border-amber-200">
                          Demo Data
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-500">
                      {formatDateTime(alert.createdAtIso)}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-navy-900 mb-2">
                    {friendlyHeading(alert)}
                  </h3>

                  <div className="space-y-1.5 text-sm text-slate-700 mb-3">
                    <p>
                      <strong className="text-navy-900">What happened:</strong> {alert.title}
                    </p>
                    <p>
                      <strong className="text-navy-900">Why it matters:</strong> {alert.message}
                    </p>
                    <p>
                      <strong className="text-navy-900">What you can do:</strong>{' '}
                      {alert.recommendedAction}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200/70 text-xs">
                    <div className="flex flex-wrap items-center gap-3 text-slate-500">
                      <Link
                        to={`/journeys/${alert.journeyId}`}
                        className="text-brand-accent font-semibold hover:underline"
                      >
                        View {alert.journeyTitle}
                      </Link>
                      <span className="inline-flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        {alert.snsPublished ? 'Sent via Amazon SNS' : 'Saved in app'}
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
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
