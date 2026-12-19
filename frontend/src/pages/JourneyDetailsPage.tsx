import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FlaskConical,
  Info,
  RefreshCw,
  TrainFront,
} from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { AskFogm } from '../components/AskFogm';
import { ConnectionRunway } from '../components/ConnectionRunway';
import { DemoControlPanel } from '../components/DemoControlPanel';
import { JourneyTimeline } from '../components/JourneyTimeline';
import { ConfidenceBadge, RiskBadge } from '../components/RiskBadge';
import { api } from '../services/api';
import type { AlertNotification, DemoSimulationAction, Journey, RiskLevel } from '../types/fogm';
import { formatDateTime, formatTime, RISK_STYLES } from '../utils/format';

const ACTION_LABELS: Record<DemoSimulationAction, string> = {
  ON_TIME: 'On time',
  DELAY_10: '10 minutes late',
  DELAY_25: '25 minutes late',
  DELAY_45: '45 minutes late',
  CRITICAL_DELAY: '52 minutes late (critical)',
  CONNECTING_DELAYED: 'Connecting train delayed',
  PLATFORM_CHANGE: 'Platform changed',
  ALTERNATIVE_AVAILABLE: 'Backup train added',
  RESET: 'Reset to default',
};

export function JourneyDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [journey, setJourney] = useState<Journey | null>(null);
  const [alerts, setAlerts] = useState<AlertNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);
  const [previousRisk, setPreviousRisk] = useState<RiskLevel | null>(null);
  const [lastActionLabel, setLastActionLabel] = useState<string | null>(null);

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
    if (!id || !journey) return;
    const beforeRisk = journey.overallRiskLevel;
    setSimulating(true);
    try {
      const res = await api.simulateJourney(id, action);
      setPreviousRisk(beforeRisk);
      setLastActionLabel(ACTION_LABELS[action]);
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
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          <div className="h-36 rounded-3xl bg-white border border-slate-200 animate-pulse" />
          <div className="h-44 rounded-2xl bg-white border border-slate-200 animate-pulse" />
        </div>
      ) : error || !journey ? (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-sm text-red-700">
          {error || 'Journey not found'}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Friendly Connection Status Hero Card */}
          <div
            className={`rounded-3xl border-2 bg-white p-5 sm:p-6 shadow-sm ${RISK_STYLES[journey.overallRiskLevel].border}`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
              <div>
                <h1 className="text-2xl font-bold text-navy-900">{journey.title}</h1>
                <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-medium">
                    <FlaskConical className="w-3 h-3" />
                    {journey.isDemo ? 'Demo Journey — Simulated Data' : 'Verified Journey Data'}
                  </span>
                  <span>Last updated: {formatDateTime(journey.lastMonitoredIso)}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <RiskBadge level={journey.overallRiskLevel} />
                <button
                  onClick={() => void loadJourney()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Refresh
                </button>
              </div>
            </div>

            {journey.connections[0] && (
              <div
                className={`rounded-2xl p-4 mt-3 ${RISK_STYLES[journey.overallRiskLevel].bgSoft}`}
              >
                <div className="text-lg font-bold text-navy-900 mb-1">
                  {journey.overallRiskLevel === 'LOW' &&
                    'Looking good — you have plenty of time to change trains.'}
                  {journey.overallRiskLevel === 'MODERATE' &&
                    'Time is getting tight — stay ready to change platforms.'}
                  {journey.overallRiskLevel === 'HIGH' &&
                    'Your connection is at risk — check the backup trains below.'}
                  {journey.overallRiskLevel === 'CRITICAL' &&
                    'Action needed — it is unlikely you will catch your next train.'}
                </div>
                <p className="text-sm text-slate-700">
                  {journey.connections[0].risk.recommendedAction}
                </p>
              </div>
            )}
          </div>

          {/* Simple What-If Simulator */}
          <DemoControlPanel
            onSimulate={handleSimulate}
            loading={simulating}
            currentRiskLevel={journey.overallRiskLevel}
            previousRiskLevel={previousRisk}
            lastActionLabel={lastActionLabel}
          />

          {/* Signature Visual Connection Runway */}
          {journey.connections.map((conn, idx) => {
            const incoming = journey.legs[idx];
            const outgoing = journey.legs[idx + 1];
            if (!incoming || !outgoing) return null;
            return (
              <ConnectionRunway
                key={`runway_${conn.connectionId}`}
                incomingTrainLabel={`Train ${incoming.trainNumber}`}
                outgoingTrainLabel={`Train ${outgoing.trainNumber}`}
                stationName={`${incoming.toStationName} (${incoming.toStationCode})`}
                predictedArrivalIso={incoming.predictedArrivalIso}
                connectingDepartureIso={outgoing.predictedDepartureIso}
                risk={conn.risk}
              />
            );
          })}

          {/* Vertical Simple Journey Timeline */}
          <section>
            <h2 className="text-lg font-bold text-navy-900 mb-3">Your Journey Step by Step</h2>
            <JourneyTimeline journey={journey} />
          </section>

          {/* Compact Ask FogM Assistant */}
          <AskFogm journey={journey} />

          {/* Alternative Train Suggestions + Collapsible Technical Details */}
          {journey.connections.map((conn) => {
            const style = RISK_STYLES[conn.risk.riskLevel];
            return (
              <section key={conn.connectionId} className="space-y-4">
                {conn.risk.shouldShowAlternatives && (
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-orange-500" />
                        <h3 className="text-base font-bold text-navy-900">
                          Helpful Alternative Trains
                        </h3>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200">
                        Simulated Demo Data
                      </span>
                    </div>

                    {conn.alternatives.length === 0 ? (
                      <p className="text-sm text-slate-600">
                        No alternative trains were found in the current data source for this route.
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {conn.alternatives.map((alt) => (
                          <div
                            key={alt.trainNumber}
                            className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
                              alt.isReachable
                                ? 'border-emerald-200 bg-emerald-50/40'
                                : 'border-slate-200 bg-slate-50 opacity-75'
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <TrainFront className="w-5 h-5 text-navy-900 mt-0.5 shrink-0" />
                              <div>
                                <div className="font-semibold text-sm text-navy-900">
                                  {alt.trainNumber} · {alt.trainName}
                                </div>
                                <div className="text-xs text-slate-600">
                                  Leaves {alt.fromStationCode} at{' '}
                                  {formatTime(alt.scheduledDepartureIso)} → Arrives{' '}
                                  {alt.toStationCode} at {formatTime(alt.estimatedArrivalIso)} (
                                  {alt.durationMinutes} min)
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5">{alt.notes}</div>
                              </div>
                            </div>

                            {alt.isReachable ? (
                              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Reachable · {alt.waitingMinutes}m wait
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-slate-200 text-slate-700">
                                <Clock className="w-3.5 h-3.5" />
                                Not reachable
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Collapsible Technical Details (keeps main screen calm for beginners) */}
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                  <button
                    type="button"
                    onClick={() => setShowTechnicalDetails((v) => !v)}
                    className="w-full px-5 py-4 flex items-center justify-between text-sm font-semibold text-navy-900 hover:bg-slate-50 transition-colors"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Info className="w-4 h-4 text-brand-accent" />
                      See calculation &amp; data confidence details
                    </span>
                    {showTechnicalDetails ? (
                      <ChevronUp className="w-4 h-4 text-slate-500" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500" />
                    )}
                  </button>

                  {showTechnicalDetails && (
                    <div className="px-5 pb-5 pt-2 border-t border-slate-100 space-y-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <RiskBadge level={conn.risk.riskLevel} showTechnical />
                        <ConfidenceBadge
                          score={conn.risk.confidence.score}
                          level={conn.risk.confidence.level}
                        />
                      </div>

                      <p className="text-sm text-slate-700">{conn.risk.explanation}</p>

                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <span className="text-slate-500 block">Time you have</span>
                          <span className="font-bold text-navy-900">
                            {conn.risk.availableTransferMinutes} min
                          </span>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <span className="text-slate-500 block">
                            Station walk {conn.risk.isTransferTimeEstimated ? '(est.)' : ''}
                          </span>
                          <span className="font-bold text-navy-900">
                            {conn.risk.baseStationTransferMinutes} min
                          </span>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <span className="text-slate-500 block">
                            Platform change {conn.risk.isPlatformEstimated ? '(est.)' : ''}
                          </span>
                          <span className="font-bold text-navy-900">
                            +{conn.risk.platformChangePenaltyMinutes} min
                          </span>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <span className="text-slate-500 block">Safety cushion</span>
                          <span className="font-bold text-navy-900">
                            +{conn.risk.bufferMinutes + conn.risk.trendAdjustmentMinutes} min
                          </span>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <span className="text-slate-500 block">Margin left</span>
                          <span className={`font-bold ${style.text}`}>
                            {conn.risk.remainingMarginMinutes >= 0
                              ? `+${conn.risk.remainingMarginMinutes} min`
                              : `${conn.risk.remainingMarginMinutes} min`}
                          </span>
                        </div>
                      </div>

                      <div className="text-xs text-slate-500">
                        <strong>Why this confidence score?</strong>{' '}
                        {conn.risk.confidence.reasons.join(' · ')}. Predictions are never guaranteed.
                      </div>
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
}
