import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Clock,
  FlaskConical,
  PlusCircle,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { AskFogm } from '../components/AskFogm';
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
      {/* Friendly Greeting */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-navy-900">
            Hello, Passenger 👋
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-0.5">
            Let&apos;s keep your journey on track.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => void loadData(false)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <Link
            to="/journeys/new"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            Add Journey
          </Link>
        </div>
      </div>

      {/* Unread Alert Callout */}
      {unreadCount > 0 && (
        <div className="mb-6 bg-orange-50 border border-orange-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-orange-900">
            <AlertCircle className="w-5 h-5 text-orange-600 shrink-0" />
            <span>
              Your connection has <strong>{unreadCount}</strong> new update
              {unreadCount > 1 ? 's' : ''}.
            </span>
          </div>
          <Link
            to="/notifications"
            className="text-xs font-semibold text-orange-800 hover:underline"
          >
            Open Notifications →
          </Link>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading ? (
        <div className="space-y-4">
          <div className="h-52 rounded-3xl bg-white border border-slate-200 animate-pulse" />
          <div className="h-32 rounded-2xl bg-white border border-slate-200 animate-pulse" />
        </div>
      ) : journeys.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center shadow-sm">
          <h2 className="text-xl font-bold text-navy-900 mb-2">No upcoming journey yet</h2>
          <p className="text-sm text-slate-600 mb-6 max-w-md mx-auto">
            Tell FogM your connecting trains and we&apos;ll watch your transfer time for you.
          </p>
          <Link
            to="/journeys/new"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold"
          >
            <PlusCircle className="w-4 h-4" />
            Start Protecting My Journey
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {journeys.map((journey, idx) => {
            const primaryConn = journey.connections[0];
            const firstLeg = journey.legs[0];
            const nextLeg = journey.legs[1];
            const style = RISK_STYLES[journey.overallRiskLevel];

            return (
              <div key={journey.journeyId} className="space-y-4">
                <div
                  className={`bg-white rounded-3xl border-2 ${style.border} p-5 sm:p-6 shadow-sm transition-all`}
                >
                  {/* Card Header */}
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                        Your Upcoming Journey
                      </div>
                      <h2 className="text-xl sm:text-2xl font-bold text-navy-900">
                        {journey.title}
                      </h2>
                      {firstLeg && nextLeg && (
                        <p className="text-xs sm:text-sm text-slate-600 mt-1">
                          Train 1: {firstLeg.fromStationName} to {firstLeg.toStationName} · Train 2:{' '}
                          {nextLeg.fromStationName} to {nextLeg.toStationName}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <RiskBadge level={journey.overallRiskLevel} />
                      {primaryConn && (
                        <ConfidenceBadge
                          score={primaryConn.risk.confidence.score}
                          level={primaryConn.risk.confidence.level}
                        />
                      )}
                    </div>
                  </div>

                  {/* Friendly Answer Sentence */}
                  {primaryConn && firstLeg && nextLeg && (
                    <div className={`rounded-2xl ${style.bgSoft} border ${style.border} p-4 mb-5`}>
                      <div className="text-base sm:text-lg font-bold text-navy-900 mb-1">
                        {journey.overallRiskLevel === 'LOW' &&
                          'Your journey is safe. Everything looks on schedule.'}
                        {journey.overallRiskLevel === 'MODERATE' &&
                          'Your next train is still reachable, but time is getting short.'}
                        {journey.overallRiskLevel === 'HIGH' &&
                          'Your connection is at risk. Please stay ready and check backup options.'}
                        {journey.overallRiskLevel === 'CRITICAL' &&
                          'Action needed. You may miss your next train without an alternative.'}
                      </div>
                      <p className="text-sm text-slate-700">
                        {firstLeg.delayMinutes > 0
                          ? `Your first train is running ${firstLeg.delayMinutes} minutes late. `
                          : 'Your first train is running on time. '}
                        {primaryConn.risk.availableTransferMinutes <= 0
                          ? 'There is currently no transfer time remaining.'
                          : `You currently have approximately ${primaryConn.risk.availableTransferMinutes} minutes to change trains.`}
                      </p>
                    </div>
                  )}

                  {/* 3 Simple Key Facts */}
                  {primaryConn && firstLeg && nextLeg && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                        <div className="text-xs text-slate-500 mb-0.5">Expected arrival</div>
                        <div className="text-base font-bold text-navy-900">
                          {formatTime(firstLeg.predictedArrivalIso)}
                        </div>
                        <div className="text-xs text-slate-500">at {firstLeg.toStationName}</div>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                        <div className="text-xs text-slate-500 mb-0.5">Next train departs</div>
                        <div className="text-base font-bold text-navy-900">
                          {formatTime(nextLeg.predictedDepartureIso)}
                        </div>
                        <div className="text-xs text-slate-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          In {formatCountdown(nextLeg.predictedDepartureIso)}
                        </div>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                        <div className="text-xs text-slate-500 mb-0.5">Estimated walk time</div>
                        <div className="text-base font-bold text-navy-900">
                          ~{primaryConn.risk.requiredTransferMinutes} min
                          {primaryConn.risk.isTransferTimeEstimated ? ' (est.)' : ''}
                        </div>
                        <div className={`text-xs font-medium ${style.text}`}>
                          {primaryConn.risk.remainingMarginMinutes >= 0
                            ? `${primaryConn.risk.remainingMarginMinutes} min safety margin`
                            : `${Math.abs(primaryConn.risk.remainingMarginMinutes)} min short`}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Primary Action + Trust Line */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-medium">
                        <FlaskConical className="w-3 h-3" />
                        {journey.isDemo ? 'Demo Journey — Simulated Data' : 'Verified Journey Data'}
                      </span>
                      <span>Last updated: {formatDateTime(journey.lastMonitoredIso)}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => void handleDelete(journey.journeyId)}
                        className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-red-600 px-2 py-1"
                        title="Remove journey"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                      <Link
                        to={`/journeys/${journey.journeyId}`}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-accent hover:bg-blue-600 text-white text-sm font-semibold shadow-sm transition-colors"
                      >
                        Understand My Connection
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Compact Ask FogM Assistant for the primary journey */}
                {idx === 0 && <AskFogm journey={journey} />}
              </div>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
}
