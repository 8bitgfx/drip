// Settings, merged in this order (later wins):
//   built-in defaults  <  ~/.drip/config.json  <  <project>/.drip/config.json
// See docs/CUSTOMISE.md.
import path from "node:path";
import { readJson } from "./jsonstore.mjs";
import { homeDripDir, projectDripDir } from "./paths.mjs";

/** Thresholds of the craft checks (core/craftaudit.mjs); config.craft overrides them key by key. */
export const CRAFT_DEFAULTS = {
  paddingTol: 2, // px: siblings of one kind may differ by this much
  scaleBase: 4, // px: the spacing scale is multiples of this (plus --space-* tokens)
  offScalePct: 15, // % of measured spacing values allowed off the scale
  lopsidedTol: 2, // px: left vs right padding of a centred container
  rhythmPct: 25, // %: top vs bottom padding of a section
  concentricTol: 4, // px: inner radius vs outer radius minus padding
  accentMax: 12, // % of the page
  dominantMin: 50, // % of the page
  neutralChroma: 0.035, // OKLCH chroma under which a colour is a neutral
  mergeDeltaE: 6, // OKLab distance x100 under which two clusters are one colour
  hueGapDeg: 30,
  hueMinPct: 2,
  maxHues: 3,
  iconSize: [0.9, 1.3], // icon height / label cap height
  baselineTol: 1.5, // px: icon centre vs the label's x-height centre
  opticalPct: 6, // % of the icon box
  strokeTol: 0.5, // px
  measure: [45, 80], // characters per line
  bodyLeadingMin: 1.3,
  displayLeadingMax: 1.25,
  displayPx: 48, // display type is bigger than this
  target: 44, // px, at the phone width
  colorWidth: 1200, // the colour split is measured at desktop widths only
  photoLedMax: 40, // % of the page covered by img/video/canvas: the colour split is skipped
};

export const DEFAULTS = {
  // Turn whole tool groups on or off.
  modules: { refs: true, board: true, components: true, assets: true, gen: true, fitcheck: true, critic: true, logo: true, packs: true, project: true },

  // Drip advises by default: the guides and tools say what good work looks like and nothing is ever blocked.
  //   enforce:true   strict mode, opt-in: Drip's own tools hold a task to the steps below and drip_end won't close it
  //                  until the page was checked. It never touches the host's own tools: Drip installs no hooks.
  gates: {
    enforce: false,
    requireBrief: true,      // full loop: the user's answers recorded with drip_brief
    minRefsStudied: 4,       // full loop: references studied with refs_study before UI is written
    minDesigners: 3,         // ...from at least this many different designers
    minStyle: 2,             // full loop: studied references for the look you're aiming for (role "style")
    minCompetitors: 2,       // full loop: similar products' shipped sites (role "competitor")
    minPage: 2,              // full loop: the same kind of page you're making (role "page")
    freshLooks: true,        // board_directions refuses faces and palettes Drip just used in other projects
    minOnSurface: 3,         // ...and at least this many must show the thing being built (real landing pages, app screens), not print or objects
    minBoardItems: 4,        // items on the moodboard before directions can be formed
    requireDirection: true,  // a direction must be chosen before UI is written, full loop
    requireCritic: true,     // full loop: one drip:critic reality check on the final build (directions are ranked by the director)
    maxCriticRounds: 1,      // the critic is slow: one round at the final version, then hand off with what's left
    fastCritic: false,       // the critic switch. true: Drip runs it on pages, logos, art, films and boards. false: only /drip:critic
    requireFitcheck: true,   // strict: the task can't close with UI changed after the last check
  },

  // Which files count as UI. Matched against the file path.
  uiFiles: "(\\.(tsx|jsx|vue|svelte|astro|html|css|scss|sass|less)$|(^|/)README\\.md$)",
  // Paths that are never gated (tests, stories, generated files).
  ignoreFiles: "(node_modules|\\.drip|dist|build|\\.next|__tests__|\\.test\\.|\\.spec\\.|\\.stories\\.)",

  refs: { delayMs: 800, userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36" },

  board: { port: 4567 },

  // Builders: cheap subagents write the sections of a big page while the main agent directs. Off: the main agent builds
  // alone, which is faster for anything but a long page (drip_start({ swarm: true }) turns it on for one task).
  swarm: false,
  // fast: read the app, decide, build, look once. full: the old process (intake, roles, comps, plan) for big brand work.
  loop: "fast",
  // core: the fast loop's tools are listed, every other tool through drip_search / drip_execute. all: list every tool.
  tools: "core",

  // Project design memory (docs/PROJECT_MEMORY.md).
  //   freshDays      a study older than this is not carried into a new task as inherited evidence
  //   contextChars   size of the compact project context drip_start and session start print
  memory: { freshDays: 90, contextChars: 1800 },

  // Opt-in Git sharing of the design memory (boards, decisions, project skill, patterns metadata, packs).
  //   boards:true   track board metadata, boards/index.json, memory/decisions.json, the project skill, packs, patterns metadata
  //   feedback:true also track memory/feedback.jsonl (personal by default)
  //   assets:true   also track small images saved under boards/<id>/assets
  // Apply it with board_project({ share: true }) or by editing .drip/config.json; both rewrite .drip/.gitignore.
  share: { boards: false, feedback: false, assets: false },

  gen: {
    defaultProvider: "openai",
    providers: {
      openai: { model: "gpt-image-1" },
      gemini: { model: "gemini-2.5-flash-image" },
    },
  },

  craft: { ...CRAFT_DEFAULTS },

  // The UI linters (shadcn/lint, react-doctor, @google/design.md): "auto" installs what is missing by itself in the
  // background (drip install, drip_start, drip lint), "ask" asks the user once, "off" never.
  uiTools: "auto",
  taskTtlMs: 6 * 3600e3,

  fitcheck: {
    sizes: [
      { name: "phone", width: 375, height: 812 },
      { name: "desktop", width: 1440, height: 900 },
    ],
    chromePath: "",
  },
};

/** Merges `over` into `base` key by key (objects recursively; arrays and scalars replace). */
/** Is the critic part of Drip's own steps? Off by default: then it runs only when the user asks (/drip:critic). */
export const criticOn = (config) => !!config?.gates?.fastCritic;

export function merge(base, over) {
  if (Array.isArray(over) || typeof over !== "object" || over === null) return over === undefined ? base : over;
  const out = { ...base };
  for (const [k, v] of Object.entries(over)) out[k] = k in base ? merge(base[k], v) : v;
  return out;
}

export function loadConfig(cwd) {
  const global = readJson(path.join(homeDripDir, "config.json"), {});
  const project = readJson(path.join(projectDripDir(cwd), "config.json"), {});
  const config = merge(merge(DEFAULTS, global), project);
  if (process.env.DRIP_STRICT === "1") config.gates = { ...config.gates, enforce: true }; // strict mode for a CI run or one session
  return config;
}
