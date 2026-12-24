import { Check, Copy, FileText, Mail, Printer, ShieldCheck, X } from "lucide-react";
import { useEffect, useState } from "react";
import { z } from "zod";
import { useT } from "../i18n/useT";

interface PrincipalLetterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const QuotePlanSchema = z.enum(["pro_annual", "school_pack"]);
type QuotePlan = z.infer<typeof QuotePlanSchema>;

const PreviewTabSchema = z.enum(["email", "quote"]);
type PreviewTab = z.infer<typeof PreviewTabSchema>;

interface PlanMeta {
  label: string;
  priceDisplay: string;
  unitPrice: string;
  seats: string;
  summary: string;
}

const PLAN_DETAILS: Readonly<Record<QuotePlan, PlanMeta>> = {
  pro_annual: {
    label: "Teacher Pro (Annual)",
    priceDisplay: "$89.00 / year",
    unitPrice: "$89.00",
    seats: "1 Educator Seat",
    summary: "Up to 60 AI-generated interactive games per month, CCSS/NGSS alignment, offline PWA board caching, and full Teacher Dock.",
  },
  school_pack: {
    label: "School / Department Pack (Annual)",
    priceDisplay: "$990.00 / year",
    unitPrice: "$990.00",
    seats: "Up to 15 Educator Seats",
    summary: "Unlimited shared school game library, department collaboration, PO / check invoicing, and IT privacy documentation pack.",
  },
};

