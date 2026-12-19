import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  CheckCircle2,
  Clock,
  ShieldCheck,
  TrainFront,
} from 'lucide-react';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-navy-900 text-white border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5 font-semibold text-lg">
            <TrainFront className="w-6 h-6 text-sky-400" />
            <span>FogM</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/auth"
              className="text-sm font-medium text-slate-300 hover:text-white px-3 py-1.5"
            >
              Sign In
            </Link>
            <Link
              to="/auth?mode=demo"
              className="text-sm font-semibold bg-sky-500 hover:bg-sky-400 text-navy-950 px-4 py-2 rounded-lg transition-colors"
            >
              Try Live Demo
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-navy-900 text-white py-16 sm:py-24 px-4 sm:px-6">
          <div className="max-w-5xl mx-auto text-center">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-sky-500/15 text-sky-300 border border-sky-400/30 mb-6">
              WeMakeDevs Winter Hacks 2026 · Built on AWS Serverless
            </span>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-5">
              Never Miss Your Connection.
            </h1>
            <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto mb-8">
              Intelligent connection-risk analysis for Indian Railway passengers. FogM calculates
              realistic platform transfer windows, filters out noisy delay alerts, and recommends
              reachable alternatives before it is too late.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/auth?mode=demo"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-navy-950 font-semibold text-base transition-colors"
              >
                Launch Interactive Demo
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-navy-800 hover:bg-navy-700 text-white font-medium text-base border border-navy-700 transition-colors"
              >
                Create Passenger Account
              </Link>
            </div>
          </div>
        </section>

        {/* Example Walkthrough Card */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 -mt-10">
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-sky-600">
                  Connection Feasibility Intelligence
                </span>
                <h2 className="text-xl font-bold text-slate-900">
                  Example: Delhi → Haridwar → Dehradun
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-800 border border-orange-200">
                HIGH RISK · Actionable Alert
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500 mb-1">Train 1 · 12017 Shatabdi</div>
                <div className="font-semibold text-slate-900">Arrives Haridwar (HW)</div>
                <div className="mt-1 text-slate-600">Scheduled: 07:30 AM</div>
                <div className="text-orange-700 font-semibold">Predicted: 08:05 AM (+35m)</div>
              </div>

              <div className="p-4 rounded-xl bg-orange-50 border border-orange-200">
                <div className="text-xs text-orange-700 font-medium mb-1">Transfer Analysis</div>
                <div className="font-semibold text-slate-900">20 min available vs 25 min needed</div>
                <p className="mt-1 text-xs text-slate-700">
                  10m station transfer + 5m platform change + 10m safety buffer = -5m margin.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500 mb-1">Train 2 · 14119 Express</div>
                <div className="font-semibold text-slate-900">Departs Haridwar (HW)</div>
                <div className="mt-1 text-slate-600">Scheduled: 08:25 AM</div>
                <div className="text-sky-700 font-medium">
                  Next best: 12055 Jan Shatabdi (Demo)
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Differentiators */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-slate-900">How FogM Helps in 3 Simple Steps</h2>
            <p className="text-sm text-slate-600 mt-1">
              Built for everyday Indian Railway passengers—no railway jargon required.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="bg-white p-5 rounded-xl border border-slate-200">
              <div className="w-7 h-7 rounded-full bg-navy-900 text-white text-xs font-bold flex items-center justify-center mb-3">
                1
              </div>
              <h3 className="font-semibold text-slate-900 mb-1">Add Your Connecting Trains</h3>
              <p className="text-sm text-slate-600">
                Pick a popular route preset or enter your Train 1 and Train 2 details in seconds.
              </p>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200">
              <div className="w-7 h-7 rounded-full bg-navy-900 text-white text-xs font-bold flex items-center justify-center mb-3">
                2
              </div>
              <h3 className="font-semibold text-slate-900 mb-1">See If You Can Make It</h3>
              <p className="text-sm text-slate-600">
                FogM checks platform change time, station size, and your walking buffer—not just raw delay minutes.
              </p>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200">
              <div className="w-7 h-7 rounded-full bg-navy-900 text-white text-xs font-bold flex items-center justify-center mb-3">
                3
              </div>
              <h3 className="font-semibold text-slate-900 mb-1">Get Calm, Actionable Alerts</h3>
              <p className="text-sm text-slate-600">
                No spam on minor 5-minute slips. Get notified only when your connection is truly at risk, with next-train options.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200">
              <Clock className="w-8 h-8 text-sky-600 mb-3" />
              <h3 className="font-semibold text-slate-900 mb-2">Window-Aware Risk Engine</h3>
              <p className="text-sm text-slate-600">
                Evaluates actual transfer margins using station profiles, platform changes, delay
                trends, and data freshness — never arbitrary fixed delay thresholds.
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-slate-200">
              <BellRing className="w-8 h-8 text-orange-500 mb-3" />
              <h3 className="font-semibold text-slate-900 mb-2">Zero Notification Spam</h3>
              <p className="text-sm text-slate-600">
                Deduplicated alerts via Amazon SNS and In-App Center fire only when risk meaningfully
                escalates, recovers, or a better alternative appears.
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-slate-200">
              <ShieldCheck className="w-8 h-8 text-emerald-600 mb-3" />
              <h3 className="font-semibold text-slate-900 mb-2">Honest Confidence & Alternatives</h3>
              <p className="text-sm text-slate-600">
                Every prediction carries a transparent confidence score and clearly distinguishes
                simulated demo data from verified railway feeds.
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> AWS Lambda + API Gateway
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Amazon DynamoDB
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Amazon EventBridge
            </span>
            <span className="flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-500" /> Amazon SNS Alerts
            </span>
          </div>
        </section>
      </main>
    </div>
  );
}
