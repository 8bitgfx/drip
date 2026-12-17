// Consistency of the skill suite: every skill has its files, every reference file is listed,
// every tool a skill mentions exists, every `drip_guide <topic>` points at a real guide.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { listGuides, readGuide, scriptsHome } from "../src/core/guides.mjs";
import { CINETIC, EMIL_SKILLS, VENDORED_SKILLS, skillPicks } from "../src/core/skillpicks.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const skillsDir = path.join(root, "skills");
const srcDir = path.join(root, "mcp", "src");

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
}

const TOOLS = new Set(walk(srcDir).filter((f) => f.endsWith(".mjs")).flatMap((f) => [...fs.readFileSync(f, "utf8").matchAll(/registerTool\(\s*"([a-z_]+)"/g)].map((m) => m[1])));
const TOPICS = new Set(listGuides().map((g) => g.topic));
const TOOL_PREFIXES = /^(drip|refs|board|components|palette|fonts|icons|gradient|images|gen|keys|fitcheck|critic|logo|pack)_[a-z_]+$/;
// Vendored skills are kept as written, so Drip's own size and wording rules don't apply to them.
const isVendored = (f) => VENDORED_SKILLS.includes(path.relative(skillsDir, f).split(path.sep)[0]);
const skills = fs.readdirSync(skillsDir).filter((d) => fs.statSync(path.join(skillsDir, d)).isDirectory() && !VENDORED_SKILLS.includes(d));
const mdFiles = walk(skillsDir).concat(walk(path.join(root, "content", "rules")), walk(path.join(root, "commands")), walk(path.join(root, "agents")), walk(path.join(root, "content", "examples"))).filter((f) => f.endsWith(".md"));

test("there are 24+ skills, each with SKILL.md and guide.md", () => {
  assert.ok(skills.length >= 24, `skills: ${skills.join(", ")}`);
  for (const s of skills) {
    assert.ok(fs.existsSync(path.join(skillsDir, s, "SKILL.md")), `${s}/SKILL.md`);
    assert.ok(fs.existsSync(path.join(skillsDir, s, "guide.md")), `${s}/guide.md`);
  }
});

test("Emil's skills ship whole, licensed, quiet, and one drip_guide call away", () => {
  assert.equal(EMIL_SKILLS.length, 22);
  assert.match(fs.readFileSync(path.join(skillsDir, "LICENSE-emilkowalski"), "utf8"), /MIT License[\s\S]*Emil Kowalski/);
  assert.match(fs.readFileSync(path.join(root, "CREDITS.md"), "utf8"), /github\.com\/emilkowalski\/skills/);
  for (const s of EMIL_SKILLS) {
    const raw = fs.readFileSync(path.join(skillsDir, s, "SKILL.md"), "utf8");
    assert.match(raw, new RegExp(`^---\\r?\\nname: ${s}\\r?\\n`), s);
    assert.ok(TOPICS.has(s), `${s} is listed`);
    assert.ok(readGuide(s)?.length > 300 && !readGuide(s).startsWith("---"), `drip_guide ${s}`);
  }
});

test("Cinetic Studio ships whole, licensed, and only for films", () => {
  const dir = path.join(skillsDir, CINETIC);
  assert.match(fs.readFileSync(path.join(dir, "LICENSE.txt"), "utf8"), /MIT License[\s\S]*Leonxlnx/);
  assert.match(fs.readFileSync(path.join(root, "CREDITS.md"), "utf8"), /github\.com\/Leonxlnx\/cinetic/);
  for (const t of [CINETIC, ...["launch", "directing", "effects", "type-and-vfx", "tools"].map((x) => `${CINETIC}/${x}`)]) {
    assert.ok(TOPICS.has(t), `${t} is listed`);
    assert.ok(readGuide(t)?.length > 5000, `drip_guide ${t}`);
  }
  // Every file its guides link to is here.
  for (const f of walk(dir).filter((x) => x.endsWith(".md")))
    for (const m of fs.readFileSync(f, "utf8").matchAll(/\]\((?!https?:|#)([^)#\s]+)/g)) assert.ok(fs.existsSync(path.join(path.dirname(f), m[1])), `${path.basename(f)} -> ${m[1]}`);
  assert.equal(scriptsHome("cinetic-studio/effects"), dir);
  assert.equal(scriptsHome("animate"), null);
  for (const ui of ["pricing page for the app", "make the drawer animate smoothly", "a launch page with video"]) assert.ok(!skillPicks(ui, 10).some((p) => p.name === CINETIC), ui);
});

test("only the drip skill can start by itself", () => {
  for (const s of [...skills, ...VENDORED_SKILLS]) {
    const head = fs.readFileSync(path.join(skillsDir, s, "SKILL.md"), "utf8").split("---")[1];
    assert.equal(/disable-model-invocation:\s*true/.test(head), s !== "drip", s);
  }
});

test("SKILL.md frontmatter has name and a triggering description", () => {
  for (const s of skills) {
    const head = fs.readFileSync(path.join(skillsDir, s, "SKILL.md"), "utf8").split("---")[1] || "";
    assert.match(head, new RegExp(`name:\\s*${s}\\b`), `${s}: name`);
    assert.match(head, /description:\s*\S.{40,}/s, `${s}: description`);
  }
});

test("SKILL.md tells the agent to call drip_guide for its topic", () => {
  for (const s of skills.filter((x) => x !== "drip")) {
    const body = fs.readFileSync(path.join(skillsDir, s, "SKILL.md"), "utf8");
    assert.match(body, /drip_guide/, `${s} must point at drip_guide`);
  }
});

test("every reference file is listed in its guide", () => {
  for (const s of skills) {
    const refDir = path.join(skillsDir, s, "reference");
    if (!fs.existsSync(refDir)) continue;
    const body = fs.readFileSync(path.join(skillsDir, s, "guide.md"), "utf8");
    const topic = s === "drip" ? "loop" : s.replace(/^drip-/, "");
    for (const f of fs.readdirSync(refDir).filter((x) => x.endsWith(".md"))) assert.ok(body.includes(`${topic}/${f.slice(0, -3)}`), `${s}/guide.md must list ${topic}/${f.slice(0, -3)}`);
  }
});

// WS3: `drip_book` (WS3a) and the `effects` topic alias land with the Opus merge; until then the prose may name them.
const PENDING_TOOLS = new Set();
const PENDING_TOPICS = new Set();
const BUDGET_SKILLS_BYTES = 765_000; // the size reached in WS4a + 5%

test("every tool mentioned in skills, rules and commands exists", () => {
  const missing = [];
  for (const f of mdFiles)
    for (const m of fs.readFileSync(f, "utf8").matchAll(/`([a-z]+_[a-z_]+)`/g))
      if (TOOL_PREFIXES.test(m[1]) && !TOOLS.has(m[1]) && !PENDING_TOOLS.has(m[1])) missing.push(`${path.relative(root, f)}: ${m[1]}`);
  assert.deepEqual(missing, []);
});

test("every drip_guide topic mentioned exists", () => {
  const missing = []; // adopted/<name> is dynamic: the skills installed with skill_adopt
  for (const f of mdFiles)
    for (const m of fs.readFileSync(f, "utf8").matchAll(/drip_guide[`\s(]+(?:topic\s+)?`?([a-z0-9][a-z0-9/-]*)`?/g)) {
      const t = m[1].replace(/^drip-/, "");
      if (!["index", "with", "for", "topic", "is", "are", "and", "or", "to", "on", "first", "before"].includes(t) && !TOPICS.has(t) && !PENDING_TOPICS.has(t) && !/^adopted(\/|$)/.test(t)) missing.push(`${path.relative(root, f)}: ${t}`);
    }
  assert.deepEqual(missing, []);
});

// WS4: one home per topic, small enough to read, and it stays that way.
const topicOf = (s) => (s === "drip" ? "loop" : s.replace(/^drip-/, ""));

test("every reference file is listed in its SKILL.md table", () => {
  const missing = [];
  for (const s of skills) {
    const refDir = path.join(skillsDir, s, "reference");
    if (!fs.existsSync(refDir)) continue;
    const body = fs.readFileSync(path.join(skillsDir, s, "SKILL.md"), "utf8");
    for (const f of fs.readdirSync(refDir).filter((x) => x.endsWith(".md"))) if (!body.includes(`${topicOf(s)}/${f.slice(0, -3)}`)) missing.push(`${s}/SKILL.md: ${topicOf(s)}/${f.slice(0, -3)}`);
  }
  assert.deepEqual(missing, []);
});

test("every SKILL.md stays at 70 lines or fewer", () => {
  const long = skills.map((s) => [s, fs.readFileSync(path.join(skillsDir, s, "SKILL.md"), "utf8").split("\n").length]).filter(([, n]) => n > 70);
  assert.deepEqual(long, []);
});


test("every guide.md is 12 KB or smaller, genres 10 KB", () => {
  const big = [];
  for (const s of skills) {
    const n = fs.statSync(path.join(skillsDir, s, "guide.md")).size;
    if (n > 12_000) big.push(`${s}/guide.md: ${n}`);
  }
  const genres = fs.statSync(path.join(skillsDir, "drip-direction", "reference", "genres.md")).size;
  if (genres > 10_000) big.push(`direction/genres: ${genres}`);
  assert.deepEqual(big, []);
});

test("the markdown under skills/ does not creep back", () => {
  const total = walk(skillsDir).filter((f) => f.endsWith(".md") && !isVendored(f)).reduce((n, f) => n + fs.statSync(f).size, 0);
  assert.ok(total <= BUDGET_SKILLS_BYTES, `skills/ markdown is ${total} bytes; budget ${BUDGET_SKILLS_BYTES}. Cut words before adding any.`);
});

test("no prose mentions a deleted or merged topic", () => {
  const gone = [/drip_guide[`\s(]+`?motion\b(?!_)/, /\bmotion\/(easing|choreography|performance|recipes)\b/, /polish\/checklist/, /slop-tells-visual/, /\bdrip-motion\b/];
  const hits = [];
  for (const f of mdFiles) {
    const body = fs.readFileSync(f, "utf8");
    for (const re of gone) if (re.test(body)) hits.push(`${path.relative(root, f)}: ${re}`);
  }
  assert.deepEqual(hits, []);
  for (const gone of ["drip-motion", path.join("drip-polish", "reference", "checklist.md"), path.join("drip-fitcheck", "reference", "slop-tells-visual.md")]) assert.ok(!fs.existsSync(path.join(skillsDir, gone)), `${gone} was merged away`);
});
