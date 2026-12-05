import type { MetadataRoute } from "next";
import { graph, robotsWithAiCrawlers, siteNode, webApplication } from "./seo-kit";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "./site";

/**
 * Every page a visitor can land on, for the sitemap. `seo.test.ts` walks `src/app` for `page.tsx`
 * files and fails when a route is missing here, so a new page has to be listed (or the test told
 * why not).
 */
export const INDEXED_PATHS = ["/", "/about", "/box", "/inside", "/inside/load"] as const;

/** An absolute URL on the site's origin for a path. */
function siteUrl(path: string): string {
  return new URL(path, SITE_URL).href;
}

export function sitemapEntries(): MetadataRoute.Sitemap {
  return INDEXED_PATHS.map((path) => ({ url: siteUrl(path) }));
}

/**
 * Every crawler may read everything, and the AI crawlers are named only to allow them (owner
 * decision, 2026-12-05). /indexnow/ is the rewrite target behind /<key>.txt, so it stays closed.
 */
export function robotsRules(): MetadataRoute.Robots {
  return robotsWithAiCrawlers({ siteUrl: new URL(SITE_URL).origin, disallow: ["/indexnow/"] });
}

/**
 * The schema.org graph the root layout writes as JSON-LD: the site's WebSite, part of badcodes.dev
 * and authored by its Person (both ids are defined on badcodes.dev), and the WebApplication in it.
 */
export function siteJsonLd() {
  return graph(
    siteNode({ url: SITE_URL, name: SITE_NAME, description: SITE_DESCRIPTION }),
    webApplication({
      url: SITE_URL,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any (web browser)",
      image: siteUrl("/og.jpg"),
    }),
  );
}

/** JSON for a `<script type="application/ld+json">`, with `<` escaped so nothing in it can close the element. */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
