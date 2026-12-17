import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Clock,
  PlusCircle,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { ConfidenceBadge, RiskBadge } from '../components/RiskBadge';
import { api } from '../services/api';
import type { AlertNotification, Journey } from '../types/fogm';
import { formatCountdown, formatDateTime, formatTime, RISK_STYLES } from '../utils/format';

export function DashboardPage() {
  const [journeys, setJourneys] = useState<Journey[]>([]);
  const [alerts, setAlerts] = useState<AlertNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async (quiet = false) => {
    if (!quiet) setRefreshing(true);
    try {
      const [jRes, aRes] = await Promise.all([api.listJourneys(), api.listNotifications()]);
      setJourneys(jRes.journeys);
      setAlerts(aRes.alerts);
    } finally {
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

  const handleDelete = async (id: string) => {
    await api.deleteJourney(id);
    await loadData(true);
  };

  const unreadCount = alerts.filter((a) => !a.read).length;

  return (
    <AppLayout unreadAlertsCount={unreadCount}>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Active Journeys</h1>
          <p className="text-sm text-slate-500">
            Real-time connection feasibility monitoring · Auto-refreshes every 10s
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => void loadData(false)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <Link
            to="/journeys/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold"
          >
            <PlusCircle className="w-4 h-4" />
            Plan Journey
          </Link>
        </div>
      </div>

      {unreadCount > 0 && (
        <div className="mb-6 bg-orange-50 border border-orange-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-orange-900">
            <AlertCircle className="w-5 h-5 text-orange-600 shrink-0" />
            <span>
              You have <strong>{unreadCount}</strong> unread connection alert
              {unreadCount > 1 ? 's' : ''}.
            </span>
          </div>
          <Link
            to="/notifications"
            className="text-xs font-semibold text-orange-800 hover:underline"
          >
            View Notification Center →
          </Link>
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          Loading your journeys...
        </div>
      ) : journeys.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
          <h2 className="text-lg font-semibold text-slate-900 mb-2">No active journeys yet</h2>
          <p className="text-sm text-slate-500 mb-5">
            Add your connecting Indian Railway trains to start monitoring connection risk.
          </p>
          <Link
            to="/journeys/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold"
          >
            <PlusCircle className="w-4 h-4" />
            Create Your First Journey
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5">
          {journeys.map((journey) => {
            const primaryConn = journey.connections[0];
            const firstLeg = journey.legs[0];
            const nextLeg = journey.legs[1];
            const style = RISK_STYLES[journey.overallRiskLevel];

            return (
              <div
                key={journey.journeyId}
                className={`bg-white rounded-2xl border-2 ${style.border} p-5 shadow-sm transition-shadow hover:shadow-md`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h2 className="text-lg font-bold text-slate-900">{journey.title}</h2>
                      {journey.isDemo && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-amber-100 text-amber-800">
                          Simulated Demo
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500">
                      {journey.passengerCount} passenger{journey.passengerCount > 1 ? 's' : ''} ·
                      Buffer: {journey.preferredBufferMinutes}m · Last updated:{' '}
                      {formatDateTime(journey.lastMonitoredIso)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <RiskBadge level={journey.overallRiskLevel} />
                    {primaryConn && (
                      <ConfidenceBadge
                        score={primaryConn.risk.confidence.score}
                        level={primaryConn.risk.confidence.level}
                      />
                    )}
                  </div>
                </div>

                {primaryConn && firstLeg && nextLeg && (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-[11px] text-slate-500 uppercase">Predicted Arrival</div>
                      <div className="text-sm font-semibold text-slate-900">
                        {formatTime(firstLeg.predictedArrivalIso)} at {firstLeg.toStationCode}
                      </div>
                      <div className="text-xs text-slate-600">
                        {firstLeg.delayMinutes > 0
                          ? `+${firstLeg.delayMinutes}m delay`
                          : 'On schedule'}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-[11px] text-slate-500 uppercase">Next Train</div>
                      <div className="text-sm font-semibold text-slate-900">
                        {nextLeg.trainNumber} · {formatTime(nextLeg.predictedDepartureIso)}
                      </div>
                      <div className="text-xs text-slate-600 truncate">{nextLeg.trainName}</div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-[11px] text-slate-500 uppercase">
                        Transfer Window
                      </div>
                      <div className={`text-sm font-bold ${style.text}`}>
                        {primaryConn.risk.availableTransferMinutes}m available
                      </div>
                      <div className="text-xs text-slate-600">
                        Need {primaryConn.risk.requiredTransferMinutes}m
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-[11px] text-slate-500 uppercase">
                        Connection Countdown
                      </div>
                      <div className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        {formatCountdown(nextLeg.predictedDepartureIso)}
                      </div>
                      <div className="text-xs text-slate-600">Until Train {nextLeg.trainNumber}</div>
                    </div>
                  </div>
                )}

                {primaryConn && (
                  <div className={`p-3 rounded-xl ${style.bgSoft} text-xs text-slate-800 mb-4`}>
                    <strong>Recommended Action:</strong> {primaryConn.risk.recommendedAction}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => void handleDelete(journey.journeyId)}
                    className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                  <Link
                    to={`/journeys/${journey.journeyId}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold"
                  >
                    Open Risk Analysis & Demo Controls
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
}
