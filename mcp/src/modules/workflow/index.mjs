// The process tools: start a task, read guides, see what is left, skip, finish.
// These are what make Drip enforce the designer loop instead of hoping Claude reads a skill.
import { z } from "zod";
import { listGuides, normalizeTopic, readGuide, subTopics } from "../../core/guides.mjs";
import { checklist, discardTask, evidenceStale, lastCritique, listTasks, liveTask, loadState, missingBeforeUi, needsFitcheck, newTask, orphanTasks, otherTasks, reconcileWorkspace, resumeOrphan, touchTask, updateState } from "../../core/state.mjs";
import { takeSnapshot } from "../../core/evidence.mjs";
import { graphOf, indexProject } from "../../core/indexer/index.mjs";
import { subjectWords } from "../inspire/contract.mjs";
import { buildTaskMemory, hasMemory, projectContext } from "../../core/project.mjs";
import { writeProjectSkill } from "../../core/memory.mjs";
import { serveDir } from "../../core/serve.mjs";
import { warmBrowser } from "../../core/browser.mjs";
import { designDoc, relevantSkills } from "../../core/skills.mjs";
import { getKey } from "../../core/keys.mjs";
import { text } from "../../core/result.mjs";
import { isProjectPack, matchPacks } from "../../core/packs.mjs";
import fs from "node:fs";
import path from "node:path";
import { kitDir, projectDir, projectDripDir, rulesDir, sessionDir, setWorkspace, workspaceFor } from "../../core/paths.mjs";
import { setupNotes } from "../../core/setup.mjs";
import { hostHasSubagents, swarmInstructions, swarmOn } from "../swarm/index.mjs";
import { ownedKits } from "../parts/pieces.mjs";
import { finishFilm, openLiveFilm } from "../film/index.mjs";
import { startRendererSetup } from "../motion/index.mjs";
import { startArt } from "../art/start.mjs";
import { register as registerBook } from "./book.mjs";
import { adoptedGuide } from "../adopt/index.mjs";
import { uiToolsNote } from "../../core/uilint.mjs";
import { adoptedIndex, adoptedOwed } from "../../core/adopt.mjs";

const SURFACE_WORDS = {
  readme: /\b(readme|github page|repo page|repository page|github profile)\b/i,
  landing: /\b(landing|marketing|homepage|home page|hero|website|site|pricing page|waitlist|portfolio|company)\b/i,
  app: /\b(dashboard|admin|app|table|settings|crm|analytics|panel|console|inbox|editor|tool)\b/i,
  mobile: /\b(mobile|phone|ios|android|pwa|app screen|bottom sheet)\b/i,
  component: /\b(component|button|card|modal|dialog|navbar|nav|header|footer|form|input|dropdown|menu|tooltip|toast|tabs|sidebar)\b/i,
};

const TOPIC_WORDS = {
  color: /\b(colou?r|palette|dark mode|theme|gradient|contrast)\b/i,
  type: /\b(font|type|typography|heading|text size)\b/i,
  layout: /\b(layout|spacing|grid|align|responsive|breakpoint|density)\b/i,
  motion: /\b(anim|motion|transition|stagger|scroll effect)\b/i,
  interaction: /\b(hover|press|focus|drag|popover|tooltip|interaction)\b/i,
  icons: /\b(icon)\b/i,
  copy: /\b(copy|text|headline|wording|microcopy|label)\b/i,
  imagery: /\b(image|photo|illustration|picture|hero image|3d)\b/i,
  a11y: /\b(a11y|accessib|screen reader|keyboard)\b/i,
  components: /\b(component|library|shadcn)\b/i,
};

const FULL_WORDS = /\b(new|design|redesign|redo|rewrite|build|create|make|landing|page|screen|site|dashboard|from scratch|revamp|overhaul)\b/i;
const QUICK_WORDS = /\b(tweak|fix|adjust|nudge|small|slightly|change the|bump|align|rename|padding|margin)\b/i;

// "An AI animation studio for turning stills into anime scenes" names a product and what it does, not a page: the
// product's own main screen (an editor with its viewport, timeline and settings), not a landing page about it.
const PRODUCT_WORDS = /\b(studio|workspace|generator|maker|builder|playground|simulator|planner|tracker|platform|engine|assistant|copilot|software|editor|tool)s?\b[^.]{0,80}?\b(for|that|to)\s+(\w+ing\b|turn|make|create|edit|build|generate|animate|design|track|plan|write|compose|mix|record|render|draw|paint|model)/i;

export function guess(task) {
  let surface = Object.entries(SURFACE_WORDS).find(([, re]) => re.test(task))?.[0] || "other";
  if (surface === "other" && PRODUCT_WORDS.test(task)) surface = "app";
  const size = QUICK_WORDS.test(task) && !/\b(new|redesign|from scratch)\b/i.test(task) ? "quick" : FULL_WORDS.test(task) ? "full" : "quick";
  return { surface, size };
}

// A film, not a page: only clear video words ("add motion to the hero" is a page task).
const MOTION_WORDS = /\b((launch|promo|product|brand|explainer|marketing|motion|animated|intro|social|demo|teaser|announcement|hype) (video|film|ad|clip)|motion graphics|motion design|mograph|showreel|sizzle reel|trailer|logo (animation|reveal|sting)|animated (logo|intro|explainer|ad)|intro animation|title sequence|kinetic typography)\b/i;
const PAGE_WORDS = /\b(landing page|website|web site|homepage|site for|app screen|dashboard|web app|component|pricing page)\b/i;
const ART_WORDS = /\b(illustrations?|vector art|corporate art|spot art|scenes?)\b/i;
const LOGO_WORDS = /\b(logo|logotype|wordmark|lettermark|monogram|brand mark|brandmark|icon for|app icon|identity|branding)\b/i;
const REFS_ONLY = /\b(just|only)\b.{0,20}\b(refs|references|inspiration)\b|^\s*(find|show|get)\b.{0,30}\b(references|inspiration)\b/i;
const BOARD_ONLY = /\b(just|only)\b.{0,20}\bmood ?board\b|^\s*(make|build|create)\b.{0,15}\bmood ?board\b/i;

function guessMode(task) {
  if (BOARD_ONLY.test(task)) return "board";
  if (REFS_ONLY.test(task)) return "refs";
  if (MOTION_WORDS.test(task) && !PAGE_WORDS.test(task)) return "motion";
  if (LOGO_WORDS.test(task)) return "logo";
  if (ART_WORDS.test(task) && !PAGE_WORDS.test(task) && !/\b(3d|render|film|video)\b/i.test(task)) return "art";
  return null;
}

const PERSUADE = (surface, mode) => ["landing", "other"].includes(surface) && !["logo", "refs", "board", "motion"].includes(mode);

// What must be read before UI is written. Kept small on purpose: the playbook carries the numbers; deep guides are on demand.
function requiredGuides(size, surface, task, mode, packs) {
  const g = [];
  if (mode === "refs") g.push("refs");
  else if (mode === "board") g.push("refs", "moodboard");
  else if (mode === "logo") g.push("logo");
  else if (PERSUADE(surface, mode)) g.push("taste", "playbook");
  else if (size === "full") g.push("taste", "rules/hard-rules", { app: "app", mobile: "mobile", component: "components", readme: "readme" }[surface] || "layout");
  else {
    const topics = Object.entries(TOPIC_WORDS).filter(([, re]) => re.test(task)).map(([t]) => t);
    g.push("rules/hard-rules", ...(topics.length ? topics.slice(0, 2) : ["polish"]));
  }
  for (const p of packs) if (!isProjectPack(p)) g.push(`pack:${p}`); // a project's own style pack reaches the agent through project_context, not pasted in full
  return [...new Set(g)];
}

