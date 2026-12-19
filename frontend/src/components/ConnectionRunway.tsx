import { ArrowRight, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import type { ConnectionRiskResult } from '../types/fogm';
import { formatTime, RISK_STYLES } from '../utils/format';

interface ConnectionRunwayProps {
  incomingTrainLabel: string;
  outgoingTrainLabel: string;
  stationName: string;
  predictedArrivalIso: string;
  connectingDepartureIso: string;
  risk: ConnectionRiskResult;
}

/**
 * Visual horizontal timeline ("Connection Runway") derived strictly from ConnectionRiskResult.
 * Helps any beginner immediately see whether the time between two trains is enough to walk across platforms.
 */
export function ConnectionRunway({
  incomingTrainLabel,
  outgoingTrainLabel,
  stationName,
  predictedArrivalIso,
  connectingDepartureIso,
  risk,
}: ConnectionRunwayProps) {
  const style = RISK_STYLES[risk.riskLevel];
  const physicalTransfer = risk.baseStationTransferMinutes + risk.platformChangePenaltyMinutes;
  const safetyBuffer = risk.bufferMinutes + risk.trendAdjustmentMinutes;
  const available = Math.max(0, risk.availableTransferMinutes);

  // Scale bar cleanly against whichever is larger so segments stay proportional & readable
  const scaleMax = Math.max(available, risk.requiredTransferMinutes, 10);
  const transferPct = Math.min(100, (physicalTransfer / scaleMax) * 100);
  const bufferPct = Math.min(100 - transferPct, (safetyBuffer / scaleMax) * 100);
  const availablePct = Math.min(100, (available / scaleMax) * 100);

  const isMissed = risk.availableTransferMinutes <= 0;
  const isShort = risk.remainingMarginMinutes < 0;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-sky-700">
            Visual Time Check at {stationName}
          </div>
          <p className="text-sm text-slate-600">
            Compare the time you <strong>actually have</strong> with the time you{' '}
            <strong>need to walk</strong> to your next train.
          </p>
        </div>
        <div
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${style.badge}`}
        >
          {risk.riskLevel === 'LOW' ? (
            <CheckCircle2 className="w-3.5 h-3.5" />
          ) : isMissed ? (
            <Clock className="w-3.5 h-3.5" />
          ) : (
            <AlertTriangle className="w-3.5 h-3.5" />
          )}
          {isMissed
            ? `Missed by ${Math.abs(risk.availableTransferMinutes)} min`
            : isShort
              ? `Short by ${Math.abs(risk.remainingMarginMinutes)} min`
              : `${risk.remainingMarginMinutes} min extra time`}
        </div>
      </div>

      {/* Arrival -> Departure endpoint labels */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 mb-2">
        <div>
          <span className="font-semibold text-slate-900">{incomingTrainLabel} arrives</span>{' '}
          <span className="text-slate-500">({formatTime(predictedArrivalIso)})</span>
        </div>
        <ArrowRight className="w-3.5 h-3.5 text-slate-400 hidden sm:inline" />
        <div className="sm:text-right">
          <span className="font-semibold text-slate-900">{outgoingTrainLabel} leaves</span>{' '}
          <span className="text-slate-500">({formatTime(connectingDepartureIso)})</span>
        </div>
      </div>

      {/* Bar 1: Time You Have */}
      <div className="mb-3">
        <div className="flex justify-between text-xs mb-1">
          <span className="font-medium text-slate-700">Time you actually have</span>
          <span className={`font-bold ${style.text}`}>
            {risk.availableTransferMinutes <= 0
              ? '0 min (train already left)'
              : `${risk.availableTransferMinutes} min`}
          </span>
        </div>
        <div className="h-5 w-full rounded-full bg-slate-100 overflow-hidden border border-slate-200">
          <div
            className={`h-full transition-all duration-500 ease-out rounded-full ${
              risk.riskLevel === 'LOW'
                ? 'bg-emerald-500'
                : risk.riskLevel === 'MODERATE'
                  ? 'bg-amber-400'
                  : risk.riskLevel === 'HIGH'
                    ? 'bg-orange-500'
                    : 'bg-red-500'
            }`}
            style={{ width: `${Math.max(isMissed ? 0 : 4, availablePct)}%` }}
          />
        </div>
      </div>

      {/* Bar 2: Time You Need */}
      <div>
        <div className="flex justify-between text-xs mb-1">
          <span className="font-medium text-slate-700">Time you need (walk + safety cushion)</span>
          <span className="font-bold text-slate-900">{risk.requiredTransferMinutes} min</span>
        </div>
        <div className="h-5 w-full rounded-full bg-slate-100 overflow-hidden border border-slate-200 flex">
          <div
            className="h-full bg-navy-800 transition-all duration-500 ease-out flex items-center justify-center text-[10px] font-medium text-white truncate px-1"
            style={{ width: `${transferPct}%` }}
            title={`Walking & platform change: ${physicalTransfer} min`}
          >
            {transferPct >= 18 ? `${physicalTransfer}m walk` : ''}
          </div>
          <div
            className="h-full bg-sky-400 transition-all duration-500 ease-out flex items-center justify-center text-[10px] font-semibold text-navy-950 truncate px-1"
            style={{ width: `${bufferPct}%` }}
            title={`Extra safety cushion: ${safetyBuffer} min`}
          >
            {bufferPct >= 14 ? `+${safetyBuffer}m` : ''}
          </div>
        </div>
        <div className="mt-2 flex flex-wrap gap-4 text-[11px] text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-navy-800 inline-block" />
            Walk & change platform: <strong>{physicalTransfer} min</strong>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-sky-400 inline-block" />
            Extra safety cushion: <strong>{safetyBuffer} min</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
