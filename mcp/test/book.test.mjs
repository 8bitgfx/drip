// WS3a: the Book (drip_book and its gate), the deal as options, the directions' ideas, the recommended films, and the
// critic judging against the Book. The muses file is a fixture: WS3b ships the real content/data/muses.json.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const tmp = (p) => fs.mkdtempSync(path.join(os.tmpdir(), `drip-${p}-`));
process.env.DRIP_HOME = tmp("home");
const project = tmp("book");
process.env.CLAUDE_PROJECT_DIR = project;
process.env.DRIP_PROJECT_DIR = project;

const { findChrome } = await import("../src/core/chrome.mjs");
const { closeBrowser } = await import("../src/core/browser.mjs");
const { collectTools } = await import("../src/core/registry.mjs");
const state = await import("../src/core/state.mjs");
const { loadConfig } = await import("../src/core/config.mjs");
const { DRIP_DEFAULTS, bookVerbs, ideaIsCategory, loadMuses, matchDefaults, namesForm, validateBook } = await import("../src/modules/workflow/book.mjs");
const { dealPieces, formatPieces, realMaterial } = await import("../src/modules/parts/pieces.mjs");
const { duplicateIdeas, ideaSimilarity } = await import("../src/modules/board/index.mjs");
const { filmVerbs, recommendFilms } = await import("../src/modules/motion/refsources.mjs");
const { BOOK_CRITERIA } = await import("../src/modules/critic/index.mjs");
const { craftDigest, nextStep } = await import("../src/modules/workflow/index.mjs");
const { normalizeTopic, readGuide } = await import("../src/core/guides.mjs");

const tools = collectTools();
const call = async (name, args = {}) => {
  const r = await tools.get(name).handler(args);
  return { text: r.content.filter((c) => c.type === "text").map((c) => c.text).join("\n"), error: !!r.isError };
};
const musesFile = path.join(here, "fixtures", "muses.json");
const muses = loadMuses({ file: musesFile });
const cfg = loadConfig();
const BOOK = { path: "BOOK.md", muse: "saul-bass", signature: "a diagonal cut", at: "2026-01-01T00:00:00.000Z" };

const studiedTask = (extra = {}) => ({
  refs: { studied: [{ key: "site:aesop.com", designer: "aesop.com", take: "the quiet column" }, { key: "L3-7", designer: "saul bass poster", take: "the cut shape as the whole poster" }] },
  ...extra,
});
const valid = () => ({
  muse: "saul-bass",
  idea: "Every vineyard row becomes a stripe on the label",
  signature: "a single diagonal cut across the hero, the logo and the film",
  refuse: ["a blob or aurora hero", "Inter everywhere", "a trusted-by logo row"],
  references: ["site:aesop.com", "L3-7"],
  motionVerbs: ["cut"],
});

test.after(async () => {
  await closeBrowser?.();
});

// ---- the muses loader ----------------------------------------------------------------------------------------------

test("loadMuses reads an injected file, and says null when there is none", () => {
  assert.equal(muses.length, 3);
  assert.equal(loadMuses({ file: path.join(here, "fixtures", "nope.json") }), null);
  assert.equal(loadMuses({ dataDir: path.join(here, "fixtures") }).length, 3, "a data dir works too");
});

// ---- the validator -------------------------------------------------------------------------------------------------

