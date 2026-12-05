import { existsSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET as indexNowKey } from "@/app/indexnow/[key]/route";
import robots from "@/app/robots";
import { FAQ } from "@/lib/home-content";
import { llmsFull, llmsIndex } from "@/lib/llms-content";
import nextConfig from "../../next.config";
import { SITE_URL } from "./site";

const BOTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
];

describe("robots.txt", () => {
  it("edge 4: allows all 11 AI crawlers and keeps every disallow in every group", () => {
    const r = robots();
    const rules = [r.rules].flat();
    expect(rules.map((g) => g.userAgent)).toEqual(["*", ...BOTS]);
    for (const g of rules) {
      expect(g.allow).toBe("/");
      // The site had no disallows before; /indexnow/ is the rewrite target behind /<key>.txt.
      expect(g.disallow).toEqual(["/indexnow/"]);
    }
    expect(r.sitemap).toBe(`${new URL(SITE_URL).origin}/sitemap.xml`);
  });
});

const KEY = "0123456789abcdef0123456789abcdef";
const ctx = (key: string) => ({ params: Promise.resolve({ key }) });
const req = new Request("http://localhost/");

describe("the IndexNow key route", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("edge 6: answers 404 for a wrong key", async () => {
    vi.stubEnv("INDEXNOW_KEY", KEY);
    expect((await indexNowKey(req, ctx("not-the-key-at-all"))).status).toBe(404);
    const ok = await indexNowKey(req, ctx(KEY));
    expect(ok.status).toBe(200);
    expect(await ok.text()).toBe(KEY);
  });

  it("edge 6: answers 404 while INDEXNOW_KEY is unset or empty", async () => {
    vi.stubEnv("INDEXNOW_KEY", undefined);
    expect((await indexNowKey(req, ctx(KEY))).status).toBe(404);
    vi.stubEnv("INDEXNOW_KEY", "");
    expect((await indexNowKey(req, ctx(""))).status).toBe(404);
  });

  it("is reached from /<key>.txt by an afterFiles rewrite that keeps the CSP header", async () => {
    // A plain array is an afterFiles rewrite: it is checked after the app's own routes, so
    // /llms-full.txt (nine letters, which the pattern would match) is served by its own route.
    const rewrites = await nextConfig.rewrites?.();
    expect(rewrites).toEqual([{ source: "/:key([A-Za-z0-9-]{8,128}).txt", destination: "/indexnow/:key" }]);
    expect(existsSync(path.resolve(import.meta.dirname, "../app/llms-full.txt/route.ts"))).toBe(true);
    expect(await nextConfig.headers?.()).toHaveLength(1);
  });
});

describe("llms.txt and llms-full.txt", () => {
  it("follow llmstxt.org, point at the full text, and carry the FAQ", () => {
    const index = llmsIndex();
    expect(index.startsWith("# Swarm\n\n> ")).toBe(true);
    expect(index).toContain(`(${new URL("/llms-full.txt", SITE_URL).href})`);
    const full = llmsFull();
    expect(full.startsWith("# Swarm\n\n> ")).toBe(true);
    for (const { question, answer } of FAQ) {
      expect(full).toContain(`### ${question}`);
      expect(full).toContain(answer);
    }
    expect(index + full).not.toContain("—");
  });
});
