import {
  ArrowRight,
  BookOpen,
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
import { GoogleLogoSvg } from "../components/TeacherSignInModal";
import { useT } from "../i18n/useT";
import {
  trackLandingCtaClicked,
  trackPricingCtaClicked,
  trackPrincipalLetterOpened,
} from "../utils/analytics";

const SAMPLE_POINTS = [100, 200, 300, 400] as const;

export function LandingPage() {
  const { t, lang } = useT();
  const [letterModalOpen, setLetterModalOpen] = useState(false);

  const sampleCategories: readonly string[] = [
    t("Producers", "生产者"),
    t("Food Webs", "食物网"),
    t("Cycles", "循环"),
    t("Habitats", "栖息地"),
  ];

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
                {t(
                  "Live Classroom Battle Grids • Zero Student Logins",
                  "课堂实时对战棋盘 • 学生零登录",
                )}
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
                {t(
                  "Turn Any Lesson into a Live Whiteboard Game in 30 Seconds.",
                  "30 秒，把任何课程变成课堂白板互动游戏。",
                )}
              </h1>

              <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
                {t(
                  "Paste a topic, passage, or state standard (CCSS / NGSS). Generate live classroom games with built-in team scores, timers, and random pickers — zero student logins required.",
                  "粘贴主题、课文或美国州课标（CCSS / NGSS），即可生成自带小组计分、倒计时和随机点名的课堂实时游戏——学生无需登录。",
                )}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  to="/launch"
                  onClick={() => trackLandingCtaClicked("launch_loop")}
                  className="inline-flex items-center justify-center gap-2.5 rounded-2xl border-2 border-slate-900 bg-white px-6 py-4 text-base font-extrabold text-slate-900 shadow-lg shadow-slate-900/10 transition hover:-translate-y-0.5 hover:bg-slate-50"
                >
                  <GoogleLogoSvg className="h-5 w-5 shrink-0" />
                  {t(
                    "Sign in with Google · 3-Min Launch",
                    "Google 一键登录 · 3 分钟开课",
                  )}
                </Link>
                <Link
                  to="/app"
                  onClick={() => trackLandingCtaClicked("instant_demo")}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-4 text-base font-bold text-white shadow-lg shadow-indigo-600/25 transition hover:-translate-y-0.5 hover:bg-indigo-500"
                >
                  {t("Try Instant Demo (No Login)", "立即试玩 Demo（无需登录）")}
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                <Link
                  to="/play/demo-ecosystems"
                  onClick={() => trackLandingCtaClicked("live_board")}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-700 hover:text-indigo-700 hover:underline"
                >
                  <Monitor className="h-4 w-4 text-indigo-600" />
                  {t("Play Live 5th Grade Board", "试玩 5 年级科学棋盘")}
                </Link>
                <Link
                  to="/classroom"
                  onClick={() => trackLandingCtaClicked("classroom_hub")}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-700 hover:underline"
                >
                  <Sparkles className="h-4 w-4" />
                  {t("Open Live Classroom & Praise Cards", "体验拟物教室座位与多语言表扬卡")}
                </Link>
                <Link
                  to="/guide"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-700 hover:underline"
                >
                  <BookOpen className="h-4 w-4" />
                  {t("New here? Read the 3-minute User Guide", "第一次使用？查看 3 分钟使用说明")}
                </Link>
              </div>

              <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-slate-600">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                {t(
                  "Built for Grade 3–8 • 100% Zero-Student-PII • Works on SMART Boards & Chromebooks",
                  "专为 3–8 年级打造 • 100% 零学生个人信息 • 支持 SMART 白板与 Chromebook",
                )}
              </p>
            </div>

            {/* Board Preview */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl border-4 border-slate-900 bg-slate-950 p-4 shadow-2xl shadow-indigo-900/20">
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    <span className="ml-2 text-xs font-semibold text-slate-300">
                      {t("Ecosystems & Food Webs • NGSS 5-LS2-1", "生态系统与食物网 • NGSS 5-LS2-1")}
                    </span>
                  </div>
                  <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                    {t("Grade 5", "5 年级")}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {sampleCategories.map((category, idx) => {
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
                    sampleCategories.map((category, colIdx) => {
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
              {t("How It Works", "工作原理")}
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {t(
                "From lesson text to cheering teams in three steps",
                "三步，从课文到全班欢呼",
              )}
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <Layers className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-xl font-bold text-slate-900">
                {t("1. Paste Your Lesson", "1. 粘贴课程内容")}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t(
                  "Pick Grade 3–8, paste a reading passage or unit topic, and optionally tag a state standard like ",
                  "选择 3–8 年级，粘贴课文或单元主题，并可选填州课标，例如 ",
                )}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-800">NGSS 5-LS2-1</code>
                {t(" or ", " 或 ")}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-800">CCSS 6.RP.A.1</code>.
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                <Zap className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-xl font-bold text-slate-900">
                {t("2. Validated Game JSON", "2. 生成经校验的游戏数据")}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t(
                  "ClassSpark builds a structured 4×4 Jeopardy Battle board validated by strict Zod schemas—never fragile raw HTML—with hints, Daily Doubles, and quick inline editing.",
                  "ClassSpark 生成由严格 Zod Schema 校验的 4×4 Jeopardy 对战棋盘——而不是脆弱的原始 HTML——含提示、Daily Double，并支持快速行内编辑。",
                )}
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <Trophy className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-xl font-bold text-slate-900">
                {t("3. Project & Play Live", "3. 投屏开玩")}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t(
                  "Launch fullscreen on your SMART Board or Chromebook. Score 2–6 teams, run the built-in timer, spin the Zero-PII random name picker, and trigger synthesized sound effects.",
                  "在 SMART 白板或 Chromebook 上全屏启动。为 2–6 个小组计分、使用内置计时器、零隐私随机点名，并播放合成音效。",
                )}
              </p>
            </div>
          </div>

          <div className="mt-12 grid gap-4 rounded-3xl border border-slate-200 bg-slate-900 p-8 text-white md:grid-cols-3">
            <div>
              <p className="text-sm font-bold text-amber-300">
                {t("No More 5-Tab Juggling", "告别 5 个标签页来回切换")}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                {t(
                  "Your game board, team scoreboard, timer, and random name picker live together inside one collapsible bottom dock.",
                  "游戏棋盘、小组计分板、计时器和随机点名器，全部集中在一个可折叠的底部工具条中。",
                )}
              </p>
            </div>
            <div>
              <p className="text-sm font-bold text-emerald-300">
                {t("Zero Student Device Chaos", "没有学生设备的混乱")}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                {t(
                  "No forgotten passwords, no off-task tabs, and no IT approval bottlenecks before tomorrow’s review period.",
                  "没有忘记的密码，没有分心的标签页，也不用在明天的复习课前等待 IT 审批。",
                )}
              </p>
            </div>
            <div>
              <p className="text-sm font-bold text-indigo-300">
                {t("Offline-Ready Sound & Recovery", "离线音效与自动恢复")}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                {t(
                  "Crisp Web Audio API sound effects work without MP3 downloads, and live matches auto-recover after accidental refreshes.",
                  "清脆的 Web Audio API 音效无需下载 MP3，对局在意外刷新后也能自动恢复。",
                )}
              </p>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="border-t border-slate-200/80 bg-white py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-bold uppercase tracking-wider text-indigo-600">
                {t("Simple Educator Pricing", "简单透明的教师定价")}
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                {t("Built for teacher budgets & school POs", "为教师预算与学校采购单而设计")}
              </h2>
              <p className="mt-3 text-base text-slate-600">
                {t(
                  "Start free with zero credit card required. Upgrade anytime or ask your school to cover ClassSpark with a 1-click principal request.",
                  "免费开始，无需信用卡。随时升级，或用一键生成的校长申请信请学校买单。",
                )}
              </p>
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {/* Free */}
              <div className="flex flex-col rounded-3xl border border-slate-200 bg-slate-50 p-7">
                <h3 className="text-lg font-bold text-slate-900">{t("Free", "免费版")}</h3>
                <p className="mt-1 text-sm text-slate-600">
                  {t("Try instant review games tomorrow", "明天就能试用即时复习游戏")}
                </p>
                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-slate-900">$0</span>
                  <span className="text-sm font-medium text-slate-500">{t("/ forever", "/ 永久")}</span>
                </div>
                <ul className="mt-6 flex-1 space-y-3 text-sm text-slate-700">
                  {[
                    t("3 AI game boards generated per month", "每月 3 份 AI 游戏棋盘"),
                    t("Unlimited play on Grade 3–8 starter templates", "3–8 年级样板模板无限试玩"),
                    t("Full Teacher Dock (Timer, Teams, Picker)", "完整教师工具条（计时、小组、抽人）"),
                    t("Bring Your Own OpenAI-compatible API Key", "支持自带 OpenAI 兼容 API Key"),
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/app"
                  onClick={() => trackPricingCtaClicked({ plan: "free" })}
                  className="mt-8 inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-900 transition hover:border-indigo-400 hover:text-indigo-700"
                >
                  {t("Start Free in Studio", "在工作室免费开始")}
                </Link>
              </div>

              {/* Teacher Pro */}
              <div className="relative flex flex-col rounded-3xl border-2 border-indigo-600 bg-white p-7 shadow-xl shadow-indigo-600/10">
                <span className="absolute -top-3.5 right-6 inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-xs font-extrabold text-slate-950 shadow-sm">
                  {t("Save 38%", "立省 38%")}
                </span>
                <h3 className="text-lg font-bold text-slate-900">{t("Teacher Pro", "教师专业版")}</h3>
                <p className="mt-1 text-sm text-slate-600">
                  {t("For weekly whole-class reviews", "适合每周全班复习")}
                </p>
                <div className="mt-5">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-4xl font-extrabold text-slate-900">$89</span>
                    <span className="text-sm font-medium text-slate-500">{t("/ year", "/ 年")}</span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-indigo-600">
                    {t(
                      "Or $12/month — Annual saves 38% ($7.42/mo)",
                      "或 $12/月 — 年付立省 38%（约 $7.42/月）",
                    )}
                  </p>
                </div>
                <ul className="mt-6 flex-1 space-y-3 text-sm text-slate-700">
                  {[
                    t("60 AI-generated interactive games / month", "每月 60 份 AI 互动游戏"),
                    t("Full CCSS, NGSS & C3 standard alignment", "完整 CCSS、NGSS 与 C3 课标对齐"),
                    t("Local-first offline board recovery", "本地优先的离线棋盘恢复"),
                    t("Priority new engines (Escape Lock & Touch Sort)", "优先体验新引擎（密码箱闯关、拖拽分类）"),
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/app"
                  onClick={() => trackPricingCtaClicked({ plan: "pro" })}
                  className="mt-8 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-500"
                >
                  {t("Try Instant Demo First", "先试玩 Demo")}
                </Link>
              </div>

              {/* School Pack */}
              <div className="flex flex-col rounded-3xl border border-slate-200 bg-slate-900 p-7 text-white">
                <h3 className="text-lg font-bold">{t("School Pack", "学校套餐")}</h3>
                <p className="mt-1 text-sm text-slate-300">
                  {t("Up to 15 teachers on one annual PO", "一张年度采购单覆盖最多 15 位教师")}
                </p>
                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold">$990</span>
                  <span className="text-sm font-medium text-slate-400">{t("/ year", "/ 年")}</span>
                </div>
                <ul className="mt-6 flex-1 space-y-3 text-sm text-slate-200">
                  {[
                    t("Everything in Teacher Pro for up to 15 teachers", "含教师专业版全部功能，最多 15 位教师"),
                    t("Shared school & department game library", "校级与教研组共享游戏库"),
                    t("Purchase Orders (PO) & school checks accepted", "支持采购单（PO）与学校支票付款"),
                    t("1-page School IT Zero-PII privacy packet", "一页纸学校 IT 零个人信息隐私说明"),
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      {item}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => {
                    trackPricingCtaClicked({ plan: "school_pack" });
                    trackPrincipalLetterOpened({ plan: "school_pack" });
                    setLetterModalOpen(true);
                  }}
                  className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-sm font-extrabold text-slate-950 transition hover:bg-amber-300"
                >
                  <FileText className="h-4 w-4" />
                  {t("Generate Principal Request Letter", "生成校长采购申请信")}
                </button>
              </div>
            </div>

            <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/70 px-6 py-5 sm:flex-row">
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {t(
                    "Want your school or department budget to cover ClassSpark?",
                    "想让学校或教研组经费来支付 ClassSpark？",
                  )}
                </p>
                <p className="text-xs text-slate-600">
                  {t(
                    "Generate a polished English email draft and printable official quote in seconds.",
                    "几秒内生成专业的英文邮件草稿和可打印的正式报价单（面向美国学校，内容为英文）。",
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  trackPrincipalLetterOpened({ plan: "pricing_banner" });
                  setLetterModalOpen(true);
                }}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-500"
              >
                <FileText className="h-4 w-4" />
                {t("Generate Principal Request Letter", "生成校长采购申请信")}
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-slate-50 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-slate-600 sm:flex-row sm:px-6 lg:px-8">
          <p className="font-semibold text-slate-800">
            {lang === "zh"
              ? "ClassSpark — 面向美国 3–8 年级教师的课堂白板游戏"
              : "ClassSpark — Live Whiteboard Games for US Grade 3–8 Educators"}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/guide" className="inline-flex items-center gap-1.5 font-semibold text-indigo-700 hover:underline">
              <BookOpen className="h-4 w-4" />
              {t("User Guide", "使用说明")}
            </Link>
            <Link to="/trust" className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 hover:underline">
              <ShieldCheck className="h-4 w-4" />
              {t("Privacy & Safety for Schools", "学校隐私与安全")}
            </Link>
            <Link to="/app" className="font-semibold text-indigo-700 hover:underline">
              {t("Open Studio", "打开工作室")}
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
