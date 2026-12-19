import { ArrowLeftRight, Clock, TrainFront } from 'lucide-react';
import type { Journey } from '../types/fogm';
import { formatTime, RISK_STYLES } from '../utils/format';
import { RiskBadge } from './RiskBadge';

/**
 * Simple, mobile-first vertical journey timeline:
 * Delhi  |  Train 1  |  Haridwar (Change train)  |  Train 2  |  Dehradun
 */
export function JourneyTimeline({ journey }: { journey: Journey }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      <div className="relative pl-8 space-y-5">
        {/* Continuous vertical rail line */}
        <div
          className="absolute left-[11px] top-3 bottom-3 w-0.5 bg-slate-200"
          aria-hidden="true"
        />

        {journey.legs.map((leg, idx) => {
          const connectionAfter = journey.connections[idx];
          const isFirst = idx === 0;
          const isLast = idx === journey.legs.length - 1;

          return (
            <div key={leg.legId} className="space-y-4">
              {/* Starting station (shown before leg 1) */}
              {isFirst && (
                <div className="relative">
                  <span className="absolute -left-8 top-1 w-6 h-6 rounded-full bg-navy-900 border-4 border-white shadow-sm flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-white" />
                  </span>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <div className="text-base font-bold text-navy-900">{leg.fromStationName}</div>
                      <div className="text-xs text-slate-500">
                        Starting station · {leg.fromStationCode}
                        {leg.departurePlatform ? ` · Platform ${leg.departurePlatform}` : ''}
                      </div>
                    </div>
                    <div className="text-sm font-semibold text-navy-900">
                      {formatTime(leg.predictedDepartureIso)}
                    </div>
                  </div>
                </div>
              )}

              {/* Train Leg Pill */}
              <div className="relative rounded-2xl bg-slate-50 border border-slate-200 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-brand-soft text-brand-accent flex items-center justify-center shrink-0">
                      <TrainFront className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-navy-900">
                        Train {idx + 1}: {leg.fromStationCode} → {leg.toStationCode}
                      </div>
                      <div className="text-xs text-slate-500">
                        {leg.trainNumber} · {leg.trainName}
                      </div>
                    </div>
                  </div>
                  {leg.delayMinutes > 0 ? (
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-800">
                      {leg.delayMinutes} min late
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                      On time
                    </span>
                  )}
                </div>
                <div className="mt-2 pt-2 border-t border-slate-200/70 flex flex-wrap gap-4 text-xs text-slate-600">
                  <span>
                    Leaves: <strong>{formatTime(leg.predictedDepartureIso)}</strong>
                  </span>
                  <span>
                    Arrives: <strong>{formatTime(leg.predictedArrivalIso)}</strong>
                  </span>
                  {leg.arrivalPlatform && <span>Arrival Platform {leg.arrivalPlatform}</span>}
                </div>
              </div>

              {/* Transfer Station OR Final Destination */}
              {connectionAfter ? (
                <div className="relative">
                  <span
                    className={`absolute -left-8 top-1 w-6 h-6 rounded-full border-4 border-white shadow-sm ${RISK_STYLES[connectionAfter.risk.riskLevel].dot}`}
                  />
                  <div
                    className={`rounded-2xl border p-4 ${RISK_STYLES[connectionAfter.risk.riskLevel].border} ${RISK_STYLES[connectionAfter.risk.riskLevel].bgSoft}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2">
                        <ArrowLeftRight className="w-4 h-4 text-navy-900" />
                        <span className="text-base font-bold text-navy-900">
                          {leg.toStationName} · Change train
                        </span>
                      </div>
                      <RiskBadge level={connectionAfter.risk.riskLevel} />
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-700">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {connectionAfter.risk.availableTransferMinutes <= 0
                          ? 'No time left to change'
                          : `About ${connectionAfter.risk.availableTransferMinutes} min to change`}
                      </span>
                      <span>
                        Estimated walk: {connectionAfter.risk.requiredTransferMinutes} min
                        {connectionAfter.risk.isTransferTimeEstimated ? ' (est.)' : ''}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                isLast && (
                  <div className="relative">
                    <span className="absolute -left-8 top-1 w-6 h-6 rounded-full bg-brand-accent border-4 border-white shadow-sm flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-white" />
                    </span>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <div className="text-base font-bold text-navy-900">{leg.toStationName}</div>
                        <div className="text-xs text-slate-500">
                          Destination · {leg.toStationCode}
                          {leg.arrivalPlatform ? ` · Platform ${leg.arrivalPlatform}` : ''}
                        </div>
                      </div>
                      <div className="text-sm font-semibold text-navy-900">
                        {formatTime(leg.predictedArrivalIso)}
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
