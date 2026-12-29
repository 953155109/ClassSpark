import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  checkRateLimit,
  detectServerPromptPii,
  handleGenerateGet,
  handleGeneratePost,
  resetRateLimitsForTest,
  validateUpstreamBaseUrl,
} from "../../api/generate";

describe("api/generate serverless proxy", () => {
  beforeEach(() => {
    resetRateLimitsForTest();
  });

  describe("handleGenerateGet", () => {
    it("returns capability flags with HTTP 200", async () => {
      const res = handleGenerateGet();
      expect(res.status).toBe(200);
      const body: unknown = await res.json();
      expect(body).toMatchObject({
        ok: true,
        corsRelayAvailable: true,
      });
    });
  });

  describe("validateUpstreamBaseUrl (SSRF guard)", () => {
    it("accepts public HTTPS endpoints and strips trailing slash", () => {
      const res = validateUpstreamBaseUrl("https://api.openai.com/v1/");
      expect(res).toEqual({ ok: true, normalized: "https://api.openai.com/v1" });
    });

    it("rejects HTTP, localhost, private IPv4/IPv6, link-local, mapped IPv6, and embedded creds", () => {
      expect(validateUpstreamBaseUrl("http://api.openai.com/v1").ok).toBe(false);
      expect(validateUpstreamBaseUrl("https://localhost:8080/v1").ok).toBe(false);
      expect(validateUpstreamBaseUrl("https://127.0.0.1/v1").ok).toBe(false);
      expect(validateUpstreamBaseUrl("https://100.64.0.1/v1").ok).toBe(false);
      expect(validateUpstreamBaseUrl("https://169.254.169.254/latest").ok).toBe(false);
      expect(validateUpstreamBaseUrl("https://10.0.0.1/v1").ok).toBe(false);
      expect(validateUpstreamBaseUrl("https://172.16.5.1/v1").ok).toBe(false);
      expect(validateUpstreamBaseUrl("https://192.168.1.10/v1").ok).toBe(false);
      expect(validateUpstreamBaseUrl("https://[::1]/v1").ok).toBe(false);
      expect(validateUpstreamBaseUrl("https://[::ffff:127.0.0.1]/v1").ok).toBe(false);
      expect(validateUpstreamBaseUrl("https://[fc00::1]/v1").ok).toBe(false);
      expect(validateUpstreamBaseUrl("https://[fd12:3456::1]/v1").ok).toBe(false);
      expect(validateUpstreamBaseUrl("https://[fe80::1]/v1").ok).toBe(false);
      expect(validateUpstreamBaseUrl("https://secret.internal/v1").ok).toBe(false);
      expect(validateUpstreamBaseUrl("https://user:pass@api.openai.com/v1").ok).toBe(false);
    });
  });

  describe("detectServerPromptPii", () => {
    it("flags hard PII and ignores ordinary lesson text", () => {
      expect(detectServerPromptPii("Photosynthesis converts sunlight into sugar.")).toEqual([]);
      expect(
        detectServerPromptPii("Email a@b.edu, call 555-123-4567, SSN 123-45-6789, DOB 01/02/2015, ID 123456"),
      ).toEqual(["email", "ssn", "phone", "dob", "digits"]);
    });
  });

  describe("checkRateLimit", () => {
    it("allows requests up to limit and blocks afterward until window resets", () => {
      expect(checkRateLimit("1.2.3.4", 1000, 2, 5000).allowed).toBe(true);
      expect(checkRateLimit("1.2.3.4", 2000, 2, 5000).allowed).toBe(true);
      expect(checkRateLimit("1.2.3.4", 3000, 2, 5000).allowed).toBe(false);
      expect(checkRateLimit("1.2.3.4", 7001, 2, 5000).allowed).toBe(true);
    });
  });

  describe("handleGeneratePost", () => {
    it("rejects invalid JSON payloads with 400", async () => {
      const req = new Request("https://classspark-jet.vercel.app/api/generate", {
        method: "POST",
        body: "{bad json",
      });
      const res = await handleGeneratePost(req, vi.fn());
      expect(res.status).toBe(400);
    });

    it("blocks student PII before invoking upstream fetch", async () => {
      const mockFetch = vi.fn();
      const req = new Request("https://classspark-jet.vercel.app/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          engineType: "jeopardy_battle",
          gradeLevel: "Grade 5",
          topicOrPassage: "Student email is student@district.edu",
          byok: {
            baseUrl: "https://api.openai.com/v1",
            apiKey: "sk-test",
            model: "gpt-4o-mini",
          },
        }),
      });
      const res = await handleGeneratePost(req, mockFetch);
      expect(res.status).toBe(400);
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it("blocks SSRF private URLs in BYOK relay", async () => {
      const mockFetch = vi.fn();
      const req = new Request("https://classspark-jet.vercel.app/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          engineType: "jeopardy_battle",
          gradeLevel: "Grade 5",
          topicOrPassage: "Ecosystems and food webs",
          byok: {
            baseUrl: "https://127.0.0.1/v1",
            apiKey: "sk-test",
            model: "gpt-4o-mini",
          },
        }),
      });
      const res = await handleGeneratePost(req, mockFetch);
      expect(res.status).toBe(400);
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it("returns 503 when managed server key is not configured", async () => {
      const proc: unknown = Reflect.get(globalThis, "process");
      const envObj: unknown =
        typeof proc === "object" && proc !== null ? Reflect.get(proc, "env") : null;
      const prevKey =
        typeof envObj === "object" && envObj !== null
          ? Reflect.get(envObj, "OPENAI_API_KEY")
          : undefined;
      if (typeof envObj === "object" && envObj !== null) {
        Reflect.deleteProperty(envObj, "OPENAI_API_KEY");
      }
      try {
        const req = new Request("https://classspark-jet.vercel.app/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            engineType: "jeopardy_battle",
            gradeLevel: "Grade 5",
            topicOrPassage: "Ecosystems and food webs",
          }),
        });
        const res = await handleGeneratePost(req, vi.fn());
        expect(res.status).toBe(503);
      } finally {
        if (typeof envObj === "object" && envObj !== null && prevKey !== undefined) {
          Reflect.set(envObj, "OPENAI_API_KEY", prevKey);
        }
      }
    });

    it("relays BYOK request cleanly to upstream HTTPS endpoint", async () => {
      const mockFetch = vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            choices: [{ message: { content: '{"title":"Ecosystems"}' } }],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      );
      const req = new Request("https://classspark-jet.vercel.app/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "8.8.8.8" },
        body: JSON.stringify({
          engineType: "jeopardy_battle",
          gradeLevel: "Grade 5",
          topicOrPassage: "Ecosystems and food webs",
          byok: {
            baseUrl: "https://api.openai.com/v1",
            apiKey: "sk-live-relay-test",
            model: "gpt-4o-mini",
          },
        }),
      });
      const res = await handleGeneratePost(req, mockFetch);
      expect(res.status).toBe(200);
      expect(mockFetch).toHaveBeenCalledTimes(1);
      const firstCall: unknown = mockFetch.mock.calls[0]?.[1];
      expect(firstCall).toMatchObject({ redirect: "error" });
      if (typeof firstCall === "object" && firstCall !== null) {
        expect(Reflect.get(firstCall, "signal")).toBeInstanceOf(AbortSignal);
      }
      const data: unknown = await res.json();
      expect(data).toEqual({
        ok: true,
        content: '{"title":"Ecosystems"}',
        mode: "byok_proxy",
      });
    });

    it("returns HTTP 504 on upstream timeout", async () => {
      const timeoutErr = new Error("Timed out");
      timeoutErr.name = "TimeoutError";
      const mockFetch = vi.fn().mockRejectedValue(timeoutErr);
      const req = new Request("https://classspark-jet.vercel.app/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          engineType: "jeopardy_battle",
          gradeLevel: "Grade 5",
          topicOrPassage: "Ecosystems and food webs",
          byok: {
            baseUrl: "https://api.openai.com/v1",
            apiKey: "sk-timeout-test",
            model: "gpt-4o-mini",
          },
        }),
      });
      const res = await handleGeneratePost(req, mockFetch);
      expect(res.status).toBe(504);
    });

    it("forwards upstream error status without leaking exceptions", async () => {
      const mockFetch = vi
        .fn()
        .mockResolvedValue(new Response("Unauthorized", { status: 401 }));
      const req = new Request("https://classspark-jet.vercel.app/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          engineType: "jeopardy_battle",
          gradeLevel: "Grade 5",
          topicOrPassage: "Ecosystems and food webs",
          byok: {
            baseUrl: "https://api.openai.com/v1",
            apiKey: "sk-bad",
            model: "gpt-4o-mini",
          },
        }),
      });
      const res = await handleGeneratePost(req, mockFetch);
      expect(res.status).toBe(401);
    });
  });
});
