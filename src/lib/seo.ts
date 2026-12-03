import type { MetadataRoute } from "next";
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

export function robotsRules(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: siteUrl("/sitemap.xml"),
  };
}

/** The schema.org object the root layout writes as JSON-LD. */
export function siteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: SITE_NAME,
    url: siteUrl("/"),
    description: SITE_DESCRIPTION,
    author: { "@type": "Organization", name: "BadCodes", url: "https://badcodes.dev" },
    applicationCategory: "EducationalApplication",
    operatingSystem: "Any (web browser)",
  };
}

/** JSON for a `<script type="application/ld+json">`, with `<` escaped so nothing in it can close the element. */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
