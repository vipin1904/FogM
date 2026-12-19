import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  Clock,
  FlaskConical,
  Route,
  ShieldCheck,
  TrainFront,
} from 'lucide-react';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Minimal Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-navy-900 text-white flex items-center justify-center">
              <TrainFront className="w-5 h-5 text-sky-300" />
            </div>
            <div className="leading-tight">
              <span className="text-lg font-bold text-navy-900">FogM</span>
              <span className="block text-[10px] text-slate-500">Your Connection Guardian</span>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link
              to="/auth"
              className="text-sm font-medium text-slate-700 hover:text-navy-900 px-3 py-2 rounded-xl hover:bg-slate-100 transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/auth?mode=demo"
              className="text-sm font-semibold bg-brand-accent hover:bg-blue-600 text-white px-4 py-2 rounded-xl transition-colors"
            >
              Try Demo
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-soft text-brand-accent text-xs font-semibold mb-5">
                <FlaskConical className="w-3.5 h-3.5" />
                Demo Ready · Simulated Railway Data
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-navy-900 leading-[1.12] mb-4">
                Don&apos;t let a delay ruin your journey.
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-7">
                FogM watches your connecting trains and warns you when you might miss your next
                train. We&apos;ll help you understand your options before it&apos;s too late.
              </p>

              <div className="flex flex-wrap items-center gap-3 mb-4">
                <Link
                  to="/auth"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold text-base shadow-sm transition-colors"
                >
                  Protect My Journey
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/auth?mode=demo"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-brand-soft hover:bg-blue-100 text-brand-accent font-semibold text-base transition-colors"
                >
                  Try Demo
                </Link>
              </div>
              <p className="text-xs text-slate-500">
                Travel with confidence. We&apos;ll watch your connection.
              </p>
            </div>

            {/* Clean Visual Journey Card */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-7">
              <div className="flex items-center justify-between gap-2 mb-5">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Example Journey
                  </div>
                  <div className="text-lg font-bold text-navy-900">
                    Delhi → Haridwar → Dehradun
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  Getting Tight
                </span>
              </div>

              <div className="relative pl-6 space-y-5 before:content-[''] before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                <div className="relative">
                  <span className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-navy-900 border-2 border-white shadow-sm" />
                  <div className="text-sm font-bold text-navy-900">Delhi</div>
                  <div className="text-xs text-slate-500">Train 1 · Departs on schedule</div>
                </div>

                <div className="relative">
                  <span className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-amber-500 border-2 border-white shadow-sm" />
                  <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-3.5">
                    <div className="flex items-center justify-between text-sm font-bold text-navy-900">
                      <span>Haridwar · Change train</span>
                      <span className="text-xs text-amber-800">~20 min left</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      If Train 1 is late, FogM checks whether you still have enough time to walk
                      across platforms before Train 2 departs.
                    </p>
                  </div>
                </div>

                <div className="relative">
                  <span className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-brand-accent border-2 border-white shadow-sm" />
                  <div className="text-sm font-bold text-navy-900">Dehradun</div>
                  <div className="text-xs text-slate-500">Train 2 · Final destination</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3 Simple Steps */}
        <section className="bg-white border-y border-slate-200 py-14 px-4 sm:px-6">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold text-navy-900 text-center mb-8">
              How FogM works in 3 simple steps
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="w-9 h-9 rounded-xl bg-brand-soft text-brand-accent font-bold flex items-center justify-center mb-3">
                  1
                </div>
                <h3 className="font-bold text-navy-900 mb-1">Add your trains.</h3>
                <p className="text-sm text-slate-600">
                  Enter your starting station, connecting station, and trains — or pick a ready-made
                  route.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="w-9 h-9 rounded-xl bg-brand-soft text-brand-accent font-bold flex items-center justify-center mb-3">
                  2
                </div>
                <h3 className="font-bold text-navy-900 mb-1">We watch your connection.</h3>
                <p className="text-sm text-slate-600">
                  FogM keeps track of your transfer time, platform walk, and delays automatically.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="w-9 h-9 rounded-xl bg-brand-soft text-brand-accent font-bold flex items-center justify-center mb-3">
                  3
                </div>
                <h3 className="font-bold text-navy-900 mb-1">
                  Get notified when something changes.
                </h3>
                <p className="text-sm text-slate-600">
                  No spam on tiny slips. We alert you only when your next train needs attention.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Why Travel with FogM */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-14">
          <h2 className="text-2xl font-bold text-navy-900 text-center mb-8">
            Why travel with FogM?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                icon: ShieldCheck,
                title: 'Know when your connection is at risk.',
                desc: 'See friendly status labels like Looking Good, Getting Tight, or Action Needed.',
              },
              {
                icon: Clock,
                title: 'Understand how much transfer time you have.',
                desc: 'Clear arrival, departure, and walking-time estimates with zero guesswork.',
              },
              {
                icon: Route,
                title: 'Get helpful alternative suggestions.',
                desc: 'Explore backup train options whenever your connection becomes too tight.',
              },
              {
                icon: BellRing,
                title: 'Receive important alerts at the right time.',
                desc: 'Smart deduplicated alerts keep you calm and informed without constant buzzing.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-xl bg-brand-soft text-brand-accent flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-navy-900 mb-1">{item.title}</h3>
                    <p className="text-sm text-slate-600">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-10 text-center text-xs text-slate-500 flex flex-wrap items-center justify-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Demo Journey uses simulated data for safe testing
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-brand-accent" />
              Powered by AWS Lambda, API Gateway, DynamoDB, EventBridge &amp; SNS
            </span>
          </div>
        </section>
      </main>
    </div>
  );
}
