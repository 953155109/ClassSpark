import { ArrowRight, ChevronDown, Rocket, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { GoogleLogoSvg } from "../TeacherSignInModal";
import { useT } from "../../i18n/useT";
import {
  DEMO_GOOGLE_ACCOUNTS,
  type TeacherAccount,
} from "../../schemas/authSchema";
import {
  isLiveGoogleOAuthConfigured,
  signInWithLiveGoogleOAuth,
} from "../../utils/googleAuth";
import { playClick, playCorrect } from "../../utils/soundEngine";

export interface LaunchStepAuthProps {
  teacher: TeacherAccount | null;
  soundMuted: boolean;
  onContinueAsGuest: () => void;
  onGoogleDemoPick: (profile: {
    name: string;
    email: string;
    isDemo?: boolean;
  }) => void;
  onEmailSignIn: (email: string) => boolean;
  onSignOut: () => void;
  onProceed: () => void;
}

export function LaunchStepAuth({
  teacher,
  soundMuted,
  onContinueAsGuest,
  onGoogleDemoPick,
  onEmailSignIn,
  onSignOut,
  onProceed,
}: LaunchStepAuthProps) {
  const { t, lang } = useT();
  const [personaDrawerOpen, setPersonaDrawerOpen] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [oauthError, setOauthError] = useState<string | null>(null);
  const liveOAuthReady = isLiveGoogleOAuthConfigured();

  const handleLiveGoogle = async () => {
    setOauthError(null);
    setOauthLoading(true);
    const result = await signInWithLiveGoogleOAuth();
    setOauthLoading(false);
    if (!result.ok) {
      setOauthError(result.error);
      return;
    }
    playCorrect(soundMuted);
    onGoogleDemoPick({ ...result.profile, isDemo: false });
  };

  const handleEmailSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ok = onEmailSignIn(emailInput);
    if (!ok) {
      setEmailError(
        t("Please enter a valid school email address.", "请输入有效的学校邮箱地址。"),
      );
      return;
    }
    setEmailError(null);
    playCorrect(soundMuted);
    onProceed();
  };

  return (
    <div className="mx-auto max-w-lg text-center">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
        <ShieldCheck className="h-4 w-4" />
        {t("Step 1 · Choose How to Start", "第 1 步 · 选择体验方式")}
      </span>
      <h2 className="mt-3 text-2xl font-extrabold text-slate-900">
        {teacher !== null
          ? t("Demo Persona Active", "已启用示例教师身份")
          : t("Launch Instantly — No Sign-In Required", "免登录立即开始体验")}
      </h2>
      <p className="mt-1.5 text-sm text-slate-500">
        {t(
          "Try the full classroom workflow right in your browser. Zero student accounts and zero data sent to our servers.",
          "直接在浏览器里体验完整课堂流程。零学生账号、零数据上传服务器。",
        )}
      </p>

      {teacher !== null ? (
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-left">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-sm font-extrabold text-slate-900">
                  {teacher.name}
                </p>
                <span className="rounded-full bg-amber-200/80 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-amber-900">
                  Demo Preview
                </span>
              </div>
              <p className="truncate text-xs text-slate-600">{teacher.email}</p>
              <p className="mt-1 text-[11px] font-semibold text-amber-900">
                {teacher.provider === "google_sso"
                  ? t(
                      "Simulated Workspace persona stored locally (not live Google OAuth).",
                      "本地模拟教育账号身份（非真实 Google OAuth 登录）。",
                    )
                  : t("Local demo school email", "本地演示学校邮箱")}
              </p>
            </div>
            <GoogleLogoSvg className="h-7 w-7 shrink-0" />
          </div>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={onProceed}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-extrabold text-white hover:bg-indigo-500"
            >
              {t("Continue to Class Roster", "下一步：导入班级名单")}
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              {t("Switch to Guest", "切回访客模式")}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {liveOAuthReady ? (
            <button
              type="button"
              disabled={oauthLoading}
              onClick={() => void handleLiveGoogle()}
              className="flex w-full items-center justify-between gap-2.5 rounded-2xl border-2 border-slate-900 bg-white px-5 py-3.5 text-sm font-extrabold text-slate-900 shadow-md transition hover:-translate-y-0.5 hover:bg-slate-50 disabled:opacity-60"
            >
              <span className="flex items-center gap-2.5">
                <GoogleLogoSvg className="h-5 w-5 shrink-0" />
                {oauthLoading
                  ? t("Connecting to Google...", "正在连接 Google...")
                  : t("Continue with Google", "使用 Google 账号登录")}
              </span>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-emerald-800">
                Live OAuth
              </span>
            </button>
          ) : null}

          {oauthError !== null ? (
            <p role="alert" className="text-xs font-semibold text-rose-600">
              {oauthError}
            </p>
          ) : null}

          <button
            type="button"
            onClick={() => {
              playCorrect(soundMuted);
              onContinueAsGuest();
            }}
            className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-indigo-600 px-6 py-4 text-base font-extrabold text-white shadow-lg shadow-indigo-600/25 transition hover:-translate-y-0.5 hover:bg-indigo-500"
          >
            <Rocket className="h-5 w-5 shrink-0" />
            {t(
              "Launch Instantly as Guest (No Sign-In)",
              "以访客身份立即开始（免登录）",
            )}
            <ArrowRight className="h-5 w-5 shrink-0" />
          </button>

          <p className="text-[11px] font-semibold text-emerald-700">
            {t(
              "100% Zero-Student-PII • Works on SMART Boards & Chromebooks • COPPA & FERPA Safe",
              "100% 零学生个人信息 • 适配 SMART 白板与 Chromebook • 符合 COPPA & FERPA",
            )}
          </p>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 text-left">
            <button
              type="button"
              aria-expanded={personaDrawerOpen}
              onClick={() => {
                playClick(soundMuted);
                setPersonaDrawerOpen((prev) => !prev);
              }}
              className="flex w-full items-center justify-between gap-2 px-4 py-3 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
            >
              <span className="flex flex-wrap items-center gap-2">
                <span>
                  {t(
                    "Preview Demo Teacher Persona (Simulated Workspace Account)",
                    "预览示例教师身份（模拟教育账号）",
                  )}
                </span>
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wide text-amber-800">
                  Demo Preview
                </span>
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                  personaDrawerOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {personaDrawerOpen ? (
              <div className="space-y-3 border-t border-slate-200 bg-white p-4">
                <p className="text-[11px] leading-relaxed text-slate-500">
                  {t(
                    "Preview only — these are simulated local accounts to test teacher-facing branding (not live Google OAuth). Real Google Workspace SSO launches in v1.1.",
                    "仅作演示预览——以下为本地模拟账号，用于体验教师端界面（非真实 Google OAuth 登录）。真实 Google SSO 将在 v1.1 上线。",
                  )}
                </p>

                <div className="space-y-2">
                  {DEMO_GOOGLE_ACCOUNTS.map((acct) => (
                    <button
                      key={acct.email}
                      type="button"
                      onClick={() => {
                        playCorrect(soundMuted);
                        onGoogleDemoPick(acct);
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left transition hover:border-indigo-300 hover:bg-white"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <GoogleLogoSvg className="h-5 w-5 shrink-0" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-extrabold text-slate-900">
                            {acct.name}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">
                            {acct.email} · {lang === "zh" ? acct.roleZh : acct.roleEn}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wide text-amber-800">
                        Demo Preview
                      </span>
                    </button>
                  ))}
                </div>

                <div className="my-2 flex items-center gap-3">
                  <span className="h-px flex-1 bg-slate-200" />
                  <span className="text-[10px] font-bold uppercase text-slate-400">
                    {t("Or local school email", "或本地演示邮箱")}
                  </span>
                  <span className="h-px flex-1 bg-slate-200" />
                </div>

                <form onSubmit={handleEmailSubmit} className="flex gap-2">
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => {
                      setEmailInput(e.target.value);
                      if (emailError !== null) setEmailError(null);
                    }}
                    placeholder="teacher@school.edu"
                    className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-600"
                  >
                    {t("Preview", "体验")}
                  </button>
                </form>
                {emailError !== null ? (
                  <p className="text-left text-xs font-semibold text-rose-600">
                    {emailError}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
