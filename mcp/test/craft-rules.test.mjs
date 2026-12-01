// WS8 craft rules: the guides resolve, stay in their byte budgets, only name real craft checks,
// and say things in our own words (no known Apple HIG phrases).
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { listGuides, readGuide } from "../src/core/guides.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const rules = path.join(root, "content", "rules");
const size = (f) => fs.statSync(path.join(rules, f)).size;

// The ids from the WS7 plan (item 6). Opus switches this to read content/data/craft-rules.json at merge.
const CRAFT_IDS = new Set([
  "padding-mismatch", "off-scale", "lopsided", "rhythm", "concentric",
  "accent-overuse", "no-dominant", "too-many-hues",
  "icon-size", "icon-baseline", "icon-optical", "icon-weight", "icon-family",
  "measure", "leading", "display-tracking", "target",
]);

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
// `craft/icon-*` is a family wildcard, not an id.
const text = (f) => fs.readFileSync(f, "utf8").replace(/craft\/[a-z-]+-\*/g, "");
const GUIDE_FILES = [
  path.join(rules, "craft.md"), path.join(rules, "apple.md"), path.join(rules, "craft-digest.md"),
  ...walk(path.join(root, "skills", "drip-color")).filter((f) => f.endsWith(".md")),
  path.join(root, "skills", "drip-layout", "reference", "spacing.md"),
  path.join(root, "skills", "drip-polish", "reference", "surfaces.md"),
];

test("drip_guide craft and apple resolve, as aliases and as rules/*", () => {
  for (const t of ["craft", "apple", "rules/craft", "rules/apple", "rules/craft-digest"]) {
    const g = readGuide(t);
    assert.ok(g && g.length > 500, `topic ${t} resolves`);
  }
  assert.equal(readGuide("craft"), readGuide("rules/craft"));
  assert.equal(readGuide("apple"), readGuide("rules/apple"));
  const topics = new Set(listGuides().map((g) => g.topic));
  for (const t of ["craft", "apple", "color/harmonies", "color/proportion", "layout/spacing", "polish/surfaces"]) assert.ok(topics.has(t), `listed: ${t}`);
});

test("the guides stay inside their byte budgets", () => {
  assert.ok(size("craft.md") <= 9 * 1024, `craft.md ${size("craft.md")}`);
  assert.ok(size("apple.md") <= 7 * 1024, `apple.md ${size("apple.md")}`);
  assert.ok(size("craft-digest.md") <= 1200, `craft-digest.md ${size("craft-digest.md")}`);
});

test("every craft/<id> named in the guides is a real check id", () => {
  const bad = [];
  for (const f of GUIDE_FILES)
    for (const m of text(f).matchAll(/craft\/([a-z][a-z-]*)/g))
      // `drip_guide color/...` style topics never start with "craft/"; only check ids matter here
      if (!CRAFT_IDS.has(m[1].replace(/-$/, "")) && !/^(craft)$/.test(m[1])) bad.push(`${path.relative(root, f)}: craft/${m[1]}`);
  assert.deepEqual(bad, []);
  const named = new Set();
  for (const f of GUIDE_FILES) for (const m of text(f).matchAll(/craft\/([a-z][a-z-]*)/g)) named.add(m[1]);
  for (const id of ["concentric", "accent-overuse", "padding-mismatch", "icon-weight", "target"]) assert.ok(named.has(id), `names ${id}`);
});

test("the proportion rule and the Apple principles are all there", () => {
  const craft = readGuide("craft");
  for (const s of ["60/30/10", "70/20/10", "80/15/5", "craft/accent-overuse", "craft/no-dominant"]) assert.ok(craft.includes(s), s);
  const apple = readGuide("apple");
  for (const s of ["Clarity", "Deference", "Depth", "inner = outer - padding", "44", "finish bar, not the look"]) assert.ok(apple.includes(s), s);
  assert.match(readGuide("color/proportion"), /dominant \d+% · secondary \d+% · accent \d+%/);
});

test("every drip-color reference is listed in its SKILL.md table", () => {
  const dir = path.join(root, "skills", "drip-color");
  const skill = fs.readFileSync(path.join(dir, "SKILL.md"), "utf8");
  for (const f of fs.readdirSync(path.join(dir, "reference")).filter((x) => x.endsWith(".md"))) assert.ok(skill.includes(`color/${f.slice(0, -3)}`), f);
  assert.ok(fs.readFileSync(path.join(root, "skills", "drip-layout", "SKILL.md"), "utf8").includes("layout/spacing"));
});

test("no known Apple HIG phrasing is copied", () => {
  // Phrases recalled from Apple's guidelines; paraphrase only, so none may appear verbatim.
  const HIG = [
    "art, typography, and graphics coexist",
    "content typically fills the entire screen",
    "translucency and blurring often hint at more content",
    "subtle visual cues and fluid motion",
    "legible at every size",
    "make sure the content clearly stands out",
    "use system-provided colors",
    "a person's attention should be on the content",
    "extend edge to edge",
    "prefer designs that adapt",
  ];
  for (const f of GUIDE_FILES) {
    const body = fs.readFileSync(f, "utf8").toLowerCase().replace(/\s+/g, " ");
    for (const p of HIG) assert.ok(!body.includes(p), `${path.basename(f)} contains "${p}"`);
  }
});

test("the fluid-interfaces reference resolves, is credited and licensed, and the budgets hold", () => {
  const g = readGuide("interaction/fluid-interfaces");
  assert.ok(g && g.includes("Adapted from emilkowalski/skills"), "topic resolves with its header");
  for (const s of ["0.998", "0.55", "damping 1.0", "setPointerCapture", "prefers-reduced-transparency"]) assert.ok(g.includes(s), s);
  const ref = path.join(root, "skills", "drip-interaction", "reference");
  assert.ok(fs.statSync(path.join(ref, "fluid-interfaces.md")).size <= 14 * 1024, "fluid-interfaces.md <= 14 KB");
  assert.match(fs.readFileSync(path.join(ref, "LICENSE-emil-skills"), "utf8"), /MIT License[\s\S]*Copyright \(c\) 2026 Emil Kowalski/);
  assert.match(fs.readFileSync(path.join(root, "CREDITS.md"), "utf8"), /emilkowalski\/skills\/tree\/main\/skills\/apple-design/);
  assert.ok(fs.readFileSync(path.join(root, "skills", "drip-interaction", "SKILL.md"), "utf8").includes("interaction/fluid-interfaces"));
  assert.ok(fs.readFileSync(path.join(root, "skills", "drip-interaction", "guide.md"), "utf8").includes("interaction/fluid-interfaces"));
  assert.ok(readGuide("apple").includes("drip_guide interaction/fluid-interfaces"));
  assert.ok(fs.readFileSync(path.join(rules, "craft-digest.md"), "utf8").includes("springs: damping 1.0, response 0.3-0.5 s; interruptible; transform/opacity only"));
  assert.ok(size("apple.md") <= 7 * 1024 && size("craft-digest.md") <= 1200);
});
