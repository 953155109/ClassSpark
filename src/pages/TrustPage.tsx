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
import { useT } from "../i18n/useT";

export function TrustPage() {
  const { t } = useT();

  const dataRows: ReadonlyArray<{ category: string; collected: string; collectedGood: boolean; safeguard: string }> = [
    {
      category: t("Student Emails / Passwords / Photos", "学生邮箱 / 密码 / 照片"),
      collected: t("Never", "从不收集"),
      collectedGood: true,
      safeguard: t("No student account table exists", "系统中不存在学生账号表"),
    },
    {
      category: t("Grades / Exam Rankings / IEP Notes", "成绩 / 考试排名 / IEP 备注"),
      collected: t("Never", "从不收集"),
      collectedGood: true,
      safeguard: t(
        "Only anonymous team game scores (e.g., Blue Rockets)",
        "仅有匿名的小组游戏分数（例如 Blue Rockets）",
      ),
    },
    {
      category: t("Random Picker Display Names", "随机点名显示名"),
      collected: t("Optional (Initials)", "可选（仅缩写）"),
      collectedGood: false,
      safeguard: t(
        "Local browser only; regex blocks emails, phones & 6+ digits",
        "仅保存在本地浏览器；正则拦截邮箱、电话和 6 位以上数字",
      ),
    },
    {
      category: t("Generated Game Boards", "生成的游戏棋盘"),
      collected: t("Yes (Lesson Content)", "是（课程内容）"),
      collectedGood: false,
      safeguard: t("Validated via Zod; stored locally in browser", "经 Zod 校验；本地保存在浏览器中"),
    },
  ];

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
            {t("Back to Home", "返回首页")}
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 shadow-sm transition hover:bg-slate-100"
          >
            <Printer className="h-4 w-4" />
            {t("Print 1-Page IT Summary", "打印一页纸 IT 摘要")}
          </button>
        </div>

        <section className="rounded-3xl border border-emerald-200 bg-white p-8 shadow-sm">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
            <ShieldCheck className="h-4 w-4" />
            {t("School IT & Principal Privacy Commitment", "学校 IT 与校长隐私承诺")}
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {t("Zero-Student-PII by Architecture", "架构层面的零学生个人信息")}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            {t(
              "ClassSpark is a teacher-only live whiteboard game studio designed for US Grade 3–8 classrooms. Rather than collecting sensitive student data and asking schools to manage risky permissions, we eliminate student personal information from the product entirely.",
              "ClassSpark 是专为美国 3–8 年级课堂设计的纯教师端实时白板游戏工作室。我们不收集敏感的学生数据、也不要求学校管理高风险权限，而是从产品层面彻底移除学生个人信息。",
            )}
          </p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                <EyeOff className="h-5 w-5 text-emerald-600" />
                {t("No Student Accounts", "没有学生账号")}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t(
                  "There is no student sign-up, login screen, email collection, password reset, or student device tracking. Games run strictly on the educator’s whiteboard or screen share — supporting COPPA and FERPA data minimization principles from day one.",
                  "没有学生注册、登录页面、邮箱收集、密码重置或学生设备追踪。游戏只在老师的白板或共享屏幕上运行——从第一天起就符合 COPPA 与 FERPA 的数据最小化原则。",
                )}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Sparkles className="h-5 w-5 text-indigo-600" />
                {t("Zero AI Training", "零 AI 训练")}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t(
                  "Educator lesson text and generated decks are never used to train foundation AI models. In BYOK mode, prompts are sent directly from the teacher’s browser to their chosen OpenAI-compatible API endpoint with zero ClassSpark relay storage.",
                  "教师的课文和生成的棋盘绝不会被用于训练基础 AI 模型。在 BYOK 模式下，提示词直接从教师浏览器发送到其选定的 OpenAI 兼容接口，ClassSpark 不做任何中转存储。",
                )}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                <HardDrive className="h-5 w-5 text-amber-600" />
                {t("Local-First Roster", "本地优先的名单")}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t(
                  "The Random Name Picker roster stays inside the teacher’s browser localStorage and is validated by Zod + regex guards that automatically block emails, phone numbers, SSNs, and 6+ digit ID numbers.",
                  "随机点名名单只保存在教师浏览器的 localStorage 中，并由 Zod + 正则守卫校验，自动拦截邮箱、电话、SSN 以及 6 位以上的编号。",
                )}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Trash2 className="h-5 w-5 text-rose-600" />
                {t("No Ads & Instant Reset", "无广告，随时清除")}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t(
                  "ClassSpark shows zero third-party ads and never sells or brokers educator data. Because the MVP stores session state locally, clearing browser storage removes all local decks and rosters immediately. For future cloud accounts, we guarantee deletion within 30 days.",
                  "ClassSpark 不展示任何第三方广告，也绝不出售或转让教师数据。MVP 的会话状态保存在本地，清除浏览器存储即可立即删除所有本地棋盘与名单。未来若推出云端账号，我们承诺 30 天内完成删除。",
                )}
              </p>
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-slate-200 p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Database className="h-5 w-5 text-indigo-600" />
              {t("MVP Data Handling Summary", "MVP 数据处理摘要")}
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="py-2 pr-4">{t("Data Category", "数据类别")}</th>
                    <th className="py-2 pr-4">{t("Collected?", "是否收集")}</th>
                    <th className="py-2">{t("Storage / Safeguard", "存储 / 保护措施")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {dataRows.map((row) => (
                    <tr key={row.category}>
                      <td className="py-2.5 pr-4 font-semibold">{row.category}</td>
                      <td className={`py-2.5 pr-4 ${row.collectedGood ? "font-bold text-emerald-700" : ""}`}>
                        {row.collected}
                      </td>
                      <td className="py-2.5">{row.safeguard}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <ul className="mt-6 space-y-2 text-sm text-slate-700">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              {t(
                "No external audio downloads (Web Audio API synthesized offline).",
                "无需下载外部音频（Web Audio API 离线合成）。",
              )}
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              {t(
                "Multilingual Praise Cards are rendered 100% client-side to PNG — student initials never leave the browser.",
                "多语言家长表扬卡 100% 在浏览器本地渲染为 PNG，学生缩写绝不离开本机。",
              )}
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              {t(
                "Classroom stars are positive-only with zero public rankings or exam gradebooks.",
                "课堂鼓励星仅用于正向激励，绝无公开排名或成绩榜单。",
              )}
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              {t(
                "High-contrast WCAG 2.1 AA friendly whiteboard typography & keyboard navigation.",
                "高对比度、符合 WCAG 2.1 AA 的白板字体与键盘导航。",
              )}
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              {t(
                "Compatible with SMART Boards, Promethean panels, ChromeOS, macOS, and Windows.",
                "兼容 SMART 白板、Promethean 大屏、ChromeOS、macOS 与 Windows。",
              )}
            </li>
          </ul>

          <div className="no-print mt-8 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-6">
            <Link
              to="/app"
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-500"
            >
              {t("Try Instant Demo (No Login)", "立即试玩 Demo（无需登录）")}
            </Link>
            <Link
              to="/"
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              {t("View Pricing & Quote Tool", "查看定价与报价工具")}
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
