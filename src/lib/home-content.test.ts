import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";
import { readAudioPref } from "@/engine/audio/pref";
import { STATIONS } from "@/engine/inside/layout";
import { ACTIONS } from "@/lib/box/actions";
import { PRESET_LABEL } from "@/lib/box/presets";
import { LAYER_ORDER } from "@/lib/box/types";
import { PRESETS } from "@/lib/trace/generate";
import { ABOUT, FAQ, HOW_IT_WORKS } from "./home-content";
import { siteJsonLd } from "./seo";

const SRC = path.resolve(import.meta.dirname, "..");

/** The home page as the server renders it (the root layout, with its fonts, is not part of it). */
const html = renderToStaticMarkup(createElement(Home));

/** Markup to plain text: tags dropped, the entities React writes decoded, whitespace collapsed. */
function text(markup: string): string {
  return markup
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ");
}

type Node = Record<string, unknown>;

/** Every JSON-LD node on the page, `@graph` members flattened. */
function jsonLdNodes(markup: string): Node[] {
  const nodes: Node[] = [];
  for (const [, body] of markup.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    const data = JSON.parse(body) as Node & { "@graph"?: Node[] };
    nodes.push(...(data["@graph"] ?? [data]));
  }
  return nodes;
}

const visible = text(html);

describe("the home page's server HTML", () => {
  it("edge 1: has exactly one <h1>, and it is visible (not sr-only)", () => {
    const h1s = html.match(/<h1[\s>][^>]*/g) ?? [];
    expect(h1s).toHaveLength(1);
    expect(h1s[0]).not.toContain("sr-only");
  });

  it("edge 2: its FAQPage entries equal the visible FAQ, question for question", () => {
    const faq = jsonLdNodes(html).find((n) => n["@type"] === "FAQPage") as
      | { mainEntity: { name: string; acceptedAnswer: { text: string } }[] }
      | undefined;
    expect(faq, "no FAQPage node").toBeDefined();
    expect(FAQ.length).toBeGreaterThanOrEqual(4);
    expect(FAQ.length).toBeLessThanOrEqual(6);
    expect(faq!.mainEntity.map((q) => [q.name, q.acceptedAnswer.text])).toEqual(FAQ.map((f) => [f.question, f.answer]));
    for (const { question, answer } of FAQ) {
      expect(visible, question).toContain(question);
      expect(visible, question).toContain(answer);
    }
  });

  it("shows the About and How it works copy, and carries at least 300 words", () => {
    for (const p of ABOUT) expect(visible).toContain(p);
    for (const step of HOW_IT_WORKS) {
      expect(visible).toContain(step.title);
      expect(visible).toContain(step.body);
    }
    expect(visible.split(" ").filter((w) => /[A-Za-z0-9]/.test(w)).length).toBeGreaterThanOrEqual(300);
  });

  it("keeps the two acts first: both doors come before the About section", () => {
    // The doors, not the header's links to the same routes.
    const doors = html.indexOf('aria-label="Acts"');
    const inside = html.indexOf('href="/inside"', doors);
    const box = html.indexOf('href="/box"', doors);
    const about = html.indexOf('id="about"');
    expect(doors).toBeGreaterThan(-1);
    expect(about).toBeGreaterThan(Math.max(inside, box));
    // Inside <main>, so a skip to the main content reaches the copy too.
    expect(html.indexOf("<main")).toBeLessThan(doors);
    expect(html.indexOf("</main>")).toBeGreaterThan(html.indexOf('id="faq"'));
  });

  it("links to the root site as Part of badcodes.dev", () => {
    expect(html).toMatch(/<a [^>]*href="https:\/\/badcodes\.dev"[^>]*>Part of badcodes\.dev<\/a>/);
  });

  it("writes no em dash", () => {
    expect(JSON.stringify([ABOUT, HOW_IT_WORKS, FAQ])).not.toContain("—");
  });
});

describe("the site JSON-LD", () => {
  it("keeps the WebApplication and joins it to a WebSite that is part of badcodes.dev", () => {
    const nodes = (siteJsonLd()["@graph"] ?? []) as Node[];
    const site = nodes.find((n) => n["@type"] === "WebSite");
    const app = nodes.find((n) => n["@type"] === "WebApplication");
    expect(site?.isPartOf).toEqual({ "@id": "https://badcodes.dev/#website" });
    expect(site?.author).toEqual({ "@id": "https://badcodes.dev/#person" });
    expect(app?.isPartOf).toEqual({ "@id": site?.["@id"] });
    expect(app?.applicationCategory).toBe("EducationalApplication");
  });
});

/** App source files, tests and the copied seo-kit (its IndexNow script posts to IndexNow) left out. */
function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) return name === "seo-kit" || name === "__fixtures__" ? [] : sourceFiles(p);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [p] : [];
  });
}

// Edge 3: each claim the copy makes, held against the code it names.
describe("the copy's claims", () => {
  it("never uploaded: no app code opens a network sink, and no route takes a request body", () => {
    // A <form> is a sink only with an action; the Box's layer forms call preventDefault and have none.
    const sinks = /\bfetch\(|XMLHttpRequest|sendBeacon|new WebSocket|EventSource|<form\b[^>]*\baction=/;
    const offenders = sourceFiles(SRC).filter((f) => sinks.test(readFileSync(f, "utf8")));
    expect(offenders).toEqual([]);
    const writers = sourceFiles(path.join(SRC, "app")).filter((f) => /export (async )?(function|const) (POST|PUT|PATCH|DELETE)\b/.test(readFileSync(f, "utf8")));
    expect(writers).toEqual([]);
    expect(visible).toContain("never uploaded");
  });

  it("parsed in a Web Worker: the session loader starts one", () => {
    expect(readFileSync(path.join(SRC, "lib/trace/load.ts"), "utf8")).toMatch(/new Worker\(/);
  });

  it("small, medium and large samples", () => {
    expect(Object.keys(PRESETS).sort()).toEqual(["large", "medium", "small"]);
  });

  it("the stations it names exist", () => {
    for (const s of ["shell", "files", "edit", "web", "mcp", "plan"]) expect(STATIONS).toContain(s);
  });

  it("the presets it names exist", () => {
    const labels = Object.values(PRESET_LABEL);
    for (const name of ["Default lab", "Rushed launch", "Everything off"]) expect(labels).toContain(name);
  });

  it("the abstract actions it quotes exist", () => {
    const labels = Object.values(ACTIONS).map((a) => a.label);
    expect(labels).toContain("open a connection");
    expect(labels).toContain("copy itself");
  });

  it("five layers, in the order the copy lists them", () => {
    expect(LAYER_ORDER).toEqual(["sandbox", "permissions", "network", "monitor", "audit"]);
  });

  it("Run 100 trials is a real control", () => {
    expect(readFileSync(path.join(SRC, "components/box/defences-rail.tsx"), "utf8")).toContain("Run 100 trials");
  });

  it("sound is off until turned on", () => {
    expect(readAudioPref(null)).toBe("off");
  });

  it("WebGL 2 where WebGPU is missing", () => {
    expect(readFileSync(path.join(SRC, "engine/shared/renderer.ts"), "utf8")).toMatch(/WebGL2 backend/);
  });
});
