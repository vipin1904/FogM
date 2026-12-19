import { useState } from 'react';
import { MessageCircleQuestion } from 'lucide-react';
import type { Journey } from '../types/fogm';
import { formatTime } from '../utils/format';

type QuestionId = 'catch' | 'why' | 'time' | 'next';

const QUESTIONS: Array<{ id: QuestionId; label: string }> = [
  { id: 'catch', label: 'Will I catch my next train?' },
  { id: 'why', label: 'Why is my connection risky?' },
  { id: 'time', label: 'How much time do I have?' },
  { id: 'next', label: 'What should I do now?' },
];

/**
 * Compact, deterministic assistant grounded strictly in real journey & risk-engine data.
 * Uses zero paid AI APIs and never invents schedules.
 */
export function AskFogm({ journey }: { journey: Journey }) {
  const [selected, setSelected] = useState<QuestionId>('catch');
  const conn = journey.connections[0];
  const firstLeg = journey.legs[0];
  const nextLeg = journey.legs[1];

  if (!conn || !firstLeg || !nextLeg) {
    return null;
  }

  const { risk, alternatives } = conn;
  const bestAlt = alternatives.find((a) => a.isReachable);

  const getAnswer = (q: QuestionId): string => {
    switch (q) {
      case 'catch':
        if (risk.riskLevel === 'LOW') {
          return `Yes, things look good! Train ${firstLeg.trainNumber} is expected at ${formatTime(firstLeg.predictedArrivalIso)} and you have about ${risk.availableTransferMinutes} minutes before Train ${nextLeg.trainNumber} leaves.`;
        }
        if (risk.riskLevel === 'MODERATE') {
          return `Probably yes, but time is getting tight. You have ${risk.availableTransferMinutes} minutes versus ~${risk.requiredTransferMinutes} minutes recommended to change trains comfortably.`;
        }
        if (risk.riskLevel === 'HIGH') {
          return `It will be very difficult. You only have ${risk.availableTransferMinutes} minutes, which is less than the ~${risk.requiredTransferMinutes} minutes usually needed at ${firstLeg.toStationName}.`;
        }
        return risk.availableTransferMinutes <= 0
          ? `Unlikely — Train ${firstLeg.trainNumber} is now expected to arrive ${Math.abs(risk.availableTransferMinutes)} minutes after Train ${nextLeg.trainNumber} leaves.`
          : `Unlikely — only ${risk.availableTransferMinutes} minutes remain before Train ${nextLeg.trainNumber} departs, which is below the estimated walk time.`;

      case 'why':
        if (firstLeg.delayMinutes === 0 && risk.remainingMarginMinutes >= 12) {
          return `Your connection is actually safe right now. Both trains are on schedule, leaving plenty of time at ${firstLeg.toStationName}.`;
        }
        return `${firstLeg.delayMinutes > 0 ? `Your first train is running ${firstLeg.delayMinutes} minutes late. ` : ''}At ${firstLeg.toStationName}, you need about ${risk.baseStationTransferMinutes}m to walk${risk.platformChangePenaltyMinutes > 0 ? ` + ${risk.platformChangePenaltyMinutes}m to change platforms` : ''} + ${risk.bufferMinutes}m safety cushion (${risk.requiredTransferMinutes}m total).`;

      case 'time':
        return risk.availableTransferMinutes <= 0
          ? `There is no transfer time left (${risk.availableTransferMinutes} min). Train ${nextLeg.trainNumber} is scheduled to leave at ${formatTime(nextLeg.predictedDepartureIso)}.`
          : `You have about ${risk.availableTransferMinutes} minutes between arrival (${formatTime(firstLeg.predictedArrivalIso)}) and departure (${formatTime(nextLeg.predictedDepartureIso)}). Extra margin left: ${risk.remainingMarginMinutes >= 0 ? `+${risk.remainingMarginMinutes}` : risk.remainingMarginMinutes} min.`;

      case 'next':
        if (bestAlt) {
          return `${risk.recommendedAction} Backup option: Train ${bestAlt.trainNumber} (${bestAlt.trainName}) departs at ${formatTime(bestAlt.scheduledDepartureIso)}. ${bestAlt.isSimulated ? '(Demo data — verify before boarding.)' : ''}`;
        }
        return risk.recommendedAction;
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand-soft text-brand-accent flex items-center justify-center">
            <MessageCircleQuestion className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-navy-900">Ask FogM</h3>
            <p className="text-[11px] text-slate-500">Quick answers from your live trip data</p>
          </div>
        </div>
        {journey.isDemo && (
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
            Demo Data
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mb-3">
        {QUESTIONS.map((q) => (
          <button
            key={q.id}
            type="button"
            onClick={() => setSelected(q.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              selected === q.id
                ? 'bg-navy-900 text-white border-navy-900'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-brand-soft hover:text-navy-900'
            }`}
          >
            {q.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl bg-brand-soft/70 border border-blue-100 p-3.5 text-sm text-navy-900 leading-relaxed">
        {getAnswer(selected)}
      </div>
    </div>
  );
}
