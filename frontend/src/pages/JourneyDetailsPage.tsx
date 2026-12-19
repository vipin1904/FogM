import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Info,
  RefreshCw,
  TrainFront,
} from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { DemoControlPanel } from '../components/DemoControlPanel';
import { JourneyTimeline } from '../components/JourneyTimeline';
import { ConfidenceBadge, RiskBadge } from '../components/RiskBadge';
import { api } from '../services/api';
import type { AlertNotification, DemoSimulationAction, Journey } from '../types/fogm';
import { formatDateTime, formatTime, RISK_STYLES } from '../utils/format';

export function JourneyDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [journey, setJourney] = useState<Journey | null>(null);
  const [alerts, setAlerts] = useState<AlertNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadJourney = useCallback(async () => {
    if (!id) return;
    try {
      const [jRes, aRes] = await Promise.all([api.getJourney(id), api.listNotifications()]);
      setJourney(jRes.journey);
      setAlerts(aRes.alerts);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load journey');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadJourney();
    const timer = setInterval(() => void loadJourney(), 10_000);
    return () => clearInterval(timer);
  }, [loadJourney]);

  const handleSimulate = async (action: DemoSimulationAction) => {
    if (!id) return;
    setSimulating(true);
    try {
      const res = await api.simulateJourney(id, action);
      setJourney(res.journey);
      const aRes = await api.listNotifications();
      setAlerts(aRes.alerts);
    } finally {
      setSimulating(false);
    }
  };

  const unreadCount = alerts.filter((a) => !a.read).length;

  return (
    <AppLayout unreadAlertsCount={unreadCount}>
      <div className="mb-4">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Dashboard
        </Link>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          Loading journey analysis...
        </div>
      ) : error || !journey ? (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-sm text-red-700">
          {error || 'Journey not found'}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Header */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="text-2xl font-bold text-slate-900">{journey.title}</h1>
                <RiskBadge level={journey.overallRiskLevel} />
              </div>
              <p className="text-xs text-slate-500">
                {journey.passengerCount} passenger{journey.passengerCount > 1 ? 's' : ''} · Safety
                buffer: {journey.preferredBufferMinutes}m · Last monitored:{' '}
                {formatDateTime(journey.lastMonitoredIso)}
              </p>
            </div>
            <button
              onClick={() => void loadJourney()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh Status
            </button>
          </div>

          {/* Plain-English "Can I make my next train?" Answer Banner */}
          {journey.connections[0] && (
            <div
              className={`rounded-2xl border-2 p-5 shadow-sm ${RISK_STYLES[journey.overallRiskLevel].border} ${RISK_STYLES[journey.overallRiskLevel].bgSoft}`}
            >
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Can I Make My Next Train?
              </div>
              <div className="text-xl font-bold text-slate-900 mb-1">
                {journey.overallRiskLevel === 'LOW' && 'Yes — You are comfortably on track.'}
                {journey.overallRiskLevel === 'MODERATE' &&
                  'Yes, but it is getting tight — keep watching.'}
                {journey.overallRiskLevel === 'HIGH' &&
                  'Unlikely — Your connection is at high risk.'}
                {journey.overallRiskLevel === 'CRITICAL' &&
                  'Very Unlikely — Prepare to take an alternative train.'}
              </div>
              <p className="text-sm text-slate-700">{journey.connections[0].risk.recommendedAction}</p>
            </div>
          )}

          {/* Demo Simulation Control Panel */}
          <DemoControlPanel onSimulate={handleSimulate} loading={simulating} />

          {/* Visual Journey Timeline */}
          <section>
            <h2 className="text-lg font-bold text-slate-900 mb-3">Journey Timeline</h2>
            <JourneyTimeline journey={journey} />
          </section>

          {/* Connection-Risk Analysis & Alternative Trains */}
          {journey.connections.map((conn) => {
            const style = RISK_STYLES[conn.risk.riskLevel];
            return (
              <section key={conn.connectionId} className="space-y-4">
                <div className={`rounded-2xl border-2 ${style.border} bg-white p-5 shadow-sm`}>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <h2 className="text-lg font-bold text-slate-900">{conn.risk.headline}</h2>
                    <div className="flex items-center gap-2">
                      <RiskBadge level={conn.risk.riskLevel} />
                      <ConfidenceBadge
                        score={conn.risk.confidence.score}
                        level={conn.risk.confidence.level}
                      />
                    </div>
                  </div>

                  <p className="text-sm text-slate-800 mb-3">{conn.risk.explanation}</p>

                  <div className={`p-3.5 rounded-xl ${style.bgSoft} text-sm text-slate-900 mb-4`}>
                    <strong>Recommended Action:</strong> {conn.risk.recommendedAction}
                  </div>

                  {/* Math Breakdown */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs mb-4">
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                      <span className="text-slate-500 block">Available Time</span>
                      <span className="font-bold text-slate-900">
                        {conn.risk.availableTransferMinutes} min
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                      <span className="text-slate-500 block">
                        Station Transfer {conn.risk.isTransferTimeEstimated ? '(Est.)' : ''}
                      </span>
                      <span className="font-bold text-slate-900">
                        {conn.risk.baseStationTransferMinutes} min
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                      <span className="text-slate-500 block">
                        Platform Change {conn.risk.isPlatformEstimated ? '(Est.)' : ''}
                      </span>
                      <span className="font-bold text-slate-900">
                        +{conn.risk.platformChangePenaltyMinutes} min
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                      <span className="text-slate-500 block">Safety Buffer + Trend</span>
                      <span className="font-bold text-slate-900">
                        +{conn.risk.bufferMinutes + conn.risk.trendAdjustmentMinutes} min
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                      <span className="text-slate-500 block">Remaining Margin</span>
                      <span className={`font-bold ${style.text}`}>
                        {conn.risk.remainingMarginMinutes >= 0
                          ? `+${conn.risk.remainingMarginMinutes} min`
                          : `${conn.risk.remainingMarginMinutes} min`}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <Info className="w-3.5 h-3.5 shrink-0" />
                    <span>Confidence factors: {conn.risk.confidence.reasons.join(' · ')}</span>
                  </div>
                </div>

                {/* Alternative Train Suggestions */}
                {conn.risk.shouldShowAlternatives && (
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-orange-500" />
                        <h3 className="text-base font-bold text-slate-900">
                          Alternative Train Suggestions
                        </h3>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-100 text-amber-800">
                        Simulated Demo Data · Verify on NTES/IRCTC
                      </span>
                    </div>

                    {conn.alternatives.length === 0 ? (
                      <p className="text-sm text-slate-600">
                        No alternative trains were found in the current data source for this
                        corridor.
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {conn.alternatives.map((alt) => (
                          <div
                            key={alt.trainNumber}
                            className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                              alt.isReachable
                                ? 'border-emerald-200 bg-emerald-50/40'
                                : 'border-slate-200 bg-slate-50 opacity-75'
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <TrainFront className="w-5 h-5 text-navy-900 mt-0.5 shrink-0" />
                              <div>
                                <div className="font-semibold text-sm text-slate-900">
                                  {alt.trainNumber} · {alt.trainName}
                                </div>
                                <div className="text-xs text-slate-600">
                                  Departs {alt.fromStationCode} at{' '}
                                  {formatTime(alt.scheduledDepartureIso)} → Arrives{' '}
                                  {alt.toStationCode} at {formatTime(alt.estimatedArrivalIso)} (
                                  {alt.durationMinutes}m)
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5">{alt.notes}</div>
                              </div>
                            </div>

                            <div className="text-right">
                              {alt.isReachable ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Reachable · {alt.waitingMinutes}m wait
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-200 text-slate-700">
                                  <Clock className="w-3.5 h-3.5" />
                                  Not Reachable
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
}
