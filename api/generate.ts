import { z } from "zod";
import {
  buildEngineSystemPrompt,
  detectHardPiiKinds,
  type HardPiiKind,
} from "../src/shared/aiShared.js";

export const ProxyEngineTypeSchema = z.enum([
  "jeopardy_battle",
  "touch_sort",
  "escape_lock",
  "four_corners",
  "vocab_match",
  "step_explorer",
]);

export const ProxyGradeLevelSchema = z.enum([
  "Grade 3",
  "Grade 4",
  "Grade 5",
  "Grade 6",
  "Grade 7",
  "Grade 8",
]);

export const ProxyRequestSchema = z.object({
  engineType: ProxyEngineTypeSchema,
  gradeLevel: ProxyGradeLevelSchema,
  topicOrPassage: z.string().min(3).max(6000),
  standardCode: z.string().max(40).optional().default(""),
  lang: z.enum(["en", "zh"]).optional().default("en"),
  byok: z
    .object({
      baseUrl: z.string().url().max(240),
      apiKey: z.string().min(1).max(240),
      model: z.string().min(1).max(80).default("gpt-4o-mini"),
    })
    .optional(),
});

export type ProxyRequestPayload = z.infer<typeof ProxyRequestSchema>;

const OpenAiEnvelopeSchema = z.object({
  choices: z
    .array(
      z.object({
        message: z.object({
          content: z.string(),
        }),
      }),
    )
    .min(1),
});

const ServerEnvSchema = z.object({
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_BASE_URL: z.string().optional(),
  OPENAI_MODEL: z.string().optional(),
});

function readServerEnv(): z.infer<typeof ServerEnvSchema> {
  const proc: unknown = Reflect.get(globalThis, "process");
  if (typeof proc !== "object" || proc === null) {
    return {};
  }
  const env: unknown = Reflect.get(proc, "env");
  const parsed = ServerEnvSchema.safeParse(env);
  return parsed.success ? parsed.data : {};
}

export function detectServerPromptPii(text: string): HardPiiKind[] {
  return detectHardPiiKinds(text);
}

function isBlockedIpv6Host(host: string): boolean {
  const unbracketed =
    host.startsWith("[") && host.endsWith("]") ? host.slice(1, -1) : host;
  const lower = unbracketed.toLowerCase();
  if (!lower.includes(":")) {
    return false;
  }
  if (
    lower === "::" ||
    lower === "::1" ||
    lower === "0:0:0:0:0:0:0:0" ||
    lower === "0:0:0:0:0:0:0:1"
  ) {
    return true;
  }
  // IPv4-mapped IPv6 (e.g. ::ffff:127.0.0.1 normalized to ::ffff:7f00:1)
  if (lower.startsWith("::ffff:") || lower.includes(":ffff:")) {
    return true;
  }
  // ULA (fc00::/7), Link-local (fe80::/10), Site-local (fec0::/10), Multicast (ff00::/8)
  if (
    /^f[cd][0-9a-f]{2}:/.test(lower) ||
    /^fe[89ab][0-9a-f]:/.test(lower) ||
    /^fe[c-f][0-9a-f]:/.test(lower) ||
    /^ff[0-9a-f]{2}:/.test(lower)
  ) {
    return true;
  }
  return false;
}

export function validateUpstreamBaseUrl(
  rawUrl: string,
): { ok: true; normalized: string } | { ok: false; reason: string } {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { ok: false, reason: "Invalid upstream base URL." };
  }

  if (parsed.protocol !== "https:") {
    return { ok: false, reason: "Only HTTPS upstream endpoints are permitted." };
  }

  if (parsed.username || parsed.password) {
    return { ok: false, reason: "Embedded URL credentials are not allowed." };
  }

  const host = parsed.hostname.toLowerCase();
  const blockedExact = new Set(["localhost", "0.0.0.0", "127.0.0.1", "::1", "[::1]"]);
  if (
    blockedExact.has(host) ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".localhost")
  ) {
    return { ok: false, reason: "Local or internal hostnames are blocked." };
  }

  if (isBlockedIpv6Host(host)) {
    return { ok: false, reason: "Private, loopback, or mapped IPv6 addresses are blocked." };
  }

  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match !== null) {
    const a = Number(ipv4Match[1]);
    const b = Number(ipv4Match[2]);
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 192 && b === 0) ||
      a >= 224
    ) {
      return { ok: false, reason: "Private, reserved, or link-local IP addresses are blocked." };
    }
  }

  const normalized = parsed.toString().replace(/\/+$/, "");
  return { ok: true, normalized };
}

/**
 * NOTE: This in-memory sliding-window limiter is scoped to a single serverless instance.
 * Cold starts and horizontal scaling reset/split counters across instances.
 * Before exposing a managed public OPENAI_API_KEY to open traffic, replace this with
 * a shared store such as Upstash Redis (`@upstash/ratelimit`).
 */
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 20;
const UPSTREAM_TIMEOUT_MS = 25_000;
const rateBuckets = new Map<string, number[]>();

export function checkRateLimit(
  ip: string,
  nowMs = Date.now(),
  maxRequests = RATE_LIMIT_MAX,
  windowMs = RATE_WINDOW_MS,
): { allowed: boolean; remaining: number } {
  const safeIp = ip.trim() || "unknown";
  const cutoff = nowMs - windowMs;
  const recent = (rateBuckets.get(safeIp) ?? []).filter((ts) => ts > cutoff);
  if (recent.length >= maxRequests) {
    rateBuckets.set(safeIp, recent);
    return { allowed: false, remaining: 0 };
  }
  recent.push(nowMs);
  rateBuckets.set(safeIp, recent);
  return { allowed: true, remaining: Math.max(0, maxRequests - recent.length) };
}