test("the validator rejects a category idea, an empty refuse list and a muse nobody studied", () => {
  const cat = validateBook({ ...valid(), idea: "An AI platform for teams" }, { task: studiedTask(), muses });
  assert.match(cat.errors.join("\n"), /idea: .*category/);
  assert.ok(ideaIsCategory("An AI platform for teams") && ideaIsCategory("a modern SaaS app") && !ideaIsCategory("A notebook app where every page is a lab bench"));
  assert.match(validateBook({ ...valid(), idea: "x".repeat(141) }, { task: studiedTask(), muses }).errors.join("\n"), /idea: 141 characters/);

  const empty = validateBook({ ...valid(), refuse: [] }, { task: studiedTask(), muses });
  assert.match(empty.errors.join("\n"), /refuse: 0 items/);
  assert.match(validateBook({ ...valid(), refuse: ["a", "b", "c"] }, { task: studiedTask(), muses }).errors.join("\n"), /Drip's own defaults/, "3 refusals that bite nothing Drip does by default");

  const nobody = validateBook({ ...valid(), muse: "Jane Nobody" }, { task: studiedTask(), muses });
  assert.match(nobody.errors.join("\n"), /muse: "Jane Nobody" is not in muses.json and none of your studied references is theirs/);
  assert.deepEqual(validateBook({ ...valid(), muse: "Jane Nobody" }, { task: studiedTask({ refs: { studied: [{ key: "L1", designer: "jane nobody dribbble", take: "x" }, { key: "L3-7", take: "y" }] } }), muses: null }).errors.filter((e) => /^muse/.test(e)), [], "a named person with a studied ref passes, with no muses file at all");
  assert.match(validateBook({ ...valid(), signature: "something bold and modern" }, { task: studiedTask(), muses }).errors.join("\n"), /signature: .*concrete form/);
  assert.match(validateBook({ ...valid(), references: ["site:aesop.com", "site:never-studied.com"] }, { task: studiedTask(), muses }).errors.join("\n"), /references: only 1 of 2 were studied/);
});

test("a valid Book passes; the vocabularies and Drip's defaults match by keyword", () => {
  assert.deepEqual(validateBook(valid(), { task: studiedTask(), muses }).errors, []);
  assert.ok(namesForm("a quarter-circle crop") && namesForm("an oversized numeral") && namesForm("a hard cut on the beat") && !namesForm("a premium feel"));
  const hits = matchDefaults(["a blob hero", "Inter only", "Unlock copy", "a bento of icon cards", "a gradient from indigo to pink", "pill above the h1", "a trusted by row", "a centred hero and three equal cards", "the launch film", "the flat brand board"]);
  assert.equal(new Set(hits.map((h) => h.id)).size, DRIP_DEFAULTS.length, "every default is reachable by keywords");
  assert.deepEqual(matchDefaults(["no photos of people", "nothing under 18px"]), []);
  assert.deepEqual(bookVerbs("**Motion verbs:** Cut, fold"), ["cut", "fold"]);
});

// ---- the tool ------------------------------------------------------------------------------------------------------

test("drip_book writes BOOK.md, sets task.book, returns the swap-test question, and opens the gate", async () => {
  await call("drip_start", { task: "landing page for a vineyard software company", loop: "fast" });
  const t0 = state.loadState(project).task;
  assert.equal(t0.loop, "fast");
  assert.ok(state.missingBeforeUi(t0, cfg).some((m) => m.need === "book"), "before the Book: the gate is closed");
  assert.match((await call("drip_kit")).text, /No Book yet/, "drip_kit refuses before a Book exists");

  const bad = await call("drip_book", { ...valid(), idea: "An AI platform for teams" });
  assert.ok(bad.error);
  assert.match(bad.text, /The Book is not ready/);
  assert.equal(state.loadState(project).task.book, undefined, "a refused Book sets nothing");

  // two studied references and the muse's own work
  state.updateState((st) => {
    st.task.refs.studied = studiedTask().refs.studied;
  }, project);
  const ok = await call("drip_book", valid());
  assert.ok(!ok.error, ok.text);
  assert.match(ok.text, /Book written: BOOK.md/);
  assert.match(ok.text, /SWAP TEST/);
  const task = state.loadState(project).task;
  assert.equal(task.book.path, "BOOK.md");
  assert.equal(task.book.muse, "saul-bass");
  assert.match(task.book.signature, /diagonal cut/);
  assert.ok(task.book.at);
  assert.ok(!state.missingBeforeUi(task, cfg).some((m) => m.need === "book"), "after the Book: the gate is open");
  const md = fs.readFileSync(path.join(project, "BOOK.md"), "utf8");
  assert.match(md, /\*\*The idea:\*\* Every vineyard row/);
  assert.match(md, /## Refuse/);
  assert.match(md, /\*\*Motion verbs:\*\* cut/);
  assert.match((await call("drip_kit", { out: "styles/base.css" })).text, /Wrote styles\/base.css/, "the kit copies once the Book exists");
  assert.match((await call("drip_status")).text, /\[x\] the Book/);
});

// ---- the gate ------------------------------------------------------------------------------------------------------

test("the Book gate blocks UI before a Book exists: design (fast and full), logo, motion, art", () => {
  const needs = (t) => state.missingBeforeUi(t, cfg).map((m) => m.need);
  const fast = state.newTask({ title: "landing page", size: "full", surface: "landing", guides: [], mode: "design" });
  fast.loop = "fast";
  fast.toolUse = { refs_site: 1 };
  fast.deal = { kind: "software" };
  assert.deepEqual(needs(fast), ["book"]);
  assert.deepEqual(needs({ ...fast, book: BOOK }), []);
  // the full loop: after the references, before the direction
  const full = state.newTask({ title: "pricing", size: "full", surface: "app", guides: [], mode: "design" });
  full.brief = { what: "x" };
  assert.ok(needs(full).includes("book"));
  const order = needs(full);
  assert.ok(order.indexOf("references") < order.indexOf("book") && order.indexOf("book") < order.indexOf("direction"), `references, then the book, then the direction: ${order}`);
  const logo = state.newTask({ title: "logo for crumb", size: "full", surface: "brand", guides: [], mode: "logo" });
  logo.brief = { what: "x" };
  assert.ok(needs(logo).includes("book"));
  const film = state.newTask({ title: "launch film", size: "full", surface: "other", guides: [], mode: "motion" });
  film.motion = { studied: [{ source: "x", by: "user" }], renders: [] };
  assert.deepEqual(needs(film), ["book", "storyboard"]);
  const art = state.newTask({ title: "illustration", size: "quick", surface: "brand", guides: [], mode: "art" });
  assert.deepEqual(needs(art), ["book"]);
  assert.deepEqual(needs({ ...art, book: BOOK }), []);
  // the places that never needed one
  assert.ok(!needs(state.newTask({ title: "tweak", size: "quick", surface: "app", guides: [], mode: "polish" })).includes("book"));
  const refs = state.newTask({ title: "refs", size: "full", surface: "other", guides: [], mode: "refs" });
  assert.ok(!needs(refs).includes("book"));
});

test("mode art: the next step walks brief, Book, thumbnails, build, lint, critic, export", () => {
  const art = state.newTask({ title: "illustration", size: "quick", surface: "brand", guides: [], mode: "art" });
  assert.match(nextStep(art, cfg), /drip_book/);
  art.book = BOOK;
  assert.match(nextStep(art, cfg), /three thumbnail concepts.*art_sheet/);
  art.toolUse = { art_sheet: 1 };
  assert.match(nextStep(art, cfg), /art_lint/);
  art.toolUse = { art_sheet: 2, art_lint: 1 };
  assert.match(nextStep(art, cfg), /art_export/, "critic off by default: straight to the export");
  assert.doesNotMatch(nextStep(art, cfg), /critic/);
  const withCritic = { ...cfg, gates: { ...cfg.gates, fastCritic: true } };
  assert.match(nextStep(art, withCritic), /critic once.*kind: "art"/);
  art.critic.records.push({ kind: "art", verdict: "pass", summary: "ok", at: "x" });
  assert.match(nextStep(art, withCritic), /art_export/);
  assert.match(state.checklist(art, withCritic), /art, art[\s\S]*the Book[\s\S]*art_lint[\s\S]*critic once/);
});

// ---- drip_start ----------------------------------------------------------------------------------------------------

test("drip_start has no DEFAULT LOGO or DEFAULT FILM, carries the craft digest, and picks the films itself", async () => {
  const motion = await call("drip_start", { task: "make a launch video for our app", mode: "motion" });
  assert.doesNotMatch(motion.text.split("=================== GUIDE")[0], /THE DEFAULT/);
  assert.doesNotMatch(motion.text, /Send 1-3 films you love|Recommend some/);
  assert.match(motion.text, /Never ask the user to pick reference films/);
  assert.match(motion.text, /motion_refs\(\{ recommend: true \}\)/);
  assert.match(motion.text, /video\/launch-film/);
  const logo = await call("drip_start", { task: "logo for a bakery called Crumb", mode: "logo" });
  assert.doesNotMatch(logo.text.split("=================== GUIDE")[0], /THE DEFAULT/);
  assert.match(logo.text, /flat mark.*cut-paper.*type-as-image.*grid-built/s);
  const fast = await call("drip_start", { task: "landing page for a ceramics studio", loop: "fast" });
  // The guides below the line are WS3b's files (taste.md and the like); this is about Drip's own start text.
  const head = fast.text.split("=================== GUIDE")[0];
  assert.doesNotMatch(head, /THE DEFAULT|The default look|never "unique"|Ambition: polished/);
  assert.match(head, /strict mode is on/);
  assert.doesNotMatch(head, /Nothing is enforced/);
  assert.match(fast.text, /drip_book\(\{ muse, idea, signature, refuse/);
  assert.match(fast.text, /## Craft digest/, "the craft digest rides along");
  assert.match(fast.text, new RegExp(craftDigest().split("\n")[1].slice(0, 40).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  const full = await call("drip_start", { task: "redesign the pricing page", loop: "full", mode: "design" });
  assert.match(full.text, /## Craft digest/);
  const tool = tools.get("drip_start").meta.description;
  assert.doesNotMatch(tool, /one guide you need/);
});

test("old guide topics still resolve to the renamed ones", () => {
  assert.equal(normalizeTopic("logo/house-style"), "logo/flat-mark");
  assert.equal(normalizeTopic("video/house-style"), "video/launch-film");
  // before WS3b renames the files, the new name falls back to the old file; after it, the old name finds the new one
  assert.ok(readGuide("logo/flat-mark") && readGuide("logo/house-style"));
  assert.ok(readGuide("video/launch-film") && readGuide("video/house-style"));
});

// ---- the deal ------------------------------------------------------------------------------------------------------

test("the deal is a pool: no logos, numbers or proof unless the user gave real ones; options, not orders", () => {
  const roles = (real) => dealPieces({ kind: "software", stack: "react", real }).map((r) => r.role);
  for (const r of ["logos", "numbers", "proof"]) assert.ok(!roles({}).includes(r), `${r} is not dealt by default`);
  assert.deepEqual(["logos", "numbers", "proof"].filter((r) => !roles({ logos: true, numbers: true, proof: true }).includes(r)), []);
  assert.deepEqual(realMaterial({ title: "landing page for a vineyard saas", brief: { what: "vineyard saas" } }), { logos: false, numbers: false, proof: false });
  const given = realMaterial({ title: "landing page", brief: { what: "show our real numbers: 12k growers", job: "trusted by Moët and Penfolds logos" } });
  assert.ok(given.numbers && given.logos);
  const txt = formatPieces(dealPieces({ kind: "service", stack: "react" }), { stack: "react" });
  assert.match(txt, /options, not orders/);
  const src = fs.readFileSync(path.join(here, "..", "src", "modules", "parts", "index.mjs"), "utf8");
  assert.doesNotMatch(src, /Take the first/);
  assert.match(src, /Pick by the Book; reject any option that matches its refuse list/);
});

test("the font-pair deal skips pairs marked dealt: false", async () => {
  const f = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "content", "data", "font-pairs.json");
  const before = fs.readFileSync(f, "utf8");
  try {
    const j = JSON.parse(before);
    j.pairs.unshift({ display: "Zzyzx Test Display", text: "Inter", moods: ["zzyzx"], dealt: false });
    fs.writeFileSync(f, JSON.stringify(j));
    const r = await call("fonts_pair", { mood: "zzyzx", preview: false });
    assert.doesNotMatch(r.text, /Zzyzx Test Display/);
  } finally {
    fs.writeFileSync(f, before);
  }
});

// ---- the directions' ideas -----------------------------------------------------------------------------------------

test("board_directions refuses identical or near-duplicate ideas (token Jaccard above 0.6) and no longer needs a hero pattern", () => {
  const d = (name, idea) => ({ name, idea });
  assert.ok(duplicateIdeas([d("A", "a lab notebook: the research pages are the page"), d("B", "a lab notebook: the research pages are the page")]));
  assert.ok(duplicateIdeas([d("A", "the product as a technical drawing being annotated live"), d("B", "the product as a technical drawing, annotated live!")]));
  assert.equal(duplicateIdeas([d("A", "the product as a technical drawing being annotated live"), d("B", "a toy catalogue: the walker in play at full bleed")]), null);
  assert.ok(ideaSimilarity("kiln log as the page", "kiln log as the page") === 1);
  assert.match(duplicateIdeas([d("Kiln", "same idea words here"), d("Clay", "same idea words here")]), /"Kiln" and "Clay" have the same idea/);
  const src = fs.readFileSync(path.join(here, "..", "src", "modules", "board", "index.mjs"), "utf8");
  assert.doesNotMatch(src, /At least \$\{Math\.min\(2, directions\.length\)\} directions build on a proven hero pattern/);
});

// ---- the recommended films -----------------------------------------------------------------------------------------

test("motion_refs recommend returns at most 6 films with a why and a move to study, tolerating missing verb tags", () => {
  const films = Array.from({ length: 9 }, (_, i) => ({ brand: `Brand${i}`, title: `Launch ${i}`, year: 2025, url: `https://youtu.be/${i}`, kind: "launch", tags: ["ai", "saas"], why: i % 3 === 0 ? "Hard cuts on the beat and a type reveal." : "Calm UI choreography.", study: "moves", ...(i === 0 ? { verbs: ["cut", "type"] } : {}) }));
  const studios = muses.filter((m) => m.kind.includes("motion"));
  assert.ok(studios.length >= 1);
  const recs = recommendFilms({ verbs: ["cut"], brief: "launch film for an AI saas app", muses, films });
  assert.ok(recs.length >= 4 && recs.length <= 6, `${recs.length} films`);
  for (const r of recs) {
    assert.ok(r.why && r.why.length > 8, `a why for ${r.title}`);
    assert.ok(r.move && r.move.length > 3, `a move for ${r.title}`);
    assert.ok(r.url);
  }
  assert.equal(new Set(recs.map((r) => r.brand)).size, recs.length, "one film per maker");
  assert.match(recs[0].why, /cut/i, "the Book's verb leads");
  assert.deepEqual(filmVerbs({ why: "Plain.", tags: [] }), [], "no tags is fine");
  assert.ok(recommendFilms({ verbs: [], brief: "", muses: null, films: [] }).length === 0);
});

test("motion_refs({ recommend: true }) answers from the Book's verbs, remembers the list, and a picked film opens the gate", async () => {
  await call("drip_start", { task: "make a launch video for our app", mode: "motion" });
  const r = await call("motion_refs", { recommend: true });
  assert.ok(!r.error, r.text);
  assert.match(r.text, /RECOMMENDED FILMS/);
  const items = r.text.split("\n").filter((l) => /^\d+\. /.test(l));
  assert.ok(items.length >= 1 && items.length <= 6);
  assert.match(r.text, /why:[\s\S]*study:/);
  const t = state.loadState(project).task;
  assert.ok(Array.isArray(t.motion.recommended) && t.motion.recommended.length >= 1);
  assert.ok(state.missingBeforeUi(t, cfg).some((m) => m.need === "a motion reference"));
  const none = await call("motion_refs", {});
  assert.ok(none.error && /recommend: true/.test(none.text));
});

// ---- the critic ----------------------------------------------------------------------------------------------------

test("critic_prepare carries the Book, its criteria and the craft exceptions; critic_record caps a failed swap test at 6", { skip: !findChrome({}) && "no Chrome/Edge on this machine", timeout: 120000 }, async () => {
  await call("drip_start", { task: "make a vector illustration of our team", mode: "art" });
  state.updateState((st) => {
    st.task.book = { path: "BOOK.md", muse: "saul-bass", signature: "a diagonal cut", at: new Date().toISOString() };
    st.task.fitcheck.exceptions = [{ rule: "craft/concentric", reason: "a sticker edge, on purpose" }];
  }, project);
  fs.writeFileSync(path.join(project, "BOOK.md"), "# BOOK: team art\n**The idea:** the team carries the work together\n## Refuse\n- stock confetti\n");
  fs.writeFileSync(path.join(project, "a.svg"), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#c33"/></svg>');
  const p = await call("critic_prepare", { kind: "art", targets: ["a.svg"] });
  assert.ok(!p.error, p.text);
  const briefFile = (p.text.match(/the critic's brief is in (.+?)[;.]\s/) || [])[1];
  const prompt = briefFile && fs.existsSync(briefFile) ? fs.readFileSync(briefFile, "utf8") : p.text;
  assert.match(prompt, /THE BOOK/);
  assert.match(prompt, /the team carries the work together/);
  assert.match(prompt, /stock confetti/);
  assert.match(prompt, /Swap test/);
  assert.match(prompt, /craft\/concentric: a sticker edge/);
  assert.match(prompt, /kind: art/);
  assert.equal(BOOK_CRITERIA.length, 4);
  state.updateState((st) => st.task.critic.runs.push(new Date().toISOString()), project);
  const rec = await call("critic_record", { kind: "art", verdict: "pass", scores: { idea: 9, "not stock": 8, "follows the Muse": 9 }, worst: "Swap test: FAIL, any studio could use it", fixes: ["make the cut the idea"], summary: "nice but generic" });
  assert.match(rec.text, /REVISE/, "a failed swap test cannot pass");
  const saved = state.loadState(project).task.critic.records.at(-1);
  assert.ok(Object.values(saved.scores).every((v) => v <= 6), "every score is capped at 6");
  assert.equal(saved.swapTest, "fail");
});
