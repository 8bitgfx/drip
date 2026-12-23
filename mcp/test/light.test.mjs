// Drip as people install it: no hooks, nothing refused, a short start, one look. The older tests run in strict mode (env.mjs).
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

for (const k of ["DRIP_STRICT", "DRIP_LOOP", "DRIP_TOOLS"]) delete process.env[k];
process.env.DRIP_HOME = fs.mkdtempSync(path.join(os.tmpdir(), "drip-light-home-"));
const project = fs.mkdtempSync(path.join(os.tmpdir(), "drip-light-"));
process.env.CLAUDE_PROJECT_DIR = project;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

const { criticOn, loadConfig } = await import("../src/core/config.mjs");
const { nextStep } = await import("../src/modules/workflow/index.mjs");

const state = await import("../src/core/state.mjs");
const { collectTools } = await import("../src/core/registry.mjs");
const { skillPicks, EMIL_SKILLS } = await import("../src/core/skillpicks.mjs");
const { rankLogos } = await import("../src/modules/assets/icons.mjs");
const tools = collectTools();
const call = async (name, args = {}) => {
  const r = await tools.get(name).handler(args);
  return { text: r.content.map((c) => c.text || "").join("\n"), error: !!r.isError };
};
const head = (t) => t.split("=================== GUIDE")[0];

test("the defaults: nothing enforced, no builders, no critic, no film tool", () => {
  const c = loadConfig(project);
  assert.equal(c.gates.enforce, false);
  assert.equal(c.gates.fastCritic, false);
  assert.equal(c.swarm, false);
  assert.ok(!tools.has("drip_film"));
});

test("the plugin registers no hooks on any host", () => {
  assert.ok(!fs.existsSync(path.join(root, "hooks")));
  const found = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) walk(f);
      else if (/^hooks\.json$/.test(e.name) || (e.name.endsWith(".json") && /"hooks"\s*:/.test(fs.readFileSync(f, "utf8")))) found.push(path.relative(root, f));
    }
  };
  walk(path.join(root, "hosts"));
  walk(path.join(root, ".claude-plugin"));
  assert.deepEqual(found, []);
});

test("a full request starts short, and nothing is missing before UI", async () => {
  const r = await call("drip_start", { task: "a screen in our app that shows what each agent is doing" });
  assert.equal(r.error, false);
  assert.match(head(r.text), /Nothing is enforced/);
  assert.ok(head(r.text).length < 4000, `start text is ${head(r.text).length} characters`);
  assert.ok(r.text.length < 20_000, `with guides ${r.text.length}`);
  assert.deepEqual(state.missingBeforeUi(state.loadState().task, loadConfig(project)), []);
});

test("product UI screens get the product UI rules, landing pages do not", async () => {
  const app = await call("drip_start", { task: "a settings screen for our web app" });
  assert.match(app.text, /# Product UI rules/);
  assert.match(app.text, /One filled primary button per view/);
  const landing = await call("drip_start", { task: "a landing page for a coffee roaster" });
  assert.doesNotMatch(landing.text, /# Product UI rules/);
  await call("drip_end");
});

test("a tweak gets a few lines and no guides", async () => {
  for (const task of ["make the save button a bit bigger", "make the save button 2px wider", "fix the padding on the card", "move the toggle to the right"]) {
    const r = await call("drip_start", { task });
    assert.ok(r.text.length < 2500, `${task}: ${r.text.length} characters`);
  }
});

test("drip_end closes with unchecked edits and says so instead of refusing", async () => {
  await call("drip_start", { task: "settings page for the app" });
  fs.writeFileSync(path.join(project, "index.html"), "<h1 class='p-4'>Settings</h1>");
  const r = await call("drip_end");
  assert.equal(r.error, false, r.text);
  assert.equal(state.loadState().task, null);
});

test("fitcheck_done, build_prepare and critic_record never need a gate opened first", async () => {
  await call("drip_start", { task: "pricing page for the app" });
  const done = await call("fitcheck_done", { scores: { hierarchy: 4, layout: 4, type: 4, color: 4, imagery: 4, polish: 4, copy: 4, fidelity: 4 }, verdict: "pass", fixes: [] });
  assert.doesNotMatch(done.text, /Blocked|not allowed/i);
  const build = await call("build_prepare", { section: "plans", spec: "three plans side by side, the middle one first", files: ["index.html"] });
  assert.equal(build.error, false, build.text);
  await call("drip_end");
});

test("the critic is off: no default step asks for it", async () => {
  const c = loadConfig(project);
  assert.equal(criticOn(c), false);
  const task = Object.assign(state.newTask({ title: "settings screen", size: "full", surface: "other", guides: [], mode: "design" }), { loop: "full", brief: { what: "x" }, system: true, uiWrites: ["a"] });
  const art = Object.assign(state.newTask({ title: "spot art", size: "quick", surface: "brand", guides: [], mode: "art" }), { book: { muse: "x" }, toolUse: { art_sheet: 1, art_lint: 1 } });
  assert.doesNotMatch(nextStep(art, c), /critic/i);
  assert.match(nextStep(art, { ...c, gates: { ...c.gates, fastCritic: true } }), /critic_prepare/);
  assert.equal(state.needsCritic({ ...task, lastUiWriteAt: 1 }, { ...c, gates: { ...c.gates, enforce: true } }), false, "not even in Strict mode");
});

test("the request picks one or two of Emil's skills, or none", () => {
  const names = (t) => skillPicks(t).map((p) => p.name);
  assert.deepEqual(names("the list jumps when images load"), ["fix-layout-shift"]);
  assert.ok(names("make the drawer smoother to drag").includes("gestures"));
  assert.ok(names("it should feel more like apple").includes("apple-design"));
  assert.deepEqual(names("pricing page for a bakery"), []);
  for (const p of skillPicks("smooth staggered drag on ios with toasts", 10)) assert.ok(EMIL_SKILLS.includes(p.name));
});

test("real logos: the named brand first, in colour, and no lookalikes", () => {
  const names = ["claude", "claude-color", "claude-text", "claudecode", "openai", "gemini-color", "gemini"];
  assert.equal(rankLogos(names, "claude")[0], "claude-color");
  assert.equal(rankLogos(names, "gemini")[0], "gemini-color");
  assert.deepEqual(rankLogos(names, "openai"), ["openai"]);
  assert.deepEqual(rankLogos(names, "zzz"), []);
});
