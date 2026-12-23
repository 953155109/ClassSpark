import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Database,
  EyeOff,
  HardDrive,
  Printer,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { useT } from "../i18n/useT";
import { TEACHER_AUTH_STORAGE_KEY } from "../schemas/authSchema";
import { EPHEMERAL_SESSION_KEY } from "../schemas/ephemeralRoomSchema";
import {
  anonymizeRosterDraft,
  validateRosterLines,
} from "../utils/piiGuard";

const SAMPLE_PII_INPUT =
  "Alex Martinez, kid@school.org, 555-234-5678, 04/15/2014, 123456, Blue Panda";

export function TrustPage() {
  const { t } = useT();
  const [testDraft, setTestDraft] = useState(
    "Alex Martinez, kid@school.org, 555-234-5678",
  );
  const [wipeConfirming, setWipeConfirming] = useState(false);
  const [wipeDone, setWipeDone] = useState(false);

  const testValidation = validateRosterLines(testDraft);
  const sanitizedPreview = anonymizeRosterDraft(testDraft);

  const handleWipeLocalData = () => {
    try {
      window.localStorage.removeItem("classspark_state_v2");
      window.localStorage.removeItem("classspark_classroom_v2");
      window.localStorage.removeItem("classspark_lang_v1");
      window.localStorage.removeItem(TEACHER_AUTH_STORAGE_KEY);
      window.sessionStorage.removeItem(EPHEMERAL_SESSION_KEY);
    } catch {
      // Ignore storage access errors in restricted contexts.
    }
    setWipeConfirming(false);
    setWipeDone(true);
  };

  const dataRows: ReadonlyArray<{
    category: string;
    collected: string;
    collectedGood: boolean;
    safeguard: string;
  }> = [
    {
      category: t(
        "Student Emails / Passwords / Photos / Audio",
        "学生邮箱 / 密码 / 照片 / 录音",
      ),
      collected: t("Never", "从不收集"),
      collectedGood: true,
      safeguard: t(
        "No student account table or recording feature exists",
        "不存在学生账号表，也无录音/拍照上传功能",
      ),
    },
    {
      category: t(
        "Full Names / DOB / Grades / Rankings / IEP",
        "学生全名 / 生日 / 成绩 / 排名 / IEP",
      ),
      collected: t("Blocked / Never", "已拦截 / 从不收集"),
      collectedGood: true,
      safeguard: t(
        "Client-side regex blocks full names, emails, phones, DOBs & 6+ digits",
        "本地正则自动拦截全名、邮箱、电话、生日及 6 位以上编号",
      ),
    },
    {
      category: t(
        "Classroom Seat & Picker Aliases",
        "座位图与点名器显示名",
      ),
      collected: t("Initials / Nicknames Only", "仅缩写或匿名昵称"),
      collectedGood: false,
      safeguard: t(
        "First Name + Last Initial (Alex M.) or anonymous alias (Blue Panda), localStorage only",
        "仅限“名 + 姓首字母”（如 Alex M.）或匿名昵称（如 Blue Panda），仅存本机",
      ),
    },
    {
      category: t(
        "Quick-Join Ephemeral Room Players",
        "扫码临时加入房间玩家",
      ),
      collected: t("Ephemeral (2h TTL)", "阅后即焚（2 小时过期）"),
      collectedGood: false,
      safeguard: t(
        "sessionStorage only; auto-destroys after 2 hours or 1-click End Class & Destroy",
        "仅存 sessionStorage，满 2 小时自动销毁或下课一键彻底清空",
      ),
    },
    {
      category: t(
        "Generated Lesson Decks",
        "生成的互动课件",
      ),
      collected: t("Yes (Curriculum Content)", "是（课程内容）"),
      collectedGood: false,
      safeguard: t(
        "Pre-flight prompt PII guard blocks emails/phones/IDs before AI calls; Zod-validated",
        "发给 AI 前执行隐私拦截（阻止邮箱/电话/学号）；返回结果经 Zod 严格校验",
      ),
    },
  ];

  const subprocessors: ReadonlyArray<{
    vendor: string;
    role: string;
    region: string;
    studentPii: string;
  }> = [
    {
      vendor: t("Static Web Hosting (CDN)", "静态站点托管（CDN）"),
      role: t("App delivery & PWA assets", "应用分发与离线资源"),
      region: "US",
      studentPii: t("None", "无"),
    },
    {
      vendor: t("Future Cloud DB (Post-MVP)", "未来云端数据库（二期规划）"),
      role: t("Teacher accounts & lesson decks only", "仅存教师账号与课件内容"),
      region: "US-East",
      studentPii: t("None (Teacher-Only schema)", "无（纯教师端表结构）"),
    },
    {
      vendor: "Paddle (Merchant of Record)",
      role: t("Teacher/School subscription billing & tax", "教师/学校订阅收款与税务代缴"),
      region: "US / Global",
      studentPii: t("None", "无"),
    },
    {
      vendor: t("BYOK / Zero-Retention LLM API", "BYOK / 零留存大模型 API"),
      role: t("Structured JSON lesson generation (Zero AI training)", "生成结构化课件 JSON（零训练）"),
      region: "US",
      studentPii: t("Blocked pre-flight", "发送前已拦截"),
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
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
              <ShieldCheck className="h-4 w-4" />
              {t("School IT & Principal Privacy Commitment", "学校 IT 与校长隐私承诺")}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-800">
              <Clock className="h-3.5 w-3.5" />
              {t(
                "Aligned with April 2026 Amended COPPA & FERPA",
                "适配 2026 年 4 月修订版 COPPA & FERPA",
              )}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {t(
              "Zero-Student-PII Teacher-Only Architecture",
              "零学生个人信息 · 纯教师端合规架构",
            )}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            {t(
              "Under the amended US COPPA rule (effective April 2026) and FERPA, products that require students under 13 to create accounts or collect names, emails, or audio trigger heavy parental consent and district legal reviews. ClassSpark solves this architecturally: it is strictly Teacher-Only, collects zero student PII, and lets educators launch live whiteboard games tomorrow.",
              "美国修订版 COPPA（2026 年 4 月进入合规执行期）叠加 FERPA 要求：只要产品需要 13 岁以下学生注册账号或收集姓名/邮箱/录音，就必须走繁琐的家长授权与学区法务审查。ClassSpark 从架构底层切入：坚持纯教师端（Teacher-Only）、零学生个人信息，让老师今天看到、明天就能直接在课堂上开玩。",
            )}
          </p>

          {/* 4 Core Architectural Pillars */}
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                <EyeOff className="h-5 w-5 text-emerald-600" />
                {t("Teacher-Only Auth (No Student Accounts)", "纯教师端鉴权（无学生账号）")}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t(
                  "No student sign-up, login screen, email, photo, voice recording, or exam gradebook exists. Classroom stars are positive-only with zero public rankings.",
                  "绝不开放学生注册，不收集邮箱、照片、录音或成绩档案；课堂鼓励星仅用于正向激励，严禁公开排名。",
                )}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                <HardDrive className="h-5 w-5 text-amber-600" />
                {t("Initials & Anonymous Nicknames Only", "仅限缩写或匿名昵称")}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t(
                  "Seats and pickers accept only First Name + Last Initial (e.g., Alex M.) or fun anonymous nicknames (e.g., Blue Panda). Regex guards block full names, emails, phones, DOBs, and 6+ digit IDs with 1-click auto-anonymization.",
                  "座位图和点名器只接受“名 + 姓首字母”（如 Alex M.）或匿名昵称（如 Blue Panda）。内置正则自动拦截全名、邮箱、电话、生日和 6 位以上编号，并支持一键脱敏。",
                )}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Clock className="h-5 w-5 text-indigo-600" />
                {t("Ephemeral Rooms (2h Auto-Destroy)", "临时互动房间（2 小时自动销毁）")}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t(
                  "Optional Quick-Join live rooms live strictly in browser sessionStorage with a 2-hour TTL countdown and a 1-click “End Class & Destroy Now” button—zero permanent student participation logs.",
                  "可选的扫码临时互动房间仅存于浏览器 sessionStorage，内置 2 小时自动销毁倒计时与“下课并立即销毁”按钮，课后零留存。",
                )}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Sparkles className="h-5 w-5 text-rose-600" />
                {t("Pre-Flight Prompt Guard & Zero AI Training", "AI 发送前脱敏拦截 & 零训练")}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t(
                  "Lesson prompts are scanned before calling any AI API to block accidental student emails, phone numbers, DOBs, or IDs. Educator decks are never used to train foundation models.",
                  "发往任何大模型 API 前均自动扫描课文，拦截误粘贴的学生邮箱、电话、生日或学号；教案与课件绝不用于训练基础模型。",
                )}
              </p>
            </div>
          </div>

          {/* Interactive Live Zero-PII Guard Self-Test */}
          <div className="no-print mt-8 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                <ShieldAlert className="h-5 w-5 text-indigo-600" />
                {t("Try Our Zero-PII Guard Live", "在线测试零隐私拦截守卫")}
              </h2>
              <button
                type="button"
                onClick={() => setTestDraft(SAMPLE_PII_INPUT)}
                className="rounded-lg border border-indigo-200 bg-white px-3 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-50"
              >
                {t("Load Sample PII Test", "填入测试样例")}
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              {t(
                "Everything runs 100% locally in your browser. Try pasting a full name, email, phone number, DOB, or 6+ digit student ID:",
                "全部校验 100% 在本地浏览器运行。试试粘贴学生全名、邮箱、电话、生日或 6 位以上学号：",
              )}
            </p>
            <input
              type="text"
              value={testDraft}
              onChange={(e) => setTestDraft(e.target.value)}
              aria-label={t("Live Zero-PII Guard test input", "在线零隐私守卫测试输入框")}
              className="mt-3 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500"
            />
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div
                className={`rounded-xl border p-3.5 text-xs ${
                  testValidation.ok
                    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                    : "border-rose-200 bg-rose-50 text-rose-900"
                }`}
              >
                <p className="font-extrabold">
                  {testValidation.ok
                    ? t("✓ Safe for Classroom Roster", "✓ 通过零隐私校验，可安全保存")
                    : t(
                        `✕ Blocked (${testValidation.violations.length} risk item${testValidation.violations.length === 1 ? "" : "s"})`,
                        `✕ 已拦截（检测到 ${testValidation.violations.length} 项风险内容）`,
                      )}
                </p>
                {!testValidation.ok ? (
                  <ul className="mt-1.5 list-disc space-y-1 pl-4">
                    {testValidation.violations.slice(0, 5).map((v, idx) => (
                      <li key={`${v.line}-${idx}`}>
                        <strong>&ldquo;{v.line}&rdquo;</strong> — {v.reason}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-700">
                <p className="font-extrabold text-slate-900">
                  {t("Auto-Sanitized Preview", "一键脱敏预览")}
                </p>
                <p className="mt-1.5 whitespace-pre-line font-mono text-emerald-700">
                  {sanitizedPreview.length > 0
                    ? sanitizedPreview
                    : t("(All unsafe entries dropped)", "（全部风险项已剔除）")}
                </p>
              </div>
            </div>
          </div>

          {/* Data Handling Table */}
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
                      <td
                        className={`py-2.5 pr-4 ${
                          row.collectedGood ? "font-bold text-emerald-700" : ""
                        }`}
                      >
                        {row.collected}
                      </td>
                      <td className="py-2.5">{row.safeguard}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Transparent US-Region Subprocessors Table */}
          <div className="mt-6 rounded-2xl border border-slate-200 p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Server className="h-5 w-5 text-emerald-600" />
              {t("Transparent US-Region Subprocessors", "透明底层服务商列表（美国节点）")}
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="py-2 pr-4">{t("Service", "服务商")}</th>
                    <th className="py-2 pr-4">{t("Purpose", "用途")}</th>
                    <th className="py-2 pr-4">{t("Region", "存储节点")}</th>
                    <th className="py-2">{t("Student PII", "学生隐私数据")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {subprocessors.map((item) => (
                    <tr key={item.vendor}>
                      <td className="py-2.5 pr-4 font-semibold">{item.vendor}</td>
                      <td className="py-2.5 pr-4">{item.role}</td>
                      <td className="py-2.5 pr-4 font-mono text-xs">{item.region}</td>
                      <td className="py-2.5 font-bold text-emerald-700">{item.studentPii}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Checklist */}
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
                "High-contrast WCAG 2.1 AA friendly whiteboard typography & keyboard navigation.",
                "高对比度、符合 WCAG 2.1 AA 的白板字体与键盘导航。",
              )}
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              {t(
                "No ads, no data brokerage, and 30-day permanent deletion guarantee for future cloud accounts.",
                "无广告、不出售数据；未来若推出云端账号，承诺 30 天内彻底清除。",
              )}
            </li>
          </ul>

          {/* 1-Click Local Data Wipe */}
          <div className="no-print mt-8 rounded-2xl border border-rose-200 bg-rose-50/60 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-rose-950">
                  <Trash2 className="h-4 w-4 text-rose-600" />
                  {t("1-Click Wipe All Local Browser Data", "一键彻底清空本机数据")}
                </h3>
                <p className="mt-1 text-xs text-rose-800">
                  {t(
                    "Removes all locally saved decks, classroom seating charts, rosters, language preferences, and any active ephemeral room.",
                    "立即删除本地保存的全部课件、教室座位图、名单、语言设置以及任何临时房间会话。",
                  )}
                </p>
              </div>
              {wipeConfirming ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setWipeConfirming(false)}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700"
                  >
                    {t("Cancel", "取消")}
                  </button>
                  <button
                    type="button"
                    onClick={handleWipeLocalData}
                    className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-rose-500"
                  >
                    {t("Confirm Wipe", "确认清空")}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setWipeDone(false);
                    setWipeConfirming(true);
                  }}
                  className="rounded-xl border border-rose-300 bg-white px-4 py-2 text-xs font-extrabold text-rose-700 transition hover:bg-rose-600 hover:text-white"
                >
                  {t("Wipe Local Data", "清空本机数据")}
                </button>
              )}
            </div>
            {wipeDone ? (
              <p className="mt-2.5 text-xs font-bold text-emerald-700">
                ✓{" "}
                {t(
                  "All local ClassSpark data and ephemeral session keys have been wiped.",
                  "所有本地 ClassSpark 数据与临时房间会话已彻底清空。",
                )}
              </p>
            ) : null}
          </div>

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