export function resetRateLimitsForTest(): void {
  rateBuckets.clear();
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export function handleGenerateGet(): Response {
  const env = readServerEnv();
  return jsonResponse({
    ok: true,
    managedProxyAvailable: Boolean(env.OPENAI_API_KEY?.trim()),
    corsRelayAvailable: true,
    defaultModel: env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
  });
}

export async function handleGeneratePost(
  request: Request,
  fetchImpl: typeof fetch = fetch,
): Promise<Response> {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const clientIp = (
    forwardedFor?.split(",")[0] ??
    request.headers.get("x-real-ip") ??
    "local"
  ).trim();
  const rate = checkRateLimit(clientIp);
  if (!rate.allowed) {
    return jsonResponse(
      {
        ok: false,
        error: "Rate limit exceeded. Please wait a few minutes and try again.",
      },
      429,
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: "Request body must be valid JSON." }, 400);
  }

  const parsed = ProxyRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return jsonResponse(
      {
        ok: false,
        error: "Invalid generation request payload.",
        details: parsed.error.issues
          .slice(0, 4)
          .map((i) => `${i.path.join(".") || "root"}: ${i.message}`)
          .join(" • "),
      },
      400,
    );
  }

  const data = parsed.data;
  const piiKinds = detectHardPiiKinds(data.topicOrPassage);
  if (piiKinds.length > 0) {
    return jsonResponse(
      {
        ok: false,
        error: "Blocked before contacting AI: lesson text contains potential student PII.",
        details: `Detected: ${piiKinds.join(", ")}`,
      },
      400,
    );
  }

  const env = readServerEnv();
  let upstreamBaseUrl = "";
  let upstreamApiKey = "";
  let upstreamModel = "";

  if (data.byok !== undefined) {
    const urlCheck = validateUpstreamBaseUrl(data.byok.baseUrl);
    if (!urlCheck.ok) {
      return jsonResponse({ ok: false, error: urlCheck.reason }, 400);
    }
    upstreamBaseUrl = urlCheck.normalized;
    upstreamApiKey = data.byok.apiKey.trim();
    upstreamModel = data.byok.model.trim() || "gpt-4o-mini";
  } else {
    const serverKey = env.OPENAI_API_KEY?.trim() ?? "";
    if (serverKey.length === 0) {
      return jsonResponse(
        {
          ok: false,
          error: "Managed server AI proxy is not configured yet.",
          details:
            "Set OPENAI_API_KEY in Vercel environment variables, or use Demo / BYOK mode.",
        },
        503,
      );
    }
    const serverBase = env.OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1";
    const urlCheck = validateUpstreamBaseUrl(serverBase);
    if (!urlCheck.ok) {
      return jsonResponse({ ok: false, error: "Server OPENAI_BASE_URL is invalid." }, 500);
    }
    upstreamBaseUrl = urlCheck.normalized;
    upstreamApiKey = serverKey;
    upstreamModel = env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
  }

  const userPrompt = [
    `Target Grade Level: ${data.gradeLevel}`,
    data.standardCode.trim()
      ? `Target Standard Code: ${data.standardCode.trim()}`
      : "Target Standard Code: Auto-align to US Grade 3-8 standards",
    "Lesson Topic or Passage:",
    data.topicOrPassage.trim().slice(0, 6000),
  ].join("\n\n");

  let upstreamResponse: Response;
  try {
    upstreamResponse = await fetchImpl(`${upstreamBaseUrl}/chat/completions`, {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${upstreamApiKey}`,
      },
      body: JSON.stringify({
        model: upstreamModel,
        temperature: 0.5,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: buildEngineSystemPrompt(data.engineType, data.lang) },
          { role: "user", content: userPrompt },
        ],
      }),
    });
  } catch (err) {
    if (
      err instanceof Error &&
      (err.name === "TimeoutError" || err.name === "AbortError")
    ) {
      return jsonResponse(
        { ok: false, error: "Upstream AI request timed out after 25 seconds." },
        504,
      );
    }
    return jsonResponse(
      { ok: false, error: "Failed to reach the upstream OpenAI-compatible endpoint." },
      502,
    );
  }

  if (!upstreamResponse.ok) {
    let snippet = "";
    try {
      snippet = (await upstreamResponse.text()).slice(0, 240);
    } catch {
      snippet = "";
    }
    return jsonResponse(
      {
        ok: false,
        error: `Upstream AI request failed with HTTP ${upstreamResponse.status}.`,
        details: snippet,
      },
      upstreamResponse.status >= 400 && upstreamResponse.status < 600
        ? upstreamResponse.status
        : 502,
    );
  }

  let wrapperJson: unknown;
  try {
    wrapperJson = await upstreamResponse.json();
  } catch {
    return jsonResponse({ ok: false, error: "Upstream returned invalid JSON." }, 502);
  }

  const envelope = OpenAiEnvelopeSchema.safeParse(wrapperJson);
  if (!envelope.success) {
    return jsonResponse(
      { ok: false, error: "Unexpected upstream response shape." },
      502,
    );
  }

  const firstChoice = envelope.data.choices[0];
  if (firstChoice === undefined) {
    return jsonResponse({ ok: false, error: "Upstream returned empty choices." }, 502);
  }

  return jsonResponse({
    ok: true,
    content: firstChoice.message.content,
    mode: data.byok !== undefined ? "byok_proxy" : "managed_proxy",
  });
}

export async function GET(): Promise<Response> {
  return handleGenerateGet();
}

export async function POST(request: Request): Promise<Response> {
  return handleGeneratePost(request);
}
