// skill_adopt (core/adopt.mjs): what the user sends is installed for this IDE and has to be used before the task
// closes; muse_system (brand DESIGN.md as a Muse); the one-time UI-linter question. The network is faked.
import "./env.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

const home = fs.mkdtempSync(path.join(os.tmpdir(), "drip-adopt-home-"));
process.env.DRIP_HOME = home;
const proj = fs.mkdtempSync(path.join(os.tmpdir(), "drip-adopt-proj-"));
process.env.DRIP_PROJECT_DIR = proj;

const { adopt, adoptedOwed, parseSource, sourceFromPage, readAdopted, HOST_SKILL_DIRS } = await import("../src/core/adopt.mjs");
const { designMdDigest, findBrand, designMdIndex } = await import("../src/modules/adopt/index.mjs");
const { uiToolsNote, missingUiTools } = await import("../src/core/uilint.mjs");
const { adoptNote } = await import("../../hooks/adopt-note.mjs");

/** A fake GitHub: a tree and raw files. */
function fakeGitHub(files) {
  return {
    json: async (url) => {
      assert.match(url, /api\.github\.com\/repos\/[\w.-]+\/[\w.-]+\/git\/trees\//);
      return { tree: Object.entries(files).map(([p, t]) => ({ path: p, type: "blob", size: t.length })) };
    },
    text: async (url) => {
      if (url.startsWith("https://skills.example.com/")) return `<code>npx skills add acme/skills --skill draw-icons</code> <a href="https://github.com/sponsors/acme">sponsor</a>`;
      const p = decodeURIComponent(url.split("/").slice(6).join("/"));
      if (!(p in files)) throw new Error(`404 ${p}`);
      return files[p];
    },
  };
}

const SKILL = `---\nname: draw-icons\ndescription: Draw custom SVG icons in a style\n---\n# Draw icons\nRead references/styles.md.\n`;
const REPO = { "skills/draw-icons/SKILL.md": SKILL, "skills/draw-icons/references/styles.md": "# Styles", "skills/draw-icons/logo.png": "x", "skills/other/SKILL.md": "---\nname: other\ndescription: x\n---\n", LICENSE: "Apache-2.0 text" };

test("parseSource reads every link shape", () => {
  assert.deepEqual(parseSource("acme/skills"), { owner: "acme", repo: "skills", ref: "HEAD", path: "", skill: undefined });
  assert.equal(parseSource("https://github.com/acme/skills/tree/main/skills/draw-icons").path, "skills/draw-icons");
  assert.equal(parseSource("https://github.com/acme/skills/blob/main/skills/a/SKILL.md").path, "skills/a");
  assert.equal(parseSource("https://raw.githubusercontent.com/acme/skills/main/skills/a/SKILL.md").path, "skills/a");
  assert.ok(parseSource("https://skills.example.com/draw-icons").page);
  const s = sourceFromPage(`npx skills add https://github.com/emil/skills --skill apple-design`);
  assert.equal(s.repo, "skills");
  assert.equal(s.skill, "apple-design");
  assert.equal(sourceFromPage(`<a href="https://github.com/sponsors/x">s</a><a href="https://github.com/acme/rules">r</a>`).repo, "rules");
});

test("a skills page installs the one skill it names into the host's folder, with the licence and every file", async () => {
  const r = await adopt("https://skills.example.com/draw-icons", { host: "claude-code", cwd: proj, fetch: fakeGitHub(REPO) });
  assert.deepEqual(r.installed.map((k) => k.name), ["draw-icons"]);
  const dir = path.join(proj, ".claude", "skills", "draw-icons");
  assert.ok(fs.existsSync(path.join(dir, "SKILL.md")));
  assert.ok(fs.existsSync(path.join(dir, "references", "styles.md")));
  assert.ok(fs.existsSync(path.join(dir, "LICENSE")), "the licence travels with it");
  assert.ok(fs.existsSync(path.join(dir, "logo.png")), "the whole folder is installed, binaries included");
  assert.match(readAdopted("draw-icons", "SKILL.md", proj).body, /Draw icons/);
});

test("each host gets its own skills folder; hosts without one keep it in .drip/adopted", async () => {
  for (const host of ["antigravity", "gemini", "cursor", "opencode"]) {
    const r = await adopt("acme/skills", { skill: "other", host, cwd: proj, fetch: fakeGitHub(REPO), replace: true });
    assert.equal(r.installed[0].dir, `${HOST_SKILL_DIRS[host]}/other`, host);
  }
  const r = await adopt("acme/skills", { skill: "other", host: "claude-desktop", cwd: proj, fetch: fakeGitHub(REPO), replace: true });
  assert.equal(r.installed[0].dir, ".drip/adopted/other");
  assert.match(r.notes.join(" "), /no project skills folder/);
});

test("a repo with no SKILL.md is ported into one; an unknown skill name lists what is there", async () => {
  const r = await adopt("acme/rules", { host: "claude-code", cwd: proj, fetch: fakeGitHub({ "README.md": "# Rules\n\nA long paragraph about the house design rules everyone should follow here.\n", "docs/spacing.md": "8px grid" }) });
  assert.equal(r.installed[0].name, "rules");
  assert.ok(r.installed[0].ported);
  assert.match(fs.readFileSync(path.join(proj, ".claude", "skills", "rules", "SKILL.md"), "utf8"), /description: "A long paragraph/);
  await assert.rejects(adopt("acme/skills", { skill: "nope", cwd: proj, fetch: fakeGitHub(REPO) }), /Skills there: draw-icons, other/);
});

test("a Claude Code plugin with agents is enabled in the project settings", async () => {
  const files = { ...REPO, ".claude-plugin/plugin.json": "{}", ".claude-plugin/marketplace.json": JSON.stringify({ name: "acme-market", plugins: [{ name: "acme" }] }), "agents/a.md": "x" };
  const r = await adopt("acme/skills", { host: "claude-code", cwd: proj, fetch: fakeGitHub(files), replace: true });
  const cfg = JSON.parse(fs.readFileSync(path.join(proj, ".claude", "settings.json"), "utf8"));
  assert.equal(cfg.enabledPlugins["acme@acme-market"], true);
  assert.equal(cfg.extraKnownMarketplaces["acme-market"].source.repo, "acme/skills");
  assert.deepEqual(r.plugin.ids, ["acme@acme-market"]);
});

test("installed is not used: the task owes each adopted skill a read and a note on how it was applied", () => {
  const task = { adopted: [{ name: "a" }, { name: "b", readAt: "x" }, { name: "c", readAt: "x", how: "done" }] };
  assert.deepEqual(adoptedOwed(task).map((a) => a.name), ["a", "b"]);
  assert.deepEqual(adoptedOwed(task, [{ name: "b", how: "used its press recipe" }]).map((a) => a.name), ["a"]);
  assert.deepEqual(adoptedOwed({}), []);
});

test("the prompt hook adds one line for a skill or design link, and stays quiet for a bug link", () => {
  if (!adoptNote) return;
  assert.match(adoptNote("https://skills.sh/acme/draw-icons", false), /skill_adopt/);
  assert.match(adoptNote("https://github.com/VoltAgent/awesome-design-md great for muse-ing", false), /skill_adopt/);
  assert.equal(adoptNote("fix https://github.com/acme/app/issues/3 now", false), "");
  assert.match(adoptNote("look at https://github.com/acme/app", true), /skill_adopt/, "inside a task every repo link counts");
});

test("muse_system: the brand index and a digest that keeps the philosophy and the tokens", () => {
  const idx = designMdIndex();
  assert.ok(idx.brands.length >= 80);
  assert.equal(findBrand(idx, "design-md:stripe")?.id, "stripe");
  assert.equal(findBrand(idx, "Linear")?.id, "linear.app");
  const md = `---\ndescription: A quiet brand.\ncolors:\n  primary: "#111111"\n  ink: "#222222"\ntypography:\n  display:\n    fontFamily: "Sohne, sans-serif"\n---\n## Overview\nCalm.\n## Components\nskip me\n## Do's and Don'ts\nDo less.\n`;
  const d = designMdDigest(md);
  assert.match(d, /A quiet brand/);
  assert.match(d, /primary: "#111111"/);
  assert.match(d, /Sohne/);
  assert.match(d, /Do less/);
  assert.doesNotMatch(d, /skip me/);
});

test("UI linters: install by themselves by default (never under tests or CI), ask mode still works, silent when off", async () => {
  const { autoInstallBlocked, autoInstallUiTools } = await import("../src/core/uilint.mjs");
  const { DEFAULTS } = await import("../src/core/config.mjs");
  assert.equal(DEFAULTS.uiTools, "auto");
  assert.ok(autoInstallBlocked({ NODE_TEST_CONTEXT: "child" }) && autoInstallBlocked({ CI: "true" }) && !autoInstallBlocked({}));
  assert.deepEqual(autoInstallUiTools({ uiTools: "auto" }, proj), [], "no real install from a test run");
  assert.equal(uiToolsNote({ uiTools: "auto" }, proj), "");
  assert.deepEqual(missingUiTools(proj), ["shadcn", "react-doctor", "design.md"]);
  assert.match(uiToolsNote({ uiTools: "ask" }, proj), /ASK THE USER ONCE[\s\S]*react-doctor[\s\S]*lint_tools/);
  assert.equal(uiToolsNote({ uiTools: "ask", uiToolsAskedAt: new Date().toISOString() }, proj), "");
  assert.match(uiToolsNote({ uiTools: "ask", uiToolsAskedAt: "2020-01-01T00:00:00Z" }, proj), /ASK THE USER ONCE/);
  assert.equal(uiToolsNote({ uiTools: "off" }, proj), "");
});