export function PrincipalLetterModal({ isOpen, onClose }: PrincipalLetterModalProps) {
  const { t } = useT();
  const [teacherName, setTeacherName] = useState("Jordan Taylor");
  const [schoolName, setSchoolName] = useState("Oakridge Middle School");
  const [gradeSubject, setGradeSubject] = useState("5th Grade Science & Math");
  const [selectedPlan, setSelectedPlan] = useState<QuotePlan>("school_pack");
  const [activeTab, setActiveTab] = useState<PreviewTab>("email");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const plan = PLAN_DETAILS[selectedPlan];
  const safeTeacher = teacherName.trim() || "[Your Name]";
  const safeSchool = schoolName.trim() || "[School Name]";
  const safeGrade = gradeSubject.trim() || "Grade 3–8";
  const quoteDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const quoteNumber = `CS-${new Date().getFullYear()}-${selectedPlan === "school_pack" ? "1048" : "0892"}`;

  const emailSubject = `Instructional Tool Request: ClassSpark (${plan.label}) for ${safeSchool}`;
  const trustUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/trust`
      : "https://classspark-jet.vercel.app/trust";

  const emailBody = `Subject: ${emailSubject}

Dear Principal / Instructional Budget Coordinator,

I would like to request approval to use ClassSpark (${plan.label} — ${plan.priceDisplay}) for ${safeGrade} at ${safeSchool}.

Why ClassSpark supports our classroom goals:
• Saves Prep Time: Turns any lesson passage or CCSS/NGSS standard into a live whiteboard review game in about 30 seconds — replacing hours spent building slide decks by hand.
• Whole-Class Engagement Without Device Chaos: Projects directly onto our SMART Board or classroom projector with built-in team scoreboards, timers, and random pickers. No student Chromebooks or forgotten logins required.
• 100% Zero-Student-PII Architecture: ClassSpark is strictly teacher-only. There are zero student accounts, zero data tracking or ads, zero AI model training on educator materials, and the local-first name picker blocks emails, phone numbers, and student IDs.

Investment & Billing:
• Plan: ${plan.label} (${plan.seats})
• Annual Total: ${plan.priceDisplay}
• Quote Reference: ${quoteNumber} (Purchase Orders & school checks accepted)

You can review the 1-page IT & Privacy Trust Summary anytime at: ${trustUrl}

Thank you for considering this request to boost student engagement while saving valuable planning time!

Warm regards,
${safeTeacher}
${safeGrade}
${safeSchool}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(emailBody);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handlePrint = () => {
    setActiveTab("quote");
    window.setTimeout(() => {
      window.print();
    }, 100);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="principal-letter-title"
    >
      <div className="print-only-sheet relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="no-print flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <FileText className="h-5 w-5" />
            </span>
            <div>
              <h2 id="principal-letter-title" className="text-lg font-bold text-slate-900">
                {t("Principal Request Letter & Price Quote", "校长申请信与报价单")}
              </h2>
              <p className="text-xs text-slate-500">
                {t("Customize in 10 seconds and copy or print for your school administrator.", "10 秒定制，复制或打印后发给学校管理员（信件与报价单内容为英文）。")}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid flex-1 gap-6 overflow-y-auto p-6 md:grid-cols-12">
          <div className="no-print space-y-4 md:col-span-4">
            <div>
              <label htmlFor="teacher-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                {t("Your Name", "你的姓名")}
              </label>
              <input
                id="teacher-name"
                type="text"
                value={teacherName}
                onChange={(e) => setTeacherName(e.target.value)}
                placeholder="e.g., Jordan Taylor"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="school-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                {t("School Name", "学校名称")}
              </label>
              <input
                id="school-name"
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="e.g., Oakridge Middle School"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="grade-subject" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                {t("Grade / Subject", "年级 / 学科")}
              </label>
              <input
                id="grade-subject"
                type="text"
                value={gradeSubject}
                onChange={(e) => setGradeSubject(e.target.value)}
                placeholder="e.g., 5th Grade Science"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="quote-plan" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                {t("Requested Plan", "申请的套餐")}
              </label>
              <select
                id="quote-plan"
                value={selectedPlan}
                onChange={(e) => {
                  const parsed = QuotePlanSchema.safeParse(e.target.value);
                  if (parsed.success) {
                    setSelectedPlan(parsed.data);
                  }
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500"
              >
                <option value="school_pack">School Pack ($990/yr · 15 seats)</option>
                <option value="pro_annual">Teacher Pro ($89/yr · 1 seat)</option>
              </select>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
              <div className="mb-1 flex items-center gap-1.5 font-semibold">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                {t("Easy School IT Approval", "便于学校 IT 审批")}
              </div>
              {t("Includes Zero-Student-PII architecture statement so most schools approve without lengthy data-privacy delays.", "内含零学生个人信息架构声明，让多数学校无需漫长的数据隐私审查即可批准。")}
            </div>
          </div>

          <div className="flex flex-col md:col-span-8">
            <div className="no-print mb-3 flex items-center justify-between gap-2">
              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    const parsed = PreviewTabSchema.safeParse("email");
                    if (parsed.success) setActiveTab(parsed.data);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                    activeTab === "email"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Mail className="h-3.5 w-3.5" />
                  {t("Email Draft", "邮件草稿")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const parsed = PreviewTabSchema.safeParse("quote");
                    if (parsed.success) setActiveTab(parsed.data);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                    activeTab === "quote"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  {t("Price Quote Preview", "报价单预览")}
                </button>
              </div>

              <div className="flex items-center gap-2">
                {activeTab === "email" ? (
                  <button
                    type="button"
                    onClick={() => void handleCopy()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? t("Copied Email!", "已复制！") : t("Copy Email", "复制邮件")}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <Printer className="h-3.5 w-3.5" />
                  {t("Print Quote / PDF", "打印报价单 / 存为 PDF")}
                </button>
              </div>
            </div>

            {activeTab === "email" ? (
              <pre className="flex-1 whitespace-pre-wrap rounded-2xl border border-slate-200 bg-slate-50 p-5 font-sans text-sm leading-relaxed text-slate-800">
                {emailBody}
              </pre>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm">
                <div className="flex items-start justify-between border-b border-slate-200 pb-4">
                  <div>
                    <p className="text-xl font-extrabold tracking-tight text-slate-900">
                      Class<span className="text-indigo-600">Spark</span>
                    </p>
                    <p className="text-xs text-slate-500">
                      Official Instructional Software Quote
                    </p>
                  </div>
                  <div className="text-right text-xs text-slate-600">
                    <p className="font-bold text-slate-900">Quote #{quoteNumber}</p>
                    <p>Date: {quoteDate}</p>
                    <p>Valid for 60 days</p>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 text-xs sm:grid-cols-2">
                  <div>
                    <p className="font-semibold uppercase tracking-wide text-slate-400">Prepared For</p>
                    <p className="mt-1 font-bold text-slate-900">{safeSchool}</p>
                    <p className="text-slate-600">Attn: Principal / Budget Coordinator</p>
                    <p className="text-slate-600">Requested by: {safeTeacher} ({safeGrade})</p>
                  </div>
                  <div>
                    <p className="font-semibold uppercase tracking-wide text-slate-400">Vendor Terms</p>
                    <p className="mt-1 font-bold text-slate-900">ClassSpark Education MVP</p>
                    <p className="text-slate-600">Payment: Purchase Order (PO), Check, or Card</p>
                    <p className="text-slate-600">Compliance: 100% Zero-Student-PII</p>
                  </div>
                </div>

                <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        <th className="px-4 py-2.5 font-semibold">Line Item</th>
                        <th className="px-4 py-2.5 font-semibold">Seats</th>
                        <th className="px-4 py-2.5 text-right font-semibold">Annual Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      <tr>
                        <td className="px-4 py-3">
                          <p className="font-bold text-slate-900">{plan.label}</p>
                          <p className="mt-0.5 text-slate-600">{plan.summary}</p>
                        </td>
                        <td className="px-4 py-3 text-slate-700">{plan.seats}</td>
                        <td className="px-4 py-3 text-right font-bold text-slate-900">
                          {plan.unitPrice}
                        </td>
                      </tr>
                    </tbody>
                    <tfoot className="bg-indigo-50/70">
                      <tr>
                        <td colSpan={2} className="px-4 py-3 text-right font-bold text-slate-900">
                          Total Due (USD)
                        </td>
                        <td className="px-4 py-3 text-right text-sm font-extrabold text-indigo-700">
                          {plan.unitPrice}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                <div className="mt-4 rounded-xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
                  <strong>Privacy & Safety Note:</strong> ClassSpark is a teacher-only whiteboard presentation platform. It creates zero student accounts, collects no student personal information (COPPA & FERPA friendly), displays no third-party ads, and never trains AI models on educator lessons.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
