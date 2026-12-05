// The home page's crawlable copy: the visible About, How it works and FAQ sections, the FAQPage
// JSON-LD and llms-full.txt all read from here, so they can never say different things. Every claim
// is backed by the code; the comment on each names where. `home-content.test.ts` checks the ones a
// test can hold.

export type Step = { title: string; body: string };
export type FaqItem = { question: string; answer: string };

export const ABOUT: string[] = [
  // Inside: src/engine/inside/scene/ (core, agents, tethers, stations, boundary). The Box:
  // src/lib/box/presets.ts (labCount = 3), src/lib/box/layers.ts, src/lib/box/types.ts LAYER_ORDER.
  "Swarm is an interactive 3D piece about how AI coding agents really work, told in two acts. Act 1, " +
    "Inside, replays an AI coding session as a swarm: an orchestrator core that plans, subagents that " +
    "spawn out of it and fold back, tool calls flying to a station for their kind, and web calls " +
    "leaving the boundary. Act 2, The Box, is a labelled simulation of three fictional AI labs, each " +
    "wrapped in layers of containment, in which a few agents are given a hidden goal of getting out.",
  // src/engine/shared/renderer.ts (WebGL2 fallback, ?webgl=1); no app code opens a network sink and
  // no route takes a request body (home-content.test.ts); src/lib/trace/load.ts parses in a Worker.
  "It runs in your browser: three.js draws it with WebGPU, and with WebGL 2 where WebGPU is missing. " +
    "There is no account, and no server code that could receive a session file: one you load is " +
    "read on your device. The Box makes no AI calls.",
];

export const HOW_IT_WORKS: Step[] = [
  {
    title: "Pick a session",
    // src/lib/trace/generate.ts SampleSize; src/components/inside/import-screen.tsx accept=".jsonl"
    // and the folder picker; src/components/inside/sample-tag.tsx labels samples.
    body:
      "In Inside, start from a small, medium or large sample session, or load your own Claude Code " +
      "session file (.jsonl), or its folder to bring its subagents too. Samples are generated and " +
      "labelled as samples.",
  },
  {
    title: "Watch the swarm work",
    // src/components/inside/scrubber.tsx (Play, Pause, timeline); src/engine/inside/layout.ts STATIONS.
    body:
      "Play, pause and scrub the timeline. Each subagent glows on a tether to the core, and each tool " +
      "call travels to its station: the shell, files, edits, the web, MCP tools, planning and more.",
  },
  {
    title: "Open the Box",
    // src/lib/box/presets.ts PRESET_LABEL; box-hud.tsx Defend card; play-panels.tsx Play as the agent.
    body:
      "Choose a preset such as Default lab, Rushed launch or Everything off. Watch a run unfold, " +
      "defend the labs with a budget of useful work, or play as the agent with a hand of abstract cards.",
  },
  {
    title: "Compare setups",
    // src/components/box/defences-rail.tsx "Run 100 trials"; src/components/box/plot.ts safety and
    // usefulness; src/lib/box/share.ts encodes a run in its link; src/lib/box/sim.ts is seeded.
    body:
      "Run 100 trials to plot each setup as safety (how often nothing got out) against usefulness " +
      "(how much honest work got done). A run is a pure function of its seed and settings, so its " +
      "link reopens the same run.",
  },
];

export const FAQ: FaqItem[] = [
  {
    question: "Is my Claude Code session uploaded anywhere?",
    // src/lib/trace/load.ts (a Web Worker); nothing persists it; no network sink in src (tested).
    answer:
      "No. The file is parsed in a Web Worker in your browser and kept in memory for that tab only. It " +
      "is never uploaded or stored, and it is gone when you close or reload the page. The site has no " +
      "server code that could receive it.",
  },
  {
    question: "Are the sample sessions real transcripts?",
    // src/lib/trace/generate.ts (seeded), src/lib/trace/calibration.json, src/lib/trace/phrases.ts.
    answer:
      "No. The small, medium and large samples are generated from a seed. Their shape follows " +
      "statistics measured from real Claude Code sessions, but every prompt and line of text in them " +
      "is hand-written and generic, and the player labels each one as a sample.",
  },
  {
    question: "Does The Box show real attacks?",
    // src/lib/box/actions.ts: abstract labels only; src/lib/box/sim.ts createState(config, seed, ...).
    answer:
      "No. It is a labelled simulation. Its agents are dots and every action is abstract, such as " +
      "\"open a connection\" or \"copy itself\", never a real command, technique or host. It makes no " +
      "AI calls: each run follows from its seed and its settings.",
  },
  {
    question: "What are the Box's layers based on?",
    // src/lib/box/types.ts LAYER_ORDER; src/app/about/sources.ts lists the work each draws on.
    answer:
      "Each is a simplified version of a defence from published work: a sandbox, permission prompts, a " +
      "network allowlist, a trusted monitor that scores actions for suspicion, and a human audit with " +
      "a small budget. The About page lists the papers and posts.",
  },
  {
    question: "What do I need to run it?",
    // src/engine/shared/renderer.ts; src/engine/audio/pref.ts (off by default);
    // src/components/experience.tsx (reduced motion opens on a still).
    answer:
      "A recent desktop or mobile browser; it is best on a GPU. Swarm draws with WebGPU where it can " +
      "and with WebGL 2 otherwise. Sound is off until you turn it on, and if your device asks for " +
      "reduced motion, each act opens on a still frame.",
  },
];
