import { Eye, EyeOff, KeyRound, ShieldCheck, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { ByokConfig } from "../schemas/appSchema";
import { useT } from "../i18n/useT";

interface ByokSettingsModalProps {
  isOpen: boolean;
  config: ByokConfig;
  onSave: (patch: Partial<ByokConfig>) => void;
  onClose: () => void;
}

export function ByokSettingsModal({
  isOpen,
  config,
  onSave,
  onClose,
}: ByokSettingsModalProps) {
  const { t, lang } = useT();
  const [baseUrl, setBaseUrl] = useState(config.baseUrl);
  const [apiKey, setApiKey] = useState(config.apiKey);
  const [model, setModel] = useState(config.model);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setBaseUrl(config.baseUrl);
      setApiKey(config.apiKey);
      setModel(config.model);
    }
  }, [isOpen, config.baseUrl, config.apiKey, config.model]);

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

  const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSave({
      baseUrl: baseUrl.trim() || "https://api.openai.com/v1",
      apiKey: apiKey.trim(),
      model: model.trim() || "gpt-4o-mini",
      mode: apiKey.trim().length > 0 ? "byok" : config.mode,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="byok-settings-title"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <KeyRound className="h-5 w-5" />
            </span>
            <div>
              <h2 id="byok-settings-title" className="text-base font-bold text-slate-900">
                {t("OpenAI-Compatible API Settings", "OpenAI 兼容 API 设置")}
              </h2>
              <p className="text-xs text-slate-500">
                {t("Bring your own key for live Structured JSON game generation.", "自带 Key，实时生成结构化 JSON 游戏。")}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close API settings"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4 p-6">
          <div>
            <label htmlFor="byok-base-url" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              {t("Base URL", "接口地址 Base URL")}
            </label>
            <input
              id="byok-base-url"
              type="url"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://api.openai.com/v1"
              required
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500"
            />
            <p className="mt-1 text-xs text-slate-500">
              {t("Works with OpenAI, OpenRouter, Groq, Together, or any OpenAI-compatible endpoint.", "支持 OpenAI、OpenRouter、Groq、Together 或任何 OpenAI 兼容接口。")}
            </p>
          </div>

          <div>
            <label htmlFor="byok-api-key" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              {t("API Key", "API 密钥")}
            </label>
            <div className="relative">
              <input
                id="byok-api-key"
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-..."
                autoComplete="off"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 pr-11 text-sm text-slate-900 focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? t("Hide API key", "隐藏密钥") : t("Show API key", "显示密钥")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="byok-model" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              {t("Model Name", "模型名称")}
            </label>
            <input
              id="byok-model"
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="gpt-4o-mini"
              required
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500"
            />
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-900">
            <div className="mb-1 flex items-center gap-1.5 font-semibold">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              {t("Local Browser Storage Only", "仅保存在本地浏览器")}
            </div>
            {lang === "zh" ? (<>你的 API Key 只保存在本浏览器的 <code className="rounded bg-white px-1 py-0.5">localStorage</code> 中，并直接发送到你配置的 Base URL。返回内容会用 <code className="rounded bg-white px-1 py-0.5">InteractiveDeckSchema.safeParse()</code> 严格校验。</>) : (<>Your API key stays inside this browser’s <code className="rounded bg-white px-1 py-0.5">localStorage</code> and is sent directly to your configured Base URL. Responses are strictly verified with <code className="rounded bg-white px-1 py-0.5">InteractiveDeckSchema.safeParse()</code>.</>)}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                setApiKey("");
                onSave({ apiKey: "", mode: "demo" });
                onClose();
              }}
              className="mr-auto rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
            >
              {t("Clear Key", "清除密钥")}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              {t("Cancel", "取消")}
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-bold text-white transition hover:bg-indigo-500"
            >
              {t("Save Settings", "保存设置")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