export function nextStep(task, config) {
  if (task.mode === "art") {
    const missing = missingBeforeUi(task, config);
    if (missing.length) return `NEXT: ${missing.map((m) => m.how).join("; then ")}. (Brief in a line, then the Muse and 3 references: refs_search / refs_view / refs_study, before the Book.)`;
    const used = task.toolUse || {};
    if (!used.art_sheet) return "NEXT: three thumbnail concepts (300x200, composition only, they differ in idea) on ONE art_sheet; pick the strongest yourself and say which. Then build the piece in code.";
    if (!used.art_lint) return "NEXT: build the piece in code (art/src/<name>.mjs, seeded), then art_lint every file and fix the errors.";
    const rec = (task.critic?.records || []).some((r) => r.kind === "art");
    if (!rec) return 'NEXT: art_sheet (full size, and 25% on light and dark), the variants from the same kit, then the critic once (critic_prepare({ kind: "art", targets: [<sheet>] }) -> Agent drip:critic -> critic_record), fix, then art_export and drip_end.';
    return "NEXT: art_export (SVG plus WebP/PNG at 1x and 2x), update ART.md, drip_end.";
  }
  if (task.mode === "motion") {
    const missing = missingBeforeUi(task, config);
    if (missing.length) return `NEXT: ${missing.map((m) => m.how).join("; then ")}.`;
    const mo = task.motion || {};
    if (!task.uiWrites?.length) return 'NEXT: drip_kit({ template: "motion", out: "<film folder>/index.html" }), set its FORMAT from the storyboard, build the style frames (hook, biggest transformation, end card) and motion_frames them at those times.';
    if (!mo.frames?.clean || !mo.frames?.sweep) return "NEXT: finish the timeline, then motion_frames (full sweep) and motion_frames({ around: [<beat boundaries>] }); fix what they show.";
    return 'NEXT: motion_export({ draft: true }) and motion_study it for the movement; the critic once (critic_prepare({ kind: "motion", targets: [<composition>] }) -> Agent drip:critic -> critic_record); fix; motion_export the final and motion_study the file; drip_end.';
  }
  if (task.size === "full" && config.gates.requireBrief && !task.brief) return `NEXT: ${task.intake?.max === 0 ? "no questions needed: drip_brief with your assumptions" : `ask at most ${task.intake?.max ?? 2} intake question(s) (AskUserQuestion; see INTAKE), then drip_brief with the answers.`}`;
  const missing = missingBeforeUi(task, config);
  // Everything missing at once: each refusal found one at a time costs the director a full call.
  if (missing.length) return missing.length === 1 ? `NEXT: ${missing[0].how}.` : `NEXT (all of these, batched where you can):\n${missing.map((m) => `- ${m.need}: ${m.how}`).join("\n")}`;
  if (task.mode === "refs") return "NEXT: summarise what the studied references have in common and where they differ (6-10 lines), then offer a moodboard.";
  if (task.mode === "board") return "NEXT: board_open, present the critic-ranked directions with your pick, ask the user to choose with buttons. Then drip_end.";
  if (task.size === "full" && !task.system)
    return task.mode === "logo"
      ? "NEXT: sketch 12-20 concepts and render them with logo_sheet."
      : PERSUADE(task.surface, task.mode)
        ? "NEXT: drip_kit (copies kit/base.css), fill in faces and colours from the direction in the page's tokens, drip_mark system. No DESIGN.md: that is written only when the user asks, after they approve the design."
        : "NEXT: tokens from the chosen direction (drip_kit for the type roles and floor), then drip_mark system. No DESIGN.md until the user asks for one.";
  if (PERSUADE(task.surface, task.mode) && task.size === "full" && !task.fitcheck?.heroPassedAt)
    return "NEXT: plan the sections (playbook P23), then build the nav + hero ONLY and run fitcheck_shot({ url, hero: true }). No section before the hero gate passes.";
  return "NEXT: build the sections in plan order. Then fitcheck_shot (the page gate), fix every blocker, the critic exactly once against the Book (critic_prepare kind 'build' -> Agent drip:critic -> critic_record), fix what it lists, fitcheck_done, drip_end.";
}

