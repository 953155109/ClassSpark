import {
  ArrowLeft,
  CheckCircle2,
  Database,
  EyeOff,
  HardDrive,
  Printer,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Navbar } from "../components/Navbar";

export function TrustPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar variant="light" />

      <main className="print-only-sheet mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="no-print mb-6 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 shadow-sm transition hover:bg-slate-100"
          >
            <Printer className="h-4 w-4" />
            Print 1-Page IT Summary
          </button>
        </div>

        <section className="rounded-3xl border border-emerald-200 bg-white p-8 shadow-sm">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
            <ShieldCheck className="h-4 w-4" />
            School IT &amp; Principal Privacy Commitment
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Zero-Student-PII by Architecture
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            ClassSpark is a teacher-only live whiteboard game studio designed for US Grade 3–8 classrooms. Rather than collecting sensitive student data and asking schools to manage risky permissions, we eliminate student personal information from the product entirely.
          </p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                <EyeOff className="h-5 w-5 text-emerald-600" />
                No Student Accounts
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                There is no student sign-up, login screen, email collection, password reset, or student device tracking. Games run strictly on the educator’s whiteboard or screen share — supporting COPPA and FERPA data minimization principles from day one.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Sparkles className="h-5 w-5 text-indigo-600" />
                Zero AI Training
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Educator lesson text and generated decks are never used to train foundation AI models. In BYOK mode, prompts are sent directly from the teacher’s browser to their chosen OpenAI-compatible API endpoint with zero ClassSpark relay storage.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                <HardDrive className="h-5 w-5 text-amber-600" />
                Local-First Roster
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                The Random Name Picker roster stays inside the teacher’s browser <code className="rounded bg-white px-1 py-0.5 text-xs font-semibold">localStorage</code> and is validated by Zod + regex guards that automatically block emails, phone numbers, SSNs, and 6+ digit ID numbers.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Trash2 className="h-5 w-5 text-rose-600" />
                No Ads &amp; Instant Reset
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                ClassSpark shows zero third-party ads and never sells or brokers educator data. Because the MVP stores session state locally, clearing browser storage removes all local decks and rosters immediately. For future cloud accounts, we guarantee deletion within 30 days.
              </p>
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-slate-200 p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Database className="h-5 w-5 text-indigo-600" />
              MVP Data Handling Summary
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="py-2 pr-4">Data Category</th>
                    <th className="py-2 pr-4">Collected?</th>
                    <th className="py-2">Storage / Safeguard</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  <tr>
                    <td className="py-2.5 pr-4 font-semibold">Student Emails / Passwords / Photos</td>
                    <td className="py-2.5 pr-4 font-bold text-emerald-700">Never</td>
                    <td className="py-2.5">No student account table exists</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-semibold">Grades / Exam Rankings / IEP Notes</td>
                    <td className="py-2.5 pr-4 font-bold text-emerald-700">Never</td>
                    <td className="py-2.5">Only anonymous team game scores (e.g., Blue Rockets)</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-semibold">Random Picker Display Names</td>
                    <td className="py-2.5 pr-4">Optional (Initials)</td>
                    <td className="py-2.5">Local browser only; regex blocks emails, phones &amp; 6+ digits</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-semibold">Generated Game Boards</td>
                    <td className="py-2.5 pr-4">Yes (Lesson Content)</td>
                    <td className="py-2.5">Validated via Zod; stored locally in browser</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <ul className="mt-6 space-y-2 text-sm text-slate-700">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              No external audio downloads (Web Audio API synthesized offline).
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              High-contrast WCAG 2.1 AA friendly whiteboard typography &amp; keyboard navigation.
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Compatible with SMART Boards, Promethean panels, ChromeOS, macOS, and Windows.
            </li>
          </ul>

          <div className="no-print mt-8 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-6">
            <Link
              to="/app"
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-500"
            >
              Try Instant Demo (No Login)
            </Link>
            <Link
              to="/"
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              View Pricing &amp; Quote Tool
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
