import {
  ArrowRight,
  Check,
  Clock,
  FileText,
  Layers,
  Monitor,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Trophy,
  Volume2,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { PrincipalLetterModal } from "../components/PrincipalLetterModal";

const SAMPLE_BOARD_CATEGORIES = [
  "Producers",
  "Food Webs",
  "Cycles",
  "Habitats",
] as const;

const SAMPLE_POINTS = [100, 200, 300, 400] as const;

export function LandingPage() {
  const [letterModalOpen, setLetterModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar variant="light" />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-indigo-50/70 via-white to-slate-50">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
            <div className="lg:col-span-6">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                Live Classroom Battle Grids • Zero Student Logins
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
                Turn Any Lesson into a Live Whiteboard Game in 30 Seconds.
              </h1>

              <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
                Paste a topic, passage, or state standard (CCSS / NGSS). Generate live classroom games with built-in team scores, timers, and random pickers — zero student logins required.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  to="/app"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-4 text-base font-bold text-white shadow-lg shadow-indigo-600/25 transition hover:-translate-y-0.5 hover:bg-indigo-500"
                >
                  Try Instant Demo (No Login)
                  <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  to="/play/demo-ecosystems"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-4 text-base font-bold text-slate-800 shadow-sm transition hover:border-indigo-300 hover:text-indigo-700"
                >
                  <Monitor className="h-5 w-5 text-indigo-600" />
                  Play Live 5th Grade Board
                </Link>
              </div>

              <p className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-slate-600">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Built for Grade 3–8 • 100% Zero-Student-PII • Works on SMART Boards &amp; Chromebooks
              </p>
            </div>

            {/* Interactive Board Preview */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl border-4 border-slate-900 bg-slate-950 p-4 shadow-2xl shadow-indigo-900/20">
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    <span className="ml-2 text-xs font-semibold text-slate-300">
                      Ecosystems &amp; Food Webs • NGSS 5-LS2-1
                    </span>
                  </div>
                  <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                    Grade 5
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {SAMPLE_BOARD_CATEGORIES.map((category, idx) => {
                    const headerColors = [
                      "bg-indigo-600",
                      "bg-emerald-600",
                      "bg-amber-500",
                      "bg-rose-600",
                    ];
                    return (
                      <div
                        key={category}
                        className={`rounded-xl px-2 py-2.5 text-center text-[11px] font-extrabold uppercase tracking-wide text-white ${headerColors[idx] ?? "bg-indigo-600"}`}
                      >
                        {category}
                      </div>
                    );
                  })}

                  {SAMPLE_POINTS.map((pts, rowIdx) =>
                    SAMPLE_BOARD_CATEGORIES.map((category, colIdx) => {
                      const isAnswered = rowIdx === 0 && colIdx === 1;
                      const isDaily = rowIdx === 3 && colIdx === 0;
                      return (
                        <div
                          key={`${category}-${pts}`}
                          className={`flex h-14 items-center justify-center rounded-xl border text-base font-black transition sm:h-16 ${
                            isAnswered
                              ? "border-slate-800 bg-slate-900 text-slate-600"
                              : isDaily
                                ? "border-amber-400/70 bg-gradient-to-br from-amber-500/30 to-indigo-900 text-amber-300"
                                : "border-slate-700/80 bg-slate-900 text-amber-300 hover:border-indigo-400"
                          }`}
                        >
                          {isAnswered ? "✓" : `$${pts}`}
                        </div>
                      );
                    }),
                  )}
                </div>

                {/* Mini Floating Dock */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900/95 px-3 py-2 text-[11px] font-semibold text-slate-200">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-lg bg-indigo-600/30 px-2 py-1 text-indigo-200">
                      Rockets: 400
                    </span>
                    <span className="rounded-lg bg-emerald-600/30 px-2 py-1 text-emerald-200">
                      Sparks: 300
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-300">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2 py-1">
                      <Shuffle className="h-3 w-3 text-amber-300" />
                      Leo M.
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2 py-1">
                      <Clock className="h-3 w-3 text-cyan-300" />
                      00:45
                    </span>
                    <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-wider text-indigo-600">
              How It Works
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              From lesson text to cheering teams in three steps
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <Layers className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-xl font-bold text-slate-900">1. Paste Your Lesson</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Pick Grade 3–8, paste a reading passage or unit topic, and optionally tag a state standard like <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-800">NGSS 5-LS2-1</code> or <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-800">CCSS 6.RP.A.1</code>.
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                <Zap className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-xl font-bold text-slate-900">2. Validated Game JSON</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                ClassSpark builds a structured 4×4 Jeopardy Battle board validated by strict Zod schemas—never fragile raw HTML—with hints, Daily Doubles, and quick inline editing.
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <Trophy className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-xl font-bold text-slate-900">3. Project &amp; Play Live</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Launch fullscreen on your SMART Board or Chromebook. Score 2–6 teams, run the built-in timer, spin the Zero-PII random name picker, and trigger synthesized sound effects.
              </p>
            </div>
          </div>

          {/* Why Teachers Switch */}
          <div className="mt-12 grid gap-4 rounded-3xl border border-slate-200 bg-slate-900 p-8 text-white md:grid-cols-3">
            <div>
              <p className="text-sm font-bold text-amber-300">No More 5-Tab Juggling</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                Your game board, team scoreboard, timer, and random name picker live together inside one collapsible bottom dock.
              </p>
            </div>
            <div>
              <p className="text-sm font-bold text-emerald-300">Zero Student Device Chaos</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                No forgotten passwords, no off-task tabs, and no IT approval bottlenecks before tomorrow’s review period.
              </p>
            </div>
            <div>
              <p className="text-sm font-bold text-indigo-300">Offline-Ready Sound &amp; Recovery</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                Crisp Web Audio API sound effects work without MP3 downloads, and live matches auto-recover after accidental refreshes.
              </p>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section
          id="pricing"
          className="border-t border-slate-200/80 bg-white py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-bold uppercase tracking-wider text-indigo-600">
                Simple Educator Pricing
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Built for teacher budgets &amp; school POs
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Start free with zero credit card required. Upgrade anytime or ask your school to cover ClassSpark with a 1-click principal request.
              </p>
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {/* Free */}
              <div className="flex flex-col rounded-3xl border border-slate-200 bg-slate-50 p-7">
                <h3 className="text-lg font-bold text-slate-900">Free</h3>
                <p className="mt-1 text-sm text-slate-600">Try instant review games tomorrow</p>
                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-slate-900">$0</span>
                  <span className="text-sm font-medium text-slate-500">/ forever</span>
                </div>
                <ul className="mt-6 flex-1 space-y-3 text-sm text-slate-700">
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    3 AI game boards generated per month
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    Unlimited play on Grade 3–8 starter templates
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    Full Teacher Dock (Timer, Teams, Picker)
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    Bring Your Own OpenAI-compatible API Key
                  </li>
                </ul>
                <Link
                  to="/app"
                  className="mt-8 inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-900 transition hover:border-indigo-400 hover:text-indigo-700"
                >
                  Start Free in Studio
                </Link>
              </div>

              {/* Teacher Pro */}
              <div className="relative flex flex-col rounded-3xl border-2 border-indigo-600 bg-white p-7 shadow-xl shadow-indigo-600/10">
                <span className="absolute -top-3.5 right-6 inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-xs font-extrabold text-slate-950 shadow-sm">
                  Save 38%
                </span>
                <h3 className="text-lg font-bold text-slate-900">Teacher Pro</h3>
                <p className="mt-1 text-sm text-slate-600">For weekly whole-class reviews</p>
                <div className="mt-5">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-4xl font-extrabold text-slate-900">$89</span>
                    <span className="text-sm font-medium text-slate-500">/ year</span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-indigo-600">
                    Or $12/month — Annual saves 38% ($7.42/mo)
                  </p>
                </div>
                <ul className="mt-6 flex-1 space-y-3 text-sm text-slate-700">
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                    60 AI-generated interactive games / month
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                    Full CCSS, NGSS &amp; C3 standard alignment
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                    Local-first offline board recovery
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                    Priority new engines (Escape Lock &amp; Touch Sort)
                  </li>
                </ul>
                <Link
                  to="/app"
                  className="mt-8 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-500"
                >
                  Try Instant Demo First
                </Link>
              </div>

              {/* School Pack */}
              <div className="flex flex-col rounded-3xl border border-slate-200 bg-slate-900 p-7 text-white">
                <h3 className="text-lg font-bold">School Pack</h3>
                <p className="mt-1 text-sm text-slate-300">Up to 15 teachers on one annual PO</p>
                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold">$990</span>
                  <span className="text-sm font-medium text-slate-400">/ year</span>
                </div>
                <ul className="mt-6 flex-1 space-y-3 text-sm text-slate-200">
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    Everything in Teacher Pro for up to 15 teachers
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    Shared school &amp; department game library
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    Purchase Orders (PO) &amp; school checks accepted
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    1-page School IT Zero-PII privacy packet
                  </li>
                </ul>
                <button
                  type="button"
                  onClick={() => setLetterModalOpen(true)}
                  className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-sm font-extrabold text-slate-950 transition hover:bg-amber-300"
                >
                  <FileText className="h-4 w-4" />
                  Generate Principal Request Letter
                </button>
              </div>
            </div>

            <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/70 px-6 py-5 sm:flex-row">
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Want your school or department budget to cover ClassSpark?
                </p>
                <p className="text-xs text-slate-600">
                  Generate a polished English email draft and printable official quote in seconds.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLetterModalOpen(true)}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-500"
              >
                <FileText className="h-4 w-4" />
                Generate Principal Request Letter
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-slate-50 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-slate-600 sm:flex-row sm:px-6 lg:px-8">
          <p className="font-semibold text-slate-800">
            ClassSpark — Live Whiteboard Games for US Grade 3–8 Educators
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/trust" className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 hover:underline">
              <ShieldCheck className="h-4 w-4" />
              Privacy &amp; Safety for Schools (/trust)
            </Link>
            <Link to="/app" className="font-semibold text-indigo-700 hover:underline">
              Open Studio
            </Link>
          </div>
        </div>
      </footer>

      <PrincipalLetterModal
        isOpen={letterModalOpen}
        onClose={() => setLetterModalOpen(false)}
      />
    </div>
  );
}
