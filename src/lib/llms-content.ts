import { ABOUT, FAQ, HOW_IT_WORKS } from "./home-content";
import { llmsFullTxt, llmsTxt, ROOT_URL } from "./seo-kit";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "./site";

const details = ABOUT.join("\n\n");
const url = (path: string) => new URL(path, SITE_URL).href;

/** /llms.txt: what the site is and where to read more. */
export function llmsIndex(): string {
  return llmsTxt({
    name: SITE_NAME,
    summary: SITE_DESCRIPTION,
    details,
    sections: [
      {
        title: "Pages",
        links: [
          { title: "Swarm", url: url("/"), description: "the landing page, with About, How it works and FAQ" },
          { title: "Act 1, Inside", url: url("/inside"), description: "an AI coding session replayed as a 3D swarm" },
          { title: "Act 2, The Box", url: url("/box"), description: "a labelled simulation of agents inside layered containment" },
          { title: "About", url: url("/about"), description: "where the samples come from, privacy, and the published work the Box draws on" },
          { title: "Full text", url: url("/llms-full.txt"), description: "the landing page's copy as plain Markdown" },
        ],
      },
      {
        title: "About the author",
        links: [
          { title: "badcodes.dev", url: ROOT_URL, description: "the other apps by the same author" },
          { title: "Source", url: "https://github.com/BadCodesGG/swarm", description: "the code, on GitHub" },
        ],
      },
    ],
  });
}

/** /llms-full.txt: the landing page's copy itself. */
export function llmsFull(): string {
  return llmsFullTxt({
    name: SITE_NAME,
    summary: SITE_DESCRIPTION,
    details,
    sections: [
      { title: "How it works", entries: HOW_IT_WORKS.map((step) => ({ title: step.title, body: step.body })) },
      { title: "FAQ", entries: FAQ.map((item) => ({ title: item.question, body: item.answer })) },
    ],
  });
}
