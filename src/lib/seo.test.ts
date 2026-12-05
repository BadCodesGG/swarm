import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { INDEXED_PATHS, robotsRules, serializeJsonLd, siteJsonLd, sitemapEntries } from "./seo";
import { HOME_TITLE, pageMetadata, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "./site";

/** Every page route under src/app, as a URL path ("/", "/about", "/inside/load"). */
function pageRoutes(): string[] {
  const app = path.resolve(import.meta.dirname, "../app");
  return readdirSync(app, { recursive: true, encoding: "utf8" })
    .filter((f) => path.basename(f) === "page.tsx")
    .map((f) => {
      const dir = path.dirname(f).split(path.sep).filter((s) => s !== ".");
      return `/${dir.join("/")}`;
    })
    .sort();
}

describe("sitemapEntries", () => {
  it("lists every page route under src/app", () => {
    expect([...INDEXED_PATHS].sort()).toEqual(pageRoutes());
  });

  it("gives each route one absolute URL on the site's origin", () => {
    const entries = sitemapEntries();
    expect(entries).toHaveLength(INDEXED_PATHS.length);
    const origin = new URL(SITE_URL).origin;
    for (const e of entries) {
      const url = new URL(e.url);
      expect(url.origin).toBe(origin);
    }
    expect(new Set(entries.map((e) => e.url)).size).toBe(entries.length);
    expect(entries.map((e) => new URL(e.url).pathname).sort()).toEqual([...INDEXED_PATHS].sort());
  });
});

describe("robotsRules", () => {
  it("allows every crawler everywhere but the IndexNow rewrite target, and points at the sitemap", () => {
    const r = robotsRules();
    expect([r.rules].flat()[0]).toEqual({ userAgent: "*", allow: "/", disallow: ["/indexnow/"] });
    expect(r.sitemap).toBe(`${new URL(SITE_URL).origin}/sitemap.xml`);
  });
});

describe("siteJsonLd", () => {
  it("is a schema.org graph holding the site's WebSite and its WebApplication with the required fields", () => {
    const ld = siteJsonLd();
    expect(ld["@context"]).toBe("https://schema.org");
    const nodes = ld["@graph"] as Record<string, unknown>[];
    expect(nodes.map((n) => n["@type"])).toEqual(["WebSite", "WebApplication"]);
    const app = nodes[1];
    expect(app.name).toBe(SITE_NAME);
    expect(app.url).toBe(new URL(SITE_URL).origin);
    expect(app.description).toBe(SITE_DESCRIPTION);
    expect(app.author).toEqual({ "@id": "https://badcodes.dev/#person" });
    expect(app.applicationCategory).toBe("EducationalApplication");
    expect(app.operatingSystem).toBe("Any (web browser)");
  });
});

describe("serializeJsonLd", () => {
  it("escapes < so the text can never close the script element", () => {
    const out = serializeJsonLd({ name: "</script><img src=x onerror=alert(1)>" });
    expect(out).not.toContain("<");
    expect(JSON.parse(out)).toEqual({ name: "</script><img src=x onerror=alert(1)>" });
  });

  it("round-trips the site object", () => {
    expect(JSON.parse(serializeJsonLd(siteJsonLd()))).toEqual(siteJsonLd());
  });
});

describe("the home title", () => {
  it("says what the site is: an AI agent swarm, drawn in WebGPU", () => {
    expect(HOME_TITLE).toMatch(/AI agent swarm/);
    expect(HOME_TITLE).toMatch(/WebGPU/);
  });

  it("is the card title and description too, on the home page and below it", () => {
    for (const [title, path] of [[HOME_TITLE, "/"], ["About", "/about"]] as const) {
      const m = pageMetadata({ title, description: SITE_DESCRIPTION, path });
      const og = m.openGraph as { title: string; description: string };
      const tw = m.twitter as { title: string; description: string };
      const card = path === "/" ? title : `${title} | ${SITE_NAME}`;
      expect(og.title).toBe(card);
      expect(tw.title).toBe(card);
      expect(og.description).toBe(m.description);
      expect(tw.description).toBe(m.description);
    }
  });
});
