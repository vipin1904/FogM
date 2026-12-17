import { ArrowRight, Clock, MapPin, Train } from 'lucide-react';
import type { Journey } from '../types/fogm';
import { formatTime, RISK_STYLES } from '../utils/format';
import { RiskBadge } from './RiskBadge';

export function JourneyTimeline({ journey }: { journey: Journey }) {
  return (
    <div className="space-y-4">
      {journey.legs.map((leg, idx) => {
        const connectionAfter = journey.connections[idx];
        return (
          <div key={leg.legId} className="space-y-3">
            {/* Train Leg Card */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-navy-900 text-white flex items-center justify-center">
                    <Train className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">
                      Train {leg.trainNumber} · {leg.trainName}
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <span>{leg.statusText}</span>
                      {leg.isSimulated && (
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                          Simulated
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                {leg.delayMinutes > 0 ? (
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-800">
                    +{leg.delayMinutes}m Delayed
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                    On Time
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-3 pt-2 border-t border-slate-100">
                <div>
                  <div className="text-xs text-slate-500 uppercase tracking-wide">Departure</div>
                  <div className="font-semibold text-slate-900">
                    {leg.fromStationName} ({leg.fromStationCode})
                  </div>
                  <div className="text-sm text-slate-700">
                    Sched: {formatTime(leg.scheduledDepartureIso)}
                    {leg.predictedDepartureIso !== leg.scheduledDepartureIso && (
                      <span className="ml-2 text-orange-700 font-medium">
                        Est: {formatTime(leg.predictedDepartureIso)}
                      </span>
                    )}
                  </div>
                  {leg.departurePlatform && (
                    <div className="text-xs text-slate-500">Platform {leg.departurePlatform}</div>
                  )}
                </div>

                <div className="hidden sm:flex items-center justify-center text-slate-400">
                  <div className="h-px flex-1 bg-slate-200" />
                  <ArrowRight className="w-4 h-4 mx-2" />
                  <div className="h-px flex-1 bg-slate-200" />
                </div>

                <div className="sm:text-right">
                  <div className="text-xs text-slate-500 uppercase tracking-wide">Arrival</div>
                  <div className="font-semibold text-slate-900">
                    {leg.toStationName} ({leg.toStationCode})
                  </div>
                  <div className="text-sm text-slate-700">
                    Sched: {formatTime(leg.scheduledArrivalIso)}
                    {leg.delayMinutes > 0 && (
                      <span className="ml-2 text-orange-700 font-semibold">
                        Est: {formatTime(leg.predictedArrivalIso)}
                      </span>
                    )}
                  </div>
                  {leg.arrivalPlatform && (
                    <div className="text-xs text-slate-500">Platform {leg.arrivalPlatform}</div>
                  )}
                </div>
              </div>
            </div>

            {/* Connection Transfer Window Node */}
            {connectionAfter && (
              <div
                className={`ml-3 sm:ml-6 pl-4 border-l-4 rounded-r-xl p-3.5 ${RISK_STYLES[connectionAfter.risk.riskLevel].border} ${RISK_STYLES[connectionAfter.risk.riskLevel].bgSoft}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <MapPin className="w-4 h-4 text-slate-700" />
                    <span>
                      Transfer at {leg.toStationName} ({leg.toStationCode})
                    </span>
                  </div>
                  <RiskBadge level={connectionAfter.risk.riskLevel} />
                </div>

                <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className="bg-white/80 rounded-lg p-2 border border-slate-200/70">
                    <span className="text-slate-500 block">Scheduled Window</span>
                    <span className="font-semibold text-slate-900">
                      {connectionAfter.risk.scheduledTransferMinutes} min
                    </span>
                  </div>
                  <div className="bg-white/80 rounded-lg p-2 border border-slate-200/70">
                    <span className="text-slate-500 block">Estimated Available</span>
                    <span className={`font-semibold ${RISK_STYLES[connectionAfter.risk.riskLevel].text}`}>
                      {connectionAfter.risk.availableTransferMinutes} min
                    </span>
                  </div>
                  <div className="bg-white/80 rounded-lg p-2 border border-slate-200/70">
                    <span className="text-slate-500 block">
                      Required {connectionAfter.risk.isTransferTimeEstimated ? '(Est.)' : ''}
                    </span>
                    <span className="font-semibold text-slate-900">
                      {connectionAfter.risk.requiredTransferMinutes} min
                    </span>
                  </div>
                  <div className="bg-white/80 rounded-lg p-2 border border-slate-200/70">
                    <span className="text-slate-500 block">Safety Margin</span>
                    <span className="font-semibold text-slate-900 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {connectionAfter.risk.remainingMarginMinutes >= 0
                        ? `+${connectionAfter.risk.remainingMarginMinutes} min`
                        : `${connectionAfter.risk.remainingMarginMinutes} min`}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