// Intake asks only what the request (and the project) leave open. Agents pad a "up to 4" round to 4 every time,
// so drip_start works out which slots are answered and hands over a short numbered list with a cap.
const MATERIAL_WORDS = /\b(screenshot|screenshots|photo|photos|photograph|mockup|mockups|3d|render|renders|illustration|illustrations|generate|generated|own tools|my (app|product|work|screens)|real (screens|data|work)|images?|video|the work)\b/i;
const FEEL_WORDS = /\b(cool|bold|loud|minimal|minimalist|clean|playful|fun|dark|light|premium|luxury|calm|quiet|editorial|brutal|brutalist|retro|elegant|showcase|wow|fancy|serious|corporate|plain|simple|warm|techy|futuristic|cute|weird|experimental|crazy|insane|polished|sleek|gritty|vibrant|colorful|colourful|moody)\b/i;
const AUDIENCE_WORDS = /\b(for (my|our|a|an|the)?\s*[a-z-]+s\b|for (developers|devs|designers|kids|teens|gamers|investors|customers|users|clients|teams|startups|agencies|creators|artists|musicians|players)|audience|users? (are|is))\b/i;
const DECIDE = /\b(just do it|decide for me|you (pick|choose|decide)|surprise me|no questions|don'?t ask|asap|as soon as possible|get it done|right now)\b/i;

export function intakePlan(taskText, t = {}) {
  const has = (re) => re.test(taskText);
  const brand = !!(t.memory && t.memory.mode !== "fresh");
  const open = [];
  const answered = [];
  if (has(MATERIAL_WORDS) || (brand && /\b(brand|logo|sheet|board|identity|kit)\b/i.test(taskText))) answered.push("material (the request or the project's brand says what to show)");
  else open.push("MATERIAL: what can it show? e.g. \"Real screenshots/photos I'll give you\" / \"The work itself, rebuilt in HTML\" / \"Generate pictures\" / \"Find pictures\"");
  if (has(FEEL_WORDS) || (brand && t.memory?.mode === "fidelity")) answered.push(brand && t.memory?.mode === "fidelity" ? "feel (the approved direction)" : "feel (the request's own words; default ambition bold within the Book)");
  else open.push("FEEL: 3-4 OPPOSED looks, each a vivid one-liner of the first screen: e.g. soft premium light (a fan of real cards on white), dark product glow (the UI rising out of a soft light), 3D or illustrated (a render or character in a scene), editorial (calm serif, big photography); plus \"Decide for me\"");
  if (has(AUDIENCE_WORDS) || ["logo", "polish"].includes(t.mode) || t.surface === "readme") answered.push("audience and action (clear enough from the request)");
  else open.push("ONLY IF two readings would build different things: who it's for / the one action, as 2-4 concrete readings");
  // A redesign of a weak site must not inherit its look by accident: ask once whether to keep the brand or start fresh.
  if (/(redesign|rework|refresh|revamp|redo)/i.test(taskText) || /[a-z0-9-]+\.[a-z]{2,}/i.test(taskText)) {
    if (/\b(sucks|ugly|terrible|awful|bad|hate|outdated|dated|boring|basic|cheap|from scratch|fresh|start over|completely new)\b/i.test(taskText)) answered.push("redesign scope: a completely fresh look (the user called the current one bad): drip_brief redesign \"fresh\"");
    else open.unshift('REDESIGN SCOPE: "Keep the brand (logo, colours, fonts), fix the page" / "Completely fresh look (keep only the logo and real material)" / "Evolve: same brand, bolder"; record it as drip_brief redesign');
  }
  const max = has(DECIDE) ? 0 : Math.min(open.length, 2);
  return { open, answered, max };
}

function intakeText(plan) {
  if (plan.max === 0)
    return (
      `INTAKE: ask NOTHING. ${plan.answered.length ? `Already answered: ${plan.answered.join("; ")}. ` : ""}Read the project, then drip_brief right away with your assumptions (assumptions field) and say them to the user in one line.` +
      (plan.open.some((q) => q.startsWith("MATERIAL"))
        ? " MATERIAL is unknown: don't invent pictures of the product. Make or find the pictures yourself (art_generate, gen_image, mockup_render, images_search), never empty slots, and end the hand-off with the list of real files that would replace them (\"hero: a 3/4 photo of the product on a plain ground, 2400px\"…). drip_guide imagery covers products with no photos."
        : "")
    );
  return (
    `INTAKE: read the project first (never ask what you can look up), then ask AT MOST ${plan.max} question${plan.max > 1 ? "s" : ""} in one AskUserQuestion round, options specific to this request, your recommendation first. ` +
    `Fewer is better; zero is fine when the project answers them. Never pad the round.\n` +
    plan.open.map((q, i) => `${i + 1}. ${q}`).join("\n") +
    (plan.answered.length ? `\nDon't ask about: ${plan.answered.join("; ")}.` : "") +
    "\nThen drip_brief (asked: the number you asked). Default ambition is bold within the Book (a real point of view, finished to a high craft bar); conservative only if they asked for plain."
  );
}


/** The craft digest (content/rules/craft-digest.md), read at runtime: colour, spacing, corners, optics, motion, targets. "" when absent. */
export function craftDigest() {
  try {
    return fs.readFileSync(path.join(rulesDir, "craft-digest.md"), "utf8").trim();
  } catch {
    return "";
  }
}

/** A concrete research plan: shipped sites first (measured), Dribbble only for gaps. */
function refPlan(task, surface, mode) {
  const subject =
    task
      .toLowerCase()
      .replace(/\b(design|redesign|make|build|create|me|my|our|a|an|the|for|please|new|site|website|web|page|landing|homepage|portfolio|app|screen|logo|for an?)\b/g, " ")
      .replace(/[^a-z0-9 ]+/g, " ")
      .replace(/\s+/g, " ")
      .trim() || "product";
  if (mode === "logo")
    return `REFERENCE PLAN (logo): refs_tag "logo design" and "wordmark", refs_tag "${subject.split(" ")[0]} logo", then refs_designer on the 2-3 best identity designers you find. Keyword search is weak for logos; tags and designers are strong. Pick the Muse and write the Book (drip_book) before you sketch. There are five construction routes (drip_guide logo): flat mark (logo/flat-mark), cut-paper (Bass), type-as-image (Scher), grid-built (Vignelli) and the calligram, the name drawn inside its object (logo/calligram, calligram_draft); the concepts come from at least two routes, and the Muse's style decides which lead. The user sees finalists after one critic round; the presentation can be one board per logo from drip_kit({ template: "logo-board" }) when the Book allows it.`;
  if (surface === "readme")
    return (
      `REFERENCE PLAN (README): TASTE first: refs_gallery({ query: "${subject} landing page" }) and refs_tag "landing page" (popular): the hero art, bentos and diagrams worth stealing ideas from; refs_view the 3-4 best, refs_study them. ` +
      "REALITY: refs_site on 1 GitHub README known for its design (it shows the 830px column and what GitHub strips). Judge the README's images, not GitHub's own type."
    );
  if (PERSUADE(surface, mode) || ["app", "mobile"].includes(surface)) {
    const words = subjectWords(task, 2).join(" ");
    const redesign = /(redesign|rework|refresh|revamp)/i.test(task) || /[a-z0-9-]+\.[a-z]{2,}/i.test(task);
    const subj = words || "<what the product is, 1-2 words>";
    const pageKind = surface === "app" ? "dashboard" : surface === "mobile" ? "mobile app" : "landing page";
    return (
      "REFERENCE PLAN: three roles, each its own searches (never mix a style word into a subject search). Set role on every refs_study. " +
      (redesign ? "First refs_site({ urls: [<the current site>], before: true }) (role \"before\") and name what the product is in 1-2 words. " : "") +
      `1) COMPETITORS (role "competitor"): name the 3-4 products people compare this with (direct rivals and the best-designed similar tools) and refs_site their shipped sites with screens: 4 (the lower sections are where pages differ). ` +
      `2) THE PAGE (role "page"): the same kind of page you're making: refs_search("${subj} ${pageKind}"), refs_tag "${pageKind}", refs_gallery({ query: "${subj}" }). ` +
      "3) STYLE (role \"style\"): the look you're aiming for, from the brief's feel: refs_search / refs_tag / refs_gallery with style words only (\"playful 3d\", \"brutalist\", \"editorial dark\"). " +
      "Never docs, wikis or GitHub pages. Each direction later names which style and page references it builds on."
    );
  }
  const kind = surface === "app" ? "dashboard" : surface === "mobile" ? "mobile app" : surface === "component" ? "ui component" : "website";
  return (
    `REFERENCE PLAN: refs_site on 1-2 shipped products with a strong ${kind} (real screens, measured), then refs_tag "${kind}" and refs_search "${subject} ${kind}" category "product-design"; ` +
    "refs_view the 2-3 best in one call and refs_study them in one call. Refer to shots by their tagged number (L3-7)."
  );
}

/** The first half of the playbook: everything before "## System", plus "## Never" and "## Talk". */
export function playbookFloor(pb) {
  if (!pb) return pb;
  const cut = (from, to) => {
    const a = pb.indexOf(from);
    if (a < 0) return "";
    const b = to ? pb.indexOf(to, a + from.length) : -1;
    return pb.slice(a, b < 0 ? undefined : b);
  };
  const head = pb.slice(0, pb.indexOf("## System") > 0 ? pb.indexOf("## System") : undefined);
  return `${head.trimEnd()}\n\n${cut("## Never", "## Finish").trimEnd()}\n\n${cut("## Talk").trimEnd()}\n\n(The build half: system, plan, build, finish, comes with board_choose; drip_guide playbook has the whole text.)\n`;
}

const TALK = `TALK: decisions first, 3-6 short lines per message; show (board link, screenshots) instead of describing; one question at a time with buttons; never paste tool output.`;

// Drip Motion: a film made in code. Its own short loop: look at real motion, storyboard, style frames, build, look at the
// frames, critic once, render, check the file.
const UI_FILM = /\b(app|apps|saas|software|platform|dashboard|tool|product|ui|interface|screen|website|plugin|extension|api|startup|agent|editor|workspace)\b/i;

function startMotion({ task, pk, memory, ctx }) {
  const t = newTask({ title: task, size: "full", surface: "other", guides: ["video"], mode: "motion", packs: pk });
  t.loop = "motion";
  t.brief = { what: task, audience: "", job: "", feel: [], ambition: "bold", assumed: true, at: new Date().toISOString() };
  t.noAsk = /\b(don'?t ask|no questions|just do it|decide for me|without asking|surprise me)\b/i.test(task);
  t.motion ={ studied: [], renders: [] };
  if (memory !== "fresh") t.memory = buildTaskMemory({ taskText: task, mode: memory });
  const memCtx = t.memory ? projectContext({ task: t }) : null;
  const guide = readGuide("video");
  // A film about a product shows its UI: Drip's UI bar applies on screen (video/ui), loaded with the film guide.
  const uiGuide = UI_FILM.test(task) ? readGuide("video/ui") : null;
  if (uiGuide) t.guidesRead.push("video/ui");
  if (guide) t.guidesRead.push("video");
  updateState((st) => {
    if (st.task) st.history.push({ ...st.task, endedAt: new Date().toISOString(), endedBy: "new task" });
    st.task = t;
  });
  try {
    takeSnapshot(t);
  } catch {
    /* a read-only project must not stop the task */
  }
  warmBrowser(ctx.config());
  // The renderers install and test themselves in the background on the first film (never asked of the user).
  startRendererSetup(ctx.config());
  let identity = "";
  try {
    const f = path.join(projectDripDir(), "motion", "IDENTITY.md");
    if (fs.existsSync(f)) identity = fs.readFileSync(f, "utf8").slice(0, 3500);
  } catch {
    /* no identity yet */
  }
  const packs = pk.filter((p) => !isProjectPack(p));
  const others = otherTasks();
  return text(
    `Drip Motion task started (task id ${t.id}): a film made in code (HTML + GSAP/CSS/canvas/three.js), rendered locally frame by frame.\n` +
      `WORKING FOLDER: ${projectDir()} (the film, its renders and Drip's state go here).${workspaceFor(sessionDir()) ? "" : " If the film isn't part of this repo (a launch film made from some other project's session), call drip_start again now with project: \"<a folder of its own>\" so nothing lands in this repo."}\n` +
      (others.length ? `Other sessions are working on Drip tasks in this folder (${others.map((o) => `"${o.title}"`).join(", ")}): never touch them.\n` : "") +
      (identity ? `THIS PROJECT'S MOTION IDENTITY (.drip/motion/IDENTITY.md, approved on earlier films; keep it unless the user asks for a change):\n${identity}\n` : "") +
      (memCtx ? `PROJECT BRAND (${t.memory.mode}): ${memCtx.text}\n` : "") +
      (packs.length ? `Niche packs on: ${packs.join(", ")} (drip_guide pack:<id>).\n` : "") +
      (t.noAsk
        ? "The user said not to ask: decide the format and length from the request (default 1920x1080, 30 fps, 15-30s for a launch film, 4-8s for a logo animation) and state it in one line; pick the films to study yourself (motion_refs({ recommend: true })).\n"
        : 'ASK ONCE, only if the request leaves something open that you can\'t look up (one AskUserQuestion round, your pick first): what the film is for and where it plays (launch post 16:9 / social 9:16 / site hero loop ...), length, what real material exists (product screens, logo, brand colours), sound (music and effects / effects only / silent). Read the project first: never ask what you can look up. Never ask the user to pick reference films: you pick them.\n') +
      "\nFIRST CALLS (one message):\n" +
      '1. Reference films, picked by you: motion_refs({ recommend: true }) returns 6 films matched to the Book\'s motion verbs and the kind of film, each with why and the move to study; choose the 1-3 that fit best and motion_study them (say which in one line). Films the user sent come first: motion_study each (given: true; role moves / look / story).\n' +
      '2. More moves and looks: motion_refs({ queries: [<the moves you need, e.g. "shape morph transition">, <the look, e.g. "minimal product launch type">] }). For a launch, product, AI or SaaS film it lists real brands\' LAUNCH FILMS first; WebSearch the 1-2 closest real launches it may lack ("<brand> launch video"); their YouTube, X or Vimeo post URLs play in motion_study.\n' +
      "3. The Muse and the Book: drip_book({ muse, idea, signature, refuse, motionVerbs, references: [the films you studied] }). The Book picks the film's style: the launch film (drip_guide video/launch-film) is one style among the Muse's, an option a reference has to earn, never the default.\n" +
      "4. The concept, then motion_storyboard. Composition files are held until the storyboard is recorded.\n" +
      "MUSIC: search, analyse 3-4, then motion_music listen so the user picks by ear; time the film on that track's beat grid.\n" +
      'Then: drip_kit({ template: "motion" }) into the film\'s folder (the launch engine, a working film to re-skin), style frames first (motion_frames at those times), the whole timeline, motion_frames sweep and around the transitions, motion_export({ draft: true }) and motion_study it, the critic once (critic_prepare kind "motion"), fix, the final render, motion_study the file, drip_end.\n' +
      "Builders: a film has ONE clock and one choreography, and you own the master timeline. A drip:builder may build a self-contained piece (a procedural background, a UI mock, a 3D object) to your spec via build_prepare; it never times the film.\n" +
      "PIECES BEFORE HAND-BUILDING: for each beat's visual, check SnapCN (motion_piece search: ~145 ready video pieces: text reveals, captions, logo assembles, device frames, terminals, cursors, counters) and the visuals library (drip_kit motion-visuals: light, depth, particles, globes) before building one by hand; motion_storyboard lists SnapCN pieces that may fit each beat.\n" +
      "UI AND LOGOS IN THE FILM: this is not a page or logo task, but their tools are yours: real product screens (the user's own first; else components_find, pieces_preview, mockup_render; never a fake dashboard), a logo or end card (logo_sheet, logo_test, or the brand's own mark), fonts_search, palette_generate, icons_search. The page and logo gates don't apply here; the film's do (storyboard, frames, trace, critic).\n" +
      "REVIEWING MOTION: one still says nothing about movement. motion_frames shows the frames; motion_trace measures the moves (onion skins of each move's path and spacing, speed curves against the beats, flags for pops, dead stops, linear moves, everything starting at once). Use both on every beat you change.\n\n" +
      `${TALK}\n\n` +
      (guide ? `=================== GUIDE: video ===================\n${guide}` : "") +
      (uiGuide ? `\n\n=================== GUIDE: video/ui ===================\n${uiGuide}` : ""),
  );
}

export function register(server, ctx) {
  registerBook(server, ctx);
  server.registerTool(
    "drip_start",
    {
      title: "Start a design task",
      description:
        "Start a Drip design task (the user ran /drip:ui or /drip:logo or asked for Drip / a proper design process): a new page, screen, component, redesign, or a polish pass. " +
        "It decides the loop (fast or full for new/redesigned UI, quick for tweaks) and returns the task, the first calls, the guides the loop needs and a short craft digest, so no extra reads. " +
        "Every design, logo, film and art task picks a Muse and writes a Book (drip_book) before any UI. " +
        "While the task is open, the plugin blocks writing UI files until its requirements are met; close it with drip_end.",
      inputSchema: {
        task: z.string().describe("What you are designing, in the user's words plus context. e.g. 'portfolio site for Claude', 'logo for a bakery called Crumb', 'polish the pricing cards'"),
        mode: z.enum(["design", "logo", "motion", "art", "refs", "board", "polish"]).optional().describe("design = new UI/redesign; art = vector illustration or a drawn icon set built in code; logo = logo/wordmark/icon/identity; motion = a motion-design film (launch film, brand film, explainer, ad, logo animation, loop) made in code and rendered to video; refs = references only; board = moodboard only; polish = tweak existing UI. Omit to let Drip decide."),
        size: z.enum(["full", "quick"]).optional().describe("Overrides the loop size. Omit normally."),
        surface: z.enum(["landing", "app", "mobile", "component", "brand", "other"]).optional(),
        packs: z.array(z.string()).optional().describe("Niche pack ids to use (pack_list). Omit: packs matching the task are picked automatically."),
        memory: z.enum(["fidelity", "redesign", "fresh"]).optional().describe("How to treat the project's approved design (when it has one). fidelity (default): extend the existing system, new content only. redesign: explore a new direction as a proposal; the approved one stays until the user approves. fresh: ignore it (a new brand inside this repo)."),
        loop: z.enum(["fast", "full"]).optional().describe("fast (default for design): look, deal, build, check once (the critic on request): a page in ~10 minutes. full: the old process (intake, references by role, three comps, critic, design system, plan) for big brand projects or when the user asks for it."),
        project: z.string().optional().describe("A folder for this task's work and Drip state (.drip, renders, the film) when it does not belong to the repo the session is open in, e.g. a launch film made in C:/Dev/drip-lab/<name>. Hooks and tools follow it until drip_end. Created if missing."),
        swarm: z.boolean().optional().describe("Swarm Mode: you direct and study the references yourself; one or two builders (sonnet) write the sections, so your context stays on decisions. On by default; pass false for a small job, or set \"swarm\": false in .drip/config.json."),
      },
    },
    async ({ task, mode, size, surface, packs, memory, swarm, loop, project }) => {
      // Work that doesn't belong to this repo goes to its own folder, with its state (never .drip in the session's repo).
      if (project) {
        const dir = path.resolve(sessionDir(), project);
        fs.mkdirSync(dir, { recursive: true });
        setWorkspace(sessionDir(), dir);
      }
      const g = guess(task);
      const m = mode || guessMode(task) || (g.size === "quick" ? "polish" : "design");
      const s = size || (m === "polish" ? "quick" : "full");
      const sf = surface || (m === "logo" ? "brand" : m === "motion" ? "other" : g.surface);
      const pk = packs || matchPacks(task).map((p) => p.id);
      if (m === "motion") return startMotion({ task, pk, memory, ctx });
      if (m === "art") return startArt({ task, pk, memory, ctx });
      const fast = m === "design" && s === "full" && (loop || process.env.DRIP_LOOP || ctx.config().loop || "fast") === "fast" && !/\b(full (process|loop)|moodboard|three directions|3 directions|brand (book|system|identity))\b/i.test(task);
      const guides = fast ? ["taste", "fast", ...pk.filter((p) => !isProjectPack(p)).map((p) => `pack:${p}`)] : requiredGuides(s, sf, task, m, pk);
      const t = newTask({ title: task, size: s, surface: sf, guides, mode: m, packs: pk });
      if (fast) {
        t.loop = "fast";
        // Passes: the hero first, shown to the user, then the sections. In one go only when the request says so.
        // The whole page in one go is the default; the user can ask to see the hero first.
        t.whole = !/\b(hero (first|only)|just the hero|only the hero|show me the hero|step by step|one (pass|section) at a time)\b/i.test(task);
        t.brief = { what: task, audience: "", job: "", feel: [], ambition: "bold", assumed: true, at: new Date().toISOString() };
        // One round of questions, unless the user said not to ask.
        t.noAsk = /\b(don'?t ask|no questions|just do it|decide for me|without asking|surprise me)\b/i.test(task);
      }
      if (typeof swarm === "boolean") t.swarm = swarm;
      if (/\b(asap|as soon as possible|get it done|right now|in a hurry)\b/i.test(task)) t.asap = true;
      // Design tasks load the project's design memory (compact) and remember which revision they started from. Reusing it
      // never passes this task's own gates: research gaps, the critic and the fit check still run.
      const designTask = ["design", "logo", "board", "polish"].includes(m);
      if (designTask && memory !== "fresh") t.memory = buildTaskMemory({ taskText: task, mode: memory });
      const memCtx = t.memory ? projectContext({ task: t }) : null;
      // Required guides come inline. The playbook comes in two halves: what the first steps need now (the bar, material,
      // references, direction, comps, the never-list, how to talk); the build half (system, plan, build, finish) arrives once,
      // with board_choose, when it is used. Less to carry while thinking about the design.
      const bodies = guides.map((x) => [x, x === "playbook" ? playbookFloor(readGuide(x)) : readGuide(x)]).filter(([, b]) => b);
      for (const [x] of bodies) t.guidesRead.push(x);
      const others = otherTasks();
      if (["design", "logo", "board", "polish"].includes(m)) warmBrowser(ctx.config()); // ready before the first shot
      const skills = relevantSkills(t);
      const redesignUrl = /redesign|rework|refresh|revamp/i.test(task) ? (task.match(/\b(?:https?:\/\/)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:io|com|dev|app|co|net|org|ai|so|xyz|design|studio)\b[^\s,)]*/i) || [])[0] : null;
      if (["app", "mobile", "component", "landing"].includes(sf) && m !== "logo") {
        try {
          const comps = graphOf(indexProject({}).index).components.length;
          if (comps) t.components = { count: comps };
        } catch {
          /* no index: nothing to reuse */
        }
      }
      t.intake = intakePlan(task, { ...t, memory: t.memory });
      updateState((st) => {
        if (st.task) st.history.push({ ...st.task, endedAt: new Date().toISOString(), endedBy: "new task" });
        st.task = t;
      });
      if (["design", "logo", "polish"].includes(m)) {
        try {
          takeSnapshot(t); // the UI files as they are now: edits no hook sees show up at the end (drip_end, the Stop hook)
        } catch {
          /* a read-only project must not stop the task */
        }
      }
      const config = ctx.config();
      // The live film opens in the user's browser once per task, so they can watch the work from the first reference on.
      const live = ["design", "board"].includes(m) ? await openLiveFilm(t).catch(() => ({ url: "" })) : { url: "" };
      const filmLine = live.url ? `Film (live${live.opened ? ", opened in the user's browser" : ""}): ${live.url}${live.opened ? "" : " (give the user the link)"}\n` : "";
      // Every UI task carries the short craft rules; drip_guide craft / apple go deeper.
      const digest = (m === "design" || ["app", "landing", "component"].includes(sf)) && m !== "logo" && sf !== "readme" ? craftDigest() : "";
      const digestBlock = digest ? `${digest}

` : "";
      if (t.loop === "fast") {
        const kind = /\b(game|gaming)\b/i.test(task) ? "gaming" : /\b(hardware|device|gadget|controller|headphone|keyboard|drone|robot)\b/i.test(task) ? "tech" : /\b(cafe|café|bakery|restaurant|bar|hotel|shop|store|gym|salon|florist|guesthouse)\b/i.test(task) ? "place" : /\b(clinic|agency|studio|law|consult|dentist|architect)\b/i.test(task) ? "service" : /\b(saas|app|ai|platform|tool|api|dashboard|software|startup|fintech)\b/i.test(task) ? "software" : "product";
        return text(
          `Drip task started (task id ${t.id}): FAST LOOP, surface ${sf}, kind ${kind}. Ambition: bold within the Book (stick to the Muse and the references, hard; then one decision they didn't make: the Signature).\n` +
            filmLine +
            (!memCtx && !redesignUrl ? `THE BOOK, NOT A DEFAULT LOOK: pick the Muse and the references first, then write the Book (drip_book: muse, idea, signature, refuse). A Muse can be a person or studio (muses.json) or a brand system (muse_system lists 83: Stripe, Linear, Ferrari, Nintendo 2001...; follow its principles, never its tokens). Drip's own defaults (blob/aurora, bentos, the launch film, the flat brand board) are options a reference has to earn, never the starting point. The deal's layout, palette and type are options: pick by the Book, reject any that match its refuse list.\n` : "") +
            (others.length ? `Other sessions are working on Drip tasks in this folder (${others.map((o) => `"${o.title}"`).join(", ")}): never touch them.\n` : "") +
            (memCtx ? `PROJECT MEMORY (${t.memory.mode}): ${memCtx.text}\n` : "") +
            (skills.length ? `The workspace has its own rules: ${skills.map((k) => `${k.name} (${k.file})`).join("; ")}. Load them.\n` : "") +
            (!surface && sf === "app" && !SURFACE_WORDS.app.test(task)
              ? `SURFACE: the request names a product, not a page, so you design the product itself: its main screen working (e.g. an editor with its canvas or viewport, timeline and settings, real content in it), not a landing page about it. If the user may have meant a marketing page, make that one of the questions ("The product's main screen" first / "Its landing page"); on "landing page", drip_start again with surface: "landing".\n`
              : "") +
            (redesignUrl ? `Redesign: refs_site({ urls: ["${redesignUrl}"], before: true }) shoots the current site first. Keep its brand (colours, ground, logo, fonts, real copy and numbers); a different ground or colour story is a proposal shown beside the faithful version.\n` : "") +
            (t.noAsk
              ? `The user said not to ask: state your assumptions in one line and decide.\n`
              : `YOU DECIDE the references, the Muse, the direction and the deal, and say what you picked in one line; never ask the user to choose them. Ask (one AskUserQuestion round, at most 2) only for facts you can't look up that change the build: real material they have, what must stay on a redesign. Nothing like that open: ask nothing. What to ask is in fast.md ("The questions").\n`) +
            (pk.filter((p) => !isProjectPack(p)).length ? `Niche packs on: ${pk.filter((p) => !isProjectPack(p)).join(", ")} (from /drip:adapt; their guide and what they learned on earlier tasks are below). Record the user's reactions with feedback_record: the pack learns them for next time.\n` : "") +
            (swarmOn(config, t) && hostHasSubagents() ? "" : "This host has no Drip subagents: you build the sections yourself, in the same order.\n") +
            (() => {
              const n = uiToolsNote(config);
              return n ? `${n}\n` : "";
            })() +
            (Object.keys(adoptedIndex()).length ? `Skills the user gave you are installed here (${Object.keys(adoptedIndex()).join(", ")}): read the ones this task needs with drip_guide adopted/<name> and apply them.\n` : "") +
            (ownedKits() === null ? `ONCE (alongside the first calls): ask which paid UI kits the user owns (AskUserQuestion, multiSelect: Aceternity Pro, Magic UI Pro, bencho Pro, Breeze UI, Tailark, efferd Pro, Skiper UI, shadcnblocks; or none), then drip_kits({ owned }).\n` : "") +
            `\nFIRST CALLS (one message):\n` +
            `1. refs_site({ urls: [3-4 shipped sites people compare this with, or the best in the category] })${redesignUrl ? " (the client's site goes in its own call with before: true)" : ""} and refs_gallery({ ${sf === "app" ? 'query: "<the product kind> app screen"' : 'need: "hero"'} }); when they are back, ONE refs_study of the 3 best (with motion: what hover, scroll and load do).\n` +
            `2. The Muse and the Book: drip_book({ muse, idea, signature, refuse: [3+, one of Drip's defaults], references: [the studied ids] }). The Book gate holds the deal and all UI until it passes; answer its swap-test question in your reply.\n` +
            `3. layout_deal({ kind: "${kind}", trade: "<what is sold>", has: [<ui|photo|object>], out: "<new page folder>"${sf === "app" ? ', surface: "app"' : ""} }).\n` +
            `4. Right after: ONE drip_execute that runs components_find for every section's need (the recipe is in "Code Mode" below), then ONE pieces_preview of the best.\n` +
            `Then the loop below from step 5 (build, check, the critic once, drip_end).${t.whole ? " Build the whole page in this turn: the hero, its check, then every section; show the user the finished page." : " The user asked to see the hero first: stop after it and show it."}\n\n` +
            digestBlock +
            bodies.map(([x, b]) => `=================== GUIDE: ${x} ===================\n${b}`).join("\n\n"),
        );
      }
      return text(
        `Drip task started (task id ${t.id}): mode ${m}, ${s} loop, surface ${sf}${pk.length ? `, niche packs: ${pk.join(", ")}` : ""}.\n` +
          filmLine +
          (others.length ? `Other sessions are working on Drip tasks in this folder (${others.map((o) => `"${o.title}"`).join(", ")}). They are separate: never drip_end, edit or judge them.\n` : "") +
          (memCtx
            ? `PROJECT MEMORY (${t.memory.mode} mode: ${t.memory.mode === "redesign" ? "propose a new direction; the approved one stays until the user approves the change" : t.memory.mode === "fresh" ? "no inherited direction" : "extend the approved system, new content only"}):\n${memCtx.text}\nInherited: ${t.memory.inherited.join(", ") || "nothing yet"}. Still needed from this task: ${t.memory.needed.join("; ")}.\n`
            : designTask && memory !== "fresh" && !hasMemory()
              ? "No project design memory yet: board_project({ action: \"bootstrap\" }) can build the master board from this repo; the first approved direction becomes the project's identity.\n"
              : "") +
          (skills.length ? `The workspace has its own rules for this: ${skills.map((k) => `${k.name} (${k.file})`).join("; ")}. Load them now (Skill tool, or Read the file); the critic judges against them too.\n` : "") +
          (redesignUrl ? `Redesign of a live site: first refs_site({ urls: ["${redesignUrl}"], before: true }) to shoot the before and pull its logo, fonts and colours.\n` : "") +
          (s === "full" && ["landing", "other"].includes(sf) && !getKey("unsplash") && !getKey("pexels") ? "Pictures: images_search searches every source at once (a vetted photo library, the web, Openverse, Wikimedia; free Unsplash/Pexels/Pixabay keys via keys_open add the best photos). Never pick a type-only subject to avoid pictures: parts_list has shader effects and 3D objects, art_generate and scene_render make art.\n" : "") +
          (m === "polish" ? "Quick loop: a change to existing UI. If it's really new UI or a redesign, call drip_start again with mode \"design\".\n" : "") +
          `Guides included below (read them now; deeper ones on demand with drip_guide <topic>): ${bodies.map(([x]) => x).join(", ")}.\n\n` +
          (s === "full" && config.gates.requireBrief ? `${intakeText(t.intake)}\n\n` : "") +
          (s === "full" ? `${refPlan(task, sf, m)}\n\n` : "") +
          (swarmOn(config, t) ? `${swarmInstructions(t)}\n\n` : "") +
          (() => {
            try {
              const n = [setupNotes(config), uiToolsNote(config)].filter(Boolean).join("\n");
              return n ? `${n}\n\n` : "";
            } catch {
              return "";
            }
          })() +
          `${TALK}\n\n${nextStep(t, config)}\n\n` +
          digestBlock +
          bodies.map(([x, b]) => `=================== GUIDE: ${x} ===================\n${b}`).join("\n\n"),
      );
    },
  );

  server.registerTool(
    "drip_kit",
    {
      title: "Copy the base kit into the project",
      description:
        "Writes Drip's kit/base.css into the project: the seven type roles (Display from the Book, a clamp() you set, down to Small 14px), the 12-column grid and container, the spacing scale, .button with every state, " +
        "focus, reduced motion and overflow-x: clip. Fill in --font-display, --font-text, the colour roles and the Display size from BOOK.md (the placeholders say SET FROM BOOK.md); never add an eighth size. Refuses until the Book exists (drip_book). Example: drip_kit({ out: \"src/styles/base.css\" }). " +
        "Other templates: template \"design-md\" (DESIGN.md skeleton the critic and fitcheck_lint check against), \"comp\" (a first-viewport comp to copy into .drip/comps/ for board_tile custom comps), \"brand-board\" (the HTML board_brand fills), \"logo-board\" (a one-image logo presentation, 1600x1200: one option, drip_guide logo/flat-mark), \"readme-art\" (a neutral script that renders a README hero banner and light/dark bento grid to PNG; see drip_guide readme/art).",
      inputSchema: {
        template: z.enum(["base-css", "design-md", "comp", "brand-board", "logo-board", "readme-art", "system", "motion", "motion-visuals"]).optional().describe("Default base-css. motion: a seekable film composition (Drip Motion), with the seekable visuals library next to it. motion-visuals: a layered demo film using every visual (light field, glow, grain, 3D planes, light sweep, particles to shape, dot globe, orbiting cards, liquid blob, line draw, numbers, depth stack, type reveal) to copy from"),
        out: z.string().optional().describe("Path in the project (default styles/drip-base.css or src/styles/drip-base.css; DESIGN.md; .drip/comps/comp.html; .drip/brand/brand-board.html; brand/board/logo-board.html; assets/readme/src/readme-art.mjs)"),
        overwrite: z.boolean().optional(),
      },
    },
    async ({ template = "base-css", out, overwrite }) => {
      const root = projectDir();
      // The kit's colours, faces and Display size come from the Book: no Book, no kit.
      const cur = loadState().task;
      if (cur && !cur.skipped && !cur.book && ctx.config().gates.enforce && ["design", "logo", "motion", "art"].includes(cur.mode || "design") && cur.surface !== "readme")
        return text("No Book yet: the kit's colours, faces and Display size are set from BOOK.md. drip_book({ muse, idea, signature, refuse, references }) first (the Muse, the one idea, the Signature, what it refuses).", true);
      if (template === "base-css" && loadState().task?.surface === "readme")
        return text("GitHub strips CSS from READMEs, so base.css does nothing there. For README art use drip_kit({ template: \"readme-art\" }), render it with render_html (scale 2), and check it with readme_check.", true);
      const SRC = { "base-css": "base.css", "design-md": "DESIGN.template.md", comp: "comp.html", "brand-board": "brand-board.html", "logo-board": "logo-board.html", "readme-art": "readme-art.mjs", system: "system.html", motion: "motion.html", "motion-visuals": "motion-visuals-demo.html" };
      const DEF = { "base-css": fs.existsSync(path.join(root, "src")) ? "src/styles/drip-base.css" : "styles/drip-base.css", "design-md": "DESIGN.md", comp: ".drip/comps/comp.html", "brand-board": ".drip/brand/brand-board.html", "logo-board": "brand/board/logo-board.html", "readme-art": "assets/readme/src/readme-art.mjs", system: fs.existsSync(path.join(root, "src")) ? "src/styles/system.html" : "styles/system.html", motion: "film/index.html", "motion-visuals": "film/visuals-demo.html" };
      const rel = out || DEF[template];
      const dest = path.resolve(root, rel);
      if (fs.existsSync(dest) && !overwrite) return text(`${rel} already exists. Pass overwrite: true to replace it, or edit it.`, true);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(path.join(kitDir, SRC[template]), dest);
      // A film's composition always has the visuals library beside it (seekable light, depth, particles...).
      if (["motion", "motion-visuals"].includes(template)) {
        const lib = path.join(path.dirname(dest), "motion-visuals.js");
        if (!fs.existsSync(lib)) fs.copyFileSync(path.join(kitDir, "motion-visuals.js"), lib);
      }
      if (template === "design-md") updateState((st) => st.task && (st.task.designDoc = rel));
      if (template === "design-md") return text(`Wrote ${rel}: fill every section (THESIS ... REFUSES, the colour roles, the type). The critic judges the build against it; fitcheck_lint checks it matches the CSS. Then drip_mark system.`);
      if (template === "comp") return text(`Wrote ${rel}: one direction's first viewport at 1440x1000. Copy per direction (.drip/comps/<name>.html), set faces, colours, the real headline and picture, then board_tile({ custom: [{ direction, file }] }).`);
      if (template === "readme-art") return text(`Wrote ${rel}: a TEMPLATE (greys, [bracketed] copy, dashed art slots). Set the CHANGE ME tokens to the brand, replace every [bracket] and slot with real words and objects, then run node ${rel}. It writes hero.png and bento-light/dark.png next to its folder. Guide: drip_guide readme/art.`);
      if (template === "system") return text(`Wrote ${rel}: the living design system. It reads every colour, type role and spacing step from the project's drip-base.css (set the link at the top if it lives elsewhere), so it never drifts. Add a specimen for every component the pages use, in its states, and build them here first. Shoot it with fitcheck_shot to check it.`);
      if (template === "motion")
        return text(
          `Wrote ${rel}: the launch film engine, already a working 20 s film (one style among the Muse's: drip_guide video/launch-film). Re-skin it to the Book, don't start over: set BPM from the analysed track (every start is B(n)), replace every CHANGE ME with the brand's type, colours, copy, motif and the product's real screens as cards. Keep its rules: words rise one per beat in one colour, cards fly outside the text band, a click always changes the UI's state, the lockup holds still. Never use timers or real time. ` +
            "Open it in a browser to scrub (space plays, arrow keys step a frame, ?t=3.2 opens at a time). motion_frames sees exactly what the render will.\n" +
            "motion-visuals.js sits beside it: seekable light fields, glows, grain, 3D planes, light sweeps, particles that form shapes, dot globes, orbiting cards, numbers and more (drip_guide video/visuals). Load it with a <script src> and give every beat its visual; DripVisuals.drive(tl, [...]) keeps them on the clock.",
        );
      if (template === "motion-visuals")
        return text(`Wrote ${rel}: a layered demo film using the visuals library (motion-visuals.js beside it). Open it to see what each visual looks like, motion_frames it, and copy the pieces you need into the film.`);
      if (template === "logo-board")
        return text(
          `Wrote ${rel}: a logo board (one option: drip_guide logo/flat-mark), one postable image at 1600x1200. Re-skin it, don't start over: set the palette and faces in :root, paste the mark once into the <symbol> (solid fills: var(--body) for the body, var(--acc) for the idea's part), swap the name for the outlined wordmark, draw the construction in the mark's coordinates, and point the phone and card tiles at flat renders (mockup_render, blender_render, transparent backgrounds). ` +
            "Keep its rules: flat palette colours only (no gradients, glow, foil or texture), nothing but a solid colour behind the mark or a sentence, nothing under 19px. Render it with render_html at scale 2, look at it at 600px wide, one board per logo.",
        );
      if (template === "brand-board") return text(`Wrote ${rel}: the brand board template. board_brand fills it for you; edit this copy only for a custom layout.`);
      return text(
        `Wrote ${rel}. Now: set --font-display / --font-text (load them), the colour roles (--ground --ink --accent --band) from the direction, --w-display. ` +
          "Use the classes (.display/h1, .statement, h2, h3, .lead, p, .small, .container, .grid, .button, .band, data-visual, .enter) instead of new sizes. Then drip_mark system (DESIGN.md only when the user asks for it).",
      );
    },
  );

  server.registerTool(
    "drip_brief",
    {
      title: "Record the brief",
      description:
        "Record the user's answers to the intake questions (or your stated assumptions when they said 'decide for me'). Required before research on full loops. " +
        "Example: drip_brief({ what: 'portfolio site for Claude', audience: 'developers and curious people meeting Claude', job: 'show what Claude makes and how it works', feel: ['calm', 'crafted', 'warm light'], loves: ['the real work shown big', 'smooth hover and entrance motion'], hates: ['empty template sections'], ambition: 'bold' })",
      inputSchema: {
        what: z.string(),
        audience: z.string(),
        job: z.string().describe("What the visitor should do or feel"),
        feel: z.array(z.string()).min(1).describe("The chosen feel words / options"),
        loves: z.array(z.string()).optional(),
        hates: z.array(z.string()).optional(),
        ambition: z.enum(["polished", "bold", "balanced", "conservative"]).optional().describe("Default bold within the Book: a real point of view (the Muse, the Signature), finished to a high craft bar. conservative only if the user asked for plain / corporate. polished and balanced are the same as bold here."),
        constraints: z.string().optional(),
        assumptions: z.string().optional().describe("What you assumed without asking"),
        asked: z.number().int().min(0).max(4).optional().describe("How many questions you asked (drip_start gives the cap; often 0-2)"),
        redesign: z.enum(["fresh", "keep-brand", "evolve"]).optional().describe("For a redesign: fresh = ignore the current site's look and the repo's design rules (keep only the logo and real material); keep-brand = keep logo, colours and fonts; evolve = same brand, bolder"),
      },
    },
    async (brief) => {
      // Bold within the Book is the default; only "conservative" (the user asked for plain) changes it.
      const ambition = brief.ambition === "conservative" ? "conservative" : "bold";
      const b = { ...brief, ambition, at: new Date().toISOString() };
      const st = updateState((s) => {
        if (s.task) s.task.brief = b;
      });
      if (!st.task) return text("No Drip task is active. Call drip_start first.", true);
      return text(
        `Brief recorded: ${b.what} · for ${b.audience} · feel: ${b.feel.join(", ")} · ambition: ${b.ambition}.\n` +
          (st.task.intake && b.asked > st.task.intake.max ? `You asked ${b.asked} questions; this request needed at most ${st.task.intake.max}. Next time ask only what the request and the project leave open.
` : "") +
          (b.redesign === "fresh"
            ? "FRESH LOOK: the current site's palette, fonts and layout are out, and so are the repo's DESIGN.md, tokens and approved project direction. The before shot is evidence of what to leave behind, never a style reference. Keep only the logo and the product's real material (screens, photos, numbers).\n"
            : b.redesign === "keep-brand"
              ? "KEEP THE BRAND: logo, colours and fonts stay; everything else (layout, hierarchy, pictures, sections) is open.\n"
              : "") +
          (b.ambition === "bold"
            ? "Ambition BOLD WITHIN THE BOOK: stick to the Muse and the references, hard, then make the one decision they didn't (the Signature). Beautifully made, never random (rules/ambition).\n"
            : "Ambition CONSERVATIVE (the user asked for plain): the category standard, done perfectly; the Book still names the Muse and what it refuses.\n") +
          `${nextStep(st.task, ctx.config())}`,
      );
    },
  );

  server.registerTool(
    "drip_guide",
    {
      title: "Read a Drip guide",
      description:
        "Returns the full text of a design guide (on demand: drip_start already gave you the one you need). Read a deep guide when a step needs it " +
        "(e.g. 'interaction/motion' before a signature animation, 'landing/pricing', 'productshots'). Topics: playbook, loop, brief, refs, moodboard, direction, system, color, type, layout, landing, app, mobile, " +
        "components, interaction (motion), imagery, productshots, icons, copy, a11y, fitcheck, polish, logo, logo/flat-mark, video/launch-film, craft, apple, effects, art, adapt, readme, rules/ambition, rules/communication, rules/hard-rules, rules/slop-tells, rules/per-surface, rules/licences, examples/portfolio, examples/logo, examples/adapt, examples/lazy-run, pack:<id>. " +
        "Sub-guides look like 'color/dark-mode'. Pass topic 'index' for the full list.",
      inputSchema: { topic: z.string().describe("Guide topic, e.g. 'color' or 'color/dark-mode' or 'rules/slop-tells' or 'index'") },
    },
    async ({ topic }) => {
      if (topic === "index") return text(listGuides().map((g) => `- ${g.topic}: ${g.title}`).join("\n"));
      if (/^adopted(\/|$)/.test(topic)) {
        const g = adoptedGuide(topic);
        if (!g) return text(`No adopted skill "${topic.slice(8)}". drip_guide adopted lists them; skill_adopt({ url }) installs one.`, true);
        if (typeof g === "string") return text(g);
        updateState((st) => {
          const a = (st.task?.adopted || []).find((x) => x.name === g.name);
          if (a && !a.readAt) a.readAt = new Date().toISOString();
        });
        return text(`=================== ADOPTED SKILL: ${g.name} ===================\n${g.body}`);
      }
      const t = normalizeTopic(topic);
      const body = readGuide(t);
      if (!body) return text(`No guide called "${topic}". Call drip_guide with topic "index" to list them.`, true);
      const state = updateState((st) => {
        if (st.task && !st.task.guidesRead.includes(t)) st.task.guidesRead.push(t);
      });
      const subs = subTopics(t);
      const task = state.task;
      const tail = task ? `\n\n---\n${nextStep(task, ctx.config())}` : "\n\n---\nNo Drip task is active: call drip_start before writing UI.";
      return text(`=================== GUIDE: ${t} ===================\n${body}${subs.length ? `\n\nDeeper guides for this topic: ${subs.join(", ")}` : ""}${tail}`);
    },
  );

  server.registerTool(
    "drip_status",
    {
      title: "What is done and what is next",
      description: "Shows the active task's checklist (guides read, references studied, board, direction, system, fit check) and the exact next call. Use it whenever you are unsure what to do next, or when a hook blocked you. list: true shows every task in this folder (age, owner, live or expired); discard: <id> removes an expired task or your own.",
      inputSchema: {
        resume: z.union([z.boolean(), z.string()]).optional().describe("Continue a task an earlier session left open (true, or its id), when the user wants to carry on with it. Never needed for this session's own task."),
        list: z.boolean().optional().describe("List every Drip task in this folder with its age, owner and whether it is still live."),
        discard: z.string().optional().describe("Remove the task with this id: only an expired task, or one this session owns."),
      },
    },
    async ({ resume, list, discard } = {}) => {
      if (discard) return text(discardTask(discard).why);
      if (list) {
        const all = listTasks();
        const age = (ms) => (ms < 3600e3 ? `${Math.max(1, Math.round(ms / 60e3))} min` : ms < 48 * 3600e3 ? `${Math.round(ms / 3600e3)} h` : `${Math.round(ms / 864e5)} days`);
        return text(all.length ? all.map((t) => `${t.id}  "${t.title}"  (${t.mode})  last touched ${age(t.ageMs)} ago  owner ${t.owner ? String(t.owner).slice(0, 8) : "none"}  ${t.mine ? "THIS SESSION'S  " : ""}${t.live ? "live" : "expired"}`).join("\n") : "No Drip tasks in this folder.");
      }
      if (resume && !loadState().task && !resumeOrphan(typeof resume === "string" ? resume : null)) {
        const left = orphanTasks();
        return text(left.length ? `Say which task to continue: ${left.map((t) => `drip_status({ resume: "${t.id}" }) for "${t.title}"`).join("; ")}.` : "No task from an earlier session is open here.", true);
      }
      const { task } = loadState();
      if (!task) {
        const left = orphanTasks();
        return text(`No Drip task is active in this session. Call drip_start with what you are designing.${left.length ? ` An earlier session left ${left.length === 1 ? `"${left[0].title}"` : `${left.length} tasks`} open: continue it only if the user asks (drip_status({ resume: true })).` : ""}`);
      }
      const config = ctx.config();
      // This session's own task, back after a long pause: asking for it is the continuation.
      if (!liveTask(task, config)) touchTask(undefined, { revive: true });
      const unseen = reconcileWorkspace();
      const cur = loadState().task;
      const ctxLine = cur.memory || hasMemory() ? `\n\nProject context: ${projectContext({ task: cur, maxChars: 600 }).text.split("\n").join(" | ")}` : "";
      const stale = evidenceStale(cur);
      const warn = (unseen.length ? `\nUI edits Drip never saw (counted as changes after your last fit check): ${unseen.slice(0, 6).map((u) => u.file).join(", ")}.` : "") + (stale.length ? `\nStale evidence: ${stale.join("; ")}. Shoot and review again.` : "");
      return text(`${checklist(cur, config)}${warn}${ctxLine}\n\n${nextStep(cur, config)}`);
    },
  );

  server.registerTool(
    "drip_serve",
    {
      title: "Preview a static build",
      description:
        "Serves a page on a free local port and returns the URL for fitcheck_shot, critic_prepare and the user: a folder of plain HTML/CSS/JS directly, a Vite page (layout_deal's React pages) through its own dev server with live reload, after npm install finishes. " +
        "fitcheck_shot and critic_prepare also accept a local .html path directly. Example: drip_serve({ dir: \"site\" }) -> http://127.0.0.1:53121/",
      inputSchema: { dir: z.string().optional().describe("Folder to serve (default: the project)") },
    },
    async ({ dir }) => {
      const url = await serveDir(dir);
      updateState((st) => {
        if (st.task && !st.task.filmUrl) st.task.filmUrl = `${url}/`; // the film records frames of this page
      });
      return text(`Serving ${dir || "the project"} at ${url}/ (stays up while this session runs).`);
    },
  );

  server.registerTool(
    "drip_mark",
    {
      title: "Mark a step done",
      description: "Record a step that has no tool of its own. Use 'system' after writing DESIGN.md / tokens for the chosen direction.",
      inputSchema: { step: z.enum(["system"]), note: z.string().optional() },
    },
    async ({ step }) => {
      const st = updateState((s) => {
        if (s.task && step === "system") s.task.system = true;
      });
      if (!st.task) return text("No Drip task is active. Call drip_start first.", true);
      return text(`Marked ${step} done.\n${nextStep(st.task, ctx.config())}`);
    },
  );

  server.registerTool(
    "drip_skip",
    {
      title: "Skip the process (user asked)",
      description:
        "Turns off the gates for the active task. ONLY when the user explicitly said to skip the design process (quote their words in `reason`). Never call it to get past a block on your own.",
      inputSchema: { reason: z.string().describe("The user's words asking to skip, quoted") },
    },
    async ({ reason }) => {
      const st = updateState((s) => {
        if (!s.task) s.task = newTask({ title: "skipped", size: "quick", surface: "other", guides: [] });
        s.task.skipped = reason;
      });
      return text(`Gates off for this task ("${st.task.skipped}"). Hard rules still apply: call drip_guide rules/hard-rules if you have not.`);
    },
  );

  server.registerTool(
    "drip_end",
    {
      title: "Finish the task",
      description:
        "Close the active task once the work is done and fit-checked. Starts a clean slate for the next design task. " +
        "It first checks the workspace: UI files changed without Drip seeing it (a shell edit, a host without write hooks) count as changes, and a fit check or critic verdict that reviewed an earlier version is stale; " +
        "either blocks the close until it is reviewed again, unless the user accepts the open points (acceptOpen, their words). Closing a task never deletes its board or the project's memory; it refreshes the project skill.",
      inputSchema: {
        summary: z.string().optional(),
        acceptOpen: z.string().optional().describe("The user's words accepting the open points (stale or missing checks), quoted. Never your own decision."),
        abandon: z.boolean().optional().describe("Drop the task without any checks (a task that isn't going anywhere, or one left over): it goes to the history as abandoned. No film, no project-skill update."),
        reason: z.string().optional().describe("Why the task is abandoned (kept in the history)."),
        adopted: z.array(z.object({ name: z.string(), how: z.string().min(12).describe("Where and how the skill shaped the work (files, decisions)") })).optional().describe("For each skill installed with skill_adopt in this task: how it was applied"),
      },
    },
    async ({ summary, acceptOpen, abandon, reason, adopted }) => {
      const config = ctx.config();
      if (abandon) {
        const had = loadState().task;
        updateState((s) => {
          if (s.task) s.history.push({ ...s.task, endedAt: new Date().toISOString(), endedBy: "abandoned", ...(reason ? { abandonReason: reason } : {}), ...(summary ? { summary } : {}) });
          s.task = null;
          s.history = s.history.slice(-30);
        });
        if (workspaceFor(sessionDir())) setWorkspace(sessionDir(), null);
        return text(had ? `Task "${had.title}" abandoned: no checks, no film. It is in the history as abandoned.` : "No Drip task is active in this session: nothing to abandon.");
      }
      const unseen = reconcileWorkspace();
      const cur = loadState().task;
      // A skill the user sent and skill_adopt installed has to be read and applied: "installed" is not "used". No acceptOpen for this.
      const owed = adoptedOwed(cur, adopted);
      if (owed.length)
        return text(
          `Not closed: ${owed.map((a) => (a.readAt ? `${a.name} was read but you haven't said how it was applied` : `${a.name} was installed but never read (drip_guide adopted/${a.name})`)).join("; ")}. ` +
            `Use it on the work, then drip_end({ adopted: [{ name, how }] }) saying where it shaped the result. abandon: true drops the task instead.`,
          true,
        );
      if (adopted?.length)
        updateState((st) => {
          for (const g of adopted) {
            const a = (st.task?.adopted || []).find((x) => x.name === g.name);
            if (a) a.how = g.how;
          }
        });
      // "Decide for me" is the user's standing acceptance: close with the open points listed rather than ask.
      if (cur?.intake?.max === 0 && !acceptOpen) acceptOpen = "the user said: decide for me (open points listed in the hand-off)";
      if (cur && !cur.skipped && config.gates.enforce && !acceptOpen) {
        const open = [];
        if (needsFitcheck(cur, config)) open.push("the UI changed after the last passing fit check (or the critic has not passed the latest build)");
        for (const s of evidenceStale(cur)) open.push(s);
        if (unseen.length) open.push(`UI edits Drip never saw: ${unseen.slice(0, 6).map((u) => u.file).join(", ")}`);
        // Fast loop: the critic is one reality check at the final version, and it has to happen once. The director's own
        // scores aren't a review.
        if (cur.mode === "motion" && cur.uiWrites?.length && !(cur.critic?.records || []).some((r) => r.kind === "motion"))
          open.push('the critic hasn\'t seen the film: critic_prepare({ kind: "motion", targets: [<composition or rendered video>] }) -> Agent drip:critic -> critic_record');
        if (cur.loop === "fast" && config.gates.fastCritic && cur.uiWrites?.length && !(cur.critic?.records || []).some((r) => r.kind === "build"))
          open.push('the critic hasn\'t seen the finished page once: critic_prepare({ kind: "build", targets: [<page URL>] }) -> Agent drip:critic -> critic_record');
        if (open.length)
          return text(
            `Not closed: ${[...new Set(open)].join("; ")}.\n${cur.mode === "motion" ? "Look at the film again (motion_frames sweep), fix, the critic" : "Shoot the page again (fitcheck_shot), fix, review, fitcheck_done"}; or, if the user accepts shipping as is, drip_end with acceptOpen quoting their words.`,
            true,
          );
      }
      let film = "";
      if (cur) {
        try {
          film = await finishFilm(cur, ctx.config());
        } catch {
          /* the film never holds up a close */
        }
      }
      const st = updateState((s) => {
        if (s.task) s.history.push({ ...s.task, endedAt: new Date().toISOString(), summary, ...(acceptOpen ? { acceptedOpen: acceptOpen } : {}) });
        s.task = null;
        s.history = s.history.slice(-30);
      });
      // A task that worked in its own folder hands the session's folder back.
      if (workspaceFor(sessionDir())) setWorkspace(sessionDir(), null);
      let skill = "";
      if (hasMemory()) {
        try {
          const r = writeProjectSkill({});
          if (r.changed) skill = ` Project skill updated (v${r.version}).`;
        } catch {
          /* the skill is regenerated on the next approval */
        }
      }
      // The design system is the user's call, once the design is agreed: offer it, never write it unasked.
      let offer = "";
      if (cur?.mode === "motion" && cur.motion?.storyboard)
        offer = "\nMotion identity: once the user is happy with the film, ask once whether to keep its look, moves, sound, motif and what they rejected for the next film. On yes, write or update .drip/motion/IDENTITY.md (sections: Look, Moves, Sound, Motifs, Pacing, Rejected, Films) from the storyboard and their feedback; the next /drip:motion reads it.";
      try {
        if (cur && !cur.skipped && cur.uiWrites?.length && ["design", "polish"].includes(cur.mode || "design") && !designDoc(undefined, cur))
          offer = '\nNo design system yet. Once the user is happy with this design, ask once (AskUserQuestion): "Save this design as the project\'s design system (DESIGN.md)?" On yes: drip_kit({ template: "design-md" }) and fill it from the finished page (its palette, type, spacing, components and what it refuses). On no, leave it.';
      } catch {
        /* no page to look at: no offer */
      }
      // A film's critic review is one look, not a gate: what it left open goes to the user, in its own words.
      const filmCrit = cur?.mode === "motion" ? lastCritique(cur, "motion") : null;
      const openPoints =
        filmCrit && filmCrit.verdict !== "pass"
          ? `\nTell the user what the critic left open (${filmCrit.verdict.toUpperCase()}: ${filmCrit.summary}):\n${(filmCrit.fixes || []).slice(0, 6).map((f) => `- ${f}`).join("\n")}\nThey decide whether it ships as is or gets another round.`
          : "";
      return text(`Task closed. ${st.history.length} tasks in history. The project's boards and memory are kept.${skill}${film ? `\n${film}` : ""}${openPoints}${offer}`);
    },
  );
}
