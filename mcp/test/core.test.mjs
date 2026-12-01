// Offline unit tests for the pure parts: colour maths, lint rules, Dribbble parsing, gates.
import assert from "node:assert/strict";
import test from "node:test";
import { contrast, hexToOklch, oklchToHex, ramp } from "../src/modules/assets/color.mjs";
import { lintText, loadRules } from "../src/modules/fitcheck/lint.mjs";
import { parseCards } from "../src/modules/refs/dribbble.mjs";
import { meshGradient } from "../src/modules/assets/gradient.mjs";
import { missingBeforeUi, needsFitcheck, newTask } from "../src/core/state.mjs";
import { DEFAULTS } from "../src/core/config.mjs";

test("hex <-> oklch round trip", () => {
  for (const hex of ["#E8452C", "#16140F", "#3DDC84", "#FFFFFF", "#000000"]) assert.equal(oklchToHex(hexToOklch(hex)), hex);
});

test("contrast matches WCAG reference values", () => {
  assert.equal(contrast("#000000", "#FFFFFF").toFixed(1), "21.0");
  assert.ok(Math.abs(contrast("#767676", "#FFFFFF") - 4.54) < 0.02);
});

test("ramps are 11 steps, light to dark, in gamut", () => {
  const r = ramp("#E8452C");
  assert.equal(r.length, 11);
  const l = r.map((s) => hexToOklch(s.hex).l);
  for (let i = 1; i < l.length; i++) assert.ok(l[i] < l[i - 1]);
  for (const s of r) assert.match(s.hex, /^#[0-9A-F]{6}$/);
});

test("lint catches slop and respects 'unless' and 'min'", () => {
  const rules = loadRules();
  const ids = (src) => lintText(src, rules).map((i) => i.id);
  assert.ok(ids(`<h1 className="from-purple-500 to-pink-500">Unlock seamless growth 🚀</h1>`).includes("ai-gradient"));
  assert.ok(ids(`<h1>Unlock seamless growth</h1>`).includes("slop-words"));
  assert.ok(ids(`<button className="outline-none">x</button>`).includes("outline-none"));
  assert.ok(!ids(`<button className="outline-none focus-visible:ring-2">x</button>`).includes("outline-none"));
  assert.ok(!ids(`<p className="backdrop-blur">x</p>`).includes("glass-everywhere"));
});

test("Dribbble listing parser reads a card", () => {
  const html = `<li id="screenshot-123" data-thumbnail-id="123" class="shot-thumbnail">
    <img data-src="https://cdn.dribbble.com/userupload/1/file/still-abc.png?format=webp&amp;resize=400x300" />
    <a class="shot-thumbnail-link" href="/shots/123-Cool-Dashboard"><span class="accessibility-text">View Cool Dashboard</span></a>
    <div class="shot-title">Cool Dashboard</div>
    <div class="user-information"><a class="url" href="/studio"><span class="display-name">Studio &amp; Co</span></a></div>
    <span data-shot-like-count>1.2k</span><span class="js-shot-views-count x">45k</span></li>`;
  const [c] = parseCards(html);
  assert.equal(c.id, "123");
  assert.equal(c.title, "Cool Dashboard");
  assert.equal(c.designer, "Studio & Co");
  assert.equal(c.designerUrl, "studio");
  assert.equal(c.image, "https://cdn.dribbble.com/userupload/1/file/still-abc.png");
  assert.equal(c.likes, "1.2k");
  assert.equal(c.views, "45k");
});

test("mesh gradient is deterministic per seed", () => {
  const a = meshGradient({ colors: ["#E8452C", "#F4B860"], seed: 3 });
  assert.equal(a.css, meshGradient({ colors: ["#E8452C", "#F4B860"], seed: 3 }).css);
  assert.notEqual(a.css, meshGradient({ colors: ["#E8452C", "#F4B860"], seed: 4 }).css);
  assert.match(a.svg, /^<svg/);
});

test("page audit: measured blockers for tiny text, too many sizes, overflow", async () => {
  const { judgeAudit } = await import("../src/core/cdp.mjs");
  const bad = { width: 390, scrollWidth: 412, overflowX: true, offenders: ["div.stack 412px"], fontSizes: [[12, 186], [15, 95], [13, 68], [17, 48], [16, 38], [14, 31], [36, 27], [28, 23], [24, 9]], families: [["Martian Mono", 423], ["Bricolage Grotesque", 139]], words: 562, smallShare: 0.45, gaps: [[3000, 4200]], media: 0, bodyText: 12 };
  const j = judgeAudit(bad);
  assert.ok(j.blockers.some((b) => /overflow/.test(b)));
  assert.ok(j.blockers.some((b) => /text sizes/.test(b)));
  assert.ok(j.blockers.some((b) => /under 14px/.test(b)));
  assert.ok(j.blockers.some((b) => /monospace/.test(b)));
  assert.ok(j.blockers.some((b) => /paragraph is 12px/.test(b)));
  // An app screen is judged more loosely: mono and small body are warnings, not blockers.
  assert.ok(!judgeAudit(bad, { persuade: false }).blockers.some((b) => /monospace/.test(b)));
  const hero = { h1w: 1100, h1Visible: true, pic: { w: 0, h: 0 }, emptyBelow: 80, actions: 1 };
  const good = { width: 1440, vh: 900, scrollWidth: 1440, overflowX: false, offenders: [], fontSizes: [[18, 400], [127, 6], [56, 20], [26, 40], [14, 30]], families: [["Söhne", 400], ["Tiempos", 90]], words: 490, smallShare: 0.06, gaps: [], media: 4, bodyText: 18, h1: 127, h2: 56, hero, sections: [{ id: "a", pic: true }, { id: "b", pic: false }, { id: "c", pic: true }], empty: [0.1, 0.3, 0.2] };
  assert.deepEqual(judgeAudit(good).blockers, []);
});

test("hero gate: small h1, small picture and empty bottom block; page checks are skipped", async () => {
  const { judgeAudit, displayPx } = await import("../src/core/cdp.mjs");
  assert.ok(Math.abs(displayPx(1440) - 127) < 2 && Math.abs(displayPx(390) - 48.5) < 1);
  const small = { width: 1440, vh: 900, overflowX: false, fontSizes: [[12, 900]], families: [["A", 9], ["B", 9], ["C", 9]], words: 900, smallShare: 0.9, gaps: [], media: 0, h1: 70, hero: { h1w: 500, h1Visible: true, pic: { w: 400, h: 300 }, emptyBelow: 300, actions: 1 } };
  const j = judgeAudit(small, { hero: true });
  assert.ok(j.blockers.some((b) => /h1 is 70px/.test(b)));
  assert.ok(j.blockers.some((b) => /hero is small/.test(b)));
  assert.ok(j.blockers.some((b) => /300px of nothing/.test(b)));
  assert.ok(!j.blockers.some((b) => /under 14px|families/.test(b)));
  const page = judgeAudit({ ...small, h1: 130, hero: { ...small.hero, pic: { w: 700, h: 700 }, emptyBelow: 40 }, sections: [{ id: "x", pic: false }, { id: "y", pic: false }], empty: [0.2, 0.7] });
  assert.ok(page.blockers.some((b) => /two sections without a picture/.test(b)));
  assert.ok(page.blockers.some((b) => /more than half empty/.test(b)));
});

test("gates: quick tasks need only guides; skip opens everything", () => {
  const t = newTask({ title: "x", size: "quick", surface: "other", guides: ["polish"] });
  assert.equal(missingBeforeUi(t, DEFAULTS).length, 1);
  t.guidesRead = ["polish"];
  assert.equal(missingBeforeUi(t, DEFAULTS).length, 0);
  t.lastUiWriteAt = new Date().toISOString();
  assert.ok(needsFitcheck(t, DEFAULTS));
  t.skipped = "user said skip";
  assert.ok(!needsFitcheck(t, DEFAULTS));
});

// ---- 0.14 WS1: sessions, liveness, one writer at a time ----
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as st from "../src/core/state.mjs";
import * as pathsMod from "../src/core/paths.mjs";
import * as ev from "../src/core/evidence.mjs";
import { DRIP_TOOL_RE } from "../src/core/registry.mjs";

const SID = "drip-test-session"; // test/env.mjs
process.env.DRIP_HOME = fs.mkdtempSync(path.join(os.tmpdir(), "drip-ws1-home-")); // session records and redirects go here, never to ~/.drip
const wsTmp = (p) => fs.mkdtempSync(path.join(os.tmpdir(), `drip-ws1-${p}-`));
const wsSeed = (dir, tasks, sessions = {}) => {
  fs.mkdirSync(path.join(dir, ".drip"), { recursive: true });
  fs.writeFileSync(path.join(dir, ".drip", "state.json"), JSON.stringify({ version: 2, tasks: Object.fromEntries(tasks.map((t) => [t.id, t])), sessions, history: [] }));
};
let wsN = 0;
const wsTask = (over = {}) => ({ ...st.newTask({ title: "t", size: "full", surface: "landing", guides: [] }), id: `ws${++wsN}`, ...over });
const wsRaw = (dir) => JSON.parse(fs.readFileSync(path.join(dir, ".drip", "state.json"), "utf8"));

test("WS1: nothing is adopted: an ownerless task and another session's task are nobody's; DRIP_TASK names one explicitly", () => {
  const dir = wsTmp("adopt");
  const free = wsTask();
  const theirs = wsTask({ ownerSession: "someone-else", touchedAt: Date.now() - 30 * 60e3 });
  wsSeed(dir, [free, theirs], { "someone-else": theirs.id });
  assert.equal(st.loadState(dir).task, null, "a lone ownerless task is not picked up (the old free.length === 1 fallback)");
  assert.deepEqual(st.orphanTasks(dir).map((t) => t.id), [theirs.id], "an ended session's task can be resumed, only when asked");
  process.env.DRIP_TASK = free.id;
  try {
    assert.equal(st.loadState(dir).task?.id, free.id, "no session of its own: the task DRIP_TASK names");
  } finally {
    delete process.env.DRIP_TASK;
  }
  const own = wsTask({ ownerSession: SID });
  wsSeed(dir, [free, own], { [SID]: own.id });
  assert.equal(st.loadState(dir).task?.id, own.id);
});

test("WS1: liveTask is touchedAt against the TTL (6 h, config.taskTtlMs), not whether a pid still runs", () => {
  const now = Date.now();
  assert.ok(st.liveTask({ touchedAt: now - 5 * 3600e3 }));
  assert.ok(!st.liveTask({ touchedAt: now - 7 * 3600e3 }));
  assert.ok(st.liveTask({ touchedAt: new Date(now - 60e3).toISOString() }), "older state files hold an ISO string");
  assert.ok(!st.liveTask({ touchedAt: now - 3600e3 }, { taskTtlMs: 1800e3 }), "the TTL is a setting");
  assert.ok(st.liveTask({ startedAt: new Date().toISOString() }), "no touchedAt yet: the start counts");
  assert.ok(!st.liveTask(null));
  // A dead pid doesn't make a fresh task an orphan, and a live pid doesn't keep an old one alive (pid reuse).
  const dir = wsTmp("pid");
  const fresh = wsTask({ ownerSession: "s-fresh", ownerPid: 999999 });
  const stale = wsTask({ ownerSession: "s-stale", ownerPid: process.pid, touchedAt: now - 20 * 60e3 });
  wsSeed(dir, [fresh, stale], { "s-fresh": fresh.id, "s-stale": stale.id });
  assert.deepEqual(st.otherTasks(dir).map((t) => t.id), [fresh.id]);
  assert.deepEqual(st.orphanTasks(dir).map((t) => t.id), [stale.id]);
});

test("WS1: tasks untouched for 7 days are pruned on every write, bindSession and updateState included", () => {
  const dir = wsTmp("prune");
  const mine = wsTask({ ownerSession: SID });
  const dead = wsTask({ ownerSession: "dead", touchedAt: Date.now() - 8 * 864e5 });
  const old = wsTask({ ownerSession: "old", touchedAt: Date.now() - 2 * 864e5 });
  wsSeed(dir, [mine, dead, old], { [SID]: mine.id, dead: dead.id, old: old.id });
  st.updateState((s) => {
    s.task.title = "touched";
  }, dir);
  const raw = wsRaw(dir);
  assert.deepEqual(Object.keys(raw.tasks).sort(), [mine.id, old.id].sort());
  assert.equal(raw.sessions.dead, undefined, "and its session entry");
  const dead2 = wsTask({ ownerSession: "dead2", touchedAt: Date.now() - 9 * 864e5 });
  wsSeed(dir, [mine, dead2], { [SID]: mine.id, dead2: dead2.id });
  st.bindSession("another", mine.id, dir);
  assert.deepEqual(Object.keys(wsRaw(dir).tasks), [mine.id]);
});

test("WS1: every state write by the owning session refreshes touchedAt; turn bookkeeping (touch: false) and other sessions' tasks don't", () => {
  const dir = wsTmp("touch");
  const mine = wsTask({ ownerSession: SID, touchedAt: Date.now() - 3 * 3600e3, activeAt: Date.now() - 3 * 3600e3 });
  wsSeed(dir, [mine], { [SID]: mine.id });
  st.updateState((s) => (s.task.x = 1), dir, { touch: false });
  assert.ok(Date.now() - wsRaw(dir).tasks[mine.id].touchedAt > 2.9 * 3600e3);
  st.updateState((s) => (s.task.x = 2), dir);
  const t = wsRaw(dir).tasks[mine.id];
  assert.ok(Date.now() - t.touchedAt < 5000 && Date.now() - t.activeAt < 5000);
  // The heartbeat keeps a live task alive but never revives an expired one.
  wsSeed(dir, [{ ...mine, touchedAt: Date.now() - 7 * 3600e3 }], { [SID]: mine.id });
  assert.equal(st.heartbeat(dir), false);
  assert.ok(Date.now() - wsRaw(dir).tasks[mine.id].touchedAt > 6.9 * 3600e3);
  wsSeed(dir, [{ ...mine, touchedAt: Date.now() - 3 * 3600e3 }], { [SID]: mine.id });
  assert.equal(st.heartbeat(dir), true);
  assert.ok(Date.now() - wsRaw(dir).tasks[mine.id].touchedAt < 5000);
  assert.equal(st.touchTask(dir, { revive: true }), true);
});

test("WS1: ten writers at once lose no write (state.json is read-modify-written under a lock)", async () => {
  const dir = wsTmp("lock");
  const mine = wsTask({ ownerSession: SID });
  wsSeed(dir, [mine], { [SID]: mine.id });
  const child = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures", "state-writer.mjs");
  const runs = Array.from({ length: 10 }, (_, i) => new Promise((resolve, reject) => {
    const c = spawn(process.execPath, [child, dir, `w${i}`, "5"], { env: { ...process.env, CLAUDE_PROJECT_DIR: dir }, stdio: ["ignore", "pipe", "pipe"] });
    let err = "";
    c.stderr.on("data", (d) => (err += d));
    c.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(err))));
  }));
  await Promise.all(runs);
  const marks = wsRaw(dir).tasks[mine.id].marks;
  assert.equal(marks.length, 50, "10 writers x 5 writes");
  assert.equal(new Set(marks).size, 50);
});

test("WS1: finishAgent removes the agent with that id and nothing when none matches (the old i < 0 ? 0 : i dropped the wrong one)", () => {
  const dir = wsTmp("agents");
  const at = new Date().toISOString();
  const t = wsTask({ ownerSession: SID, agents: [{ id: "a", type: "drip:critic", at }, { id: "b", type: "drip:critic", at }, { id: null, type: "drip:scout", at }] });
  wsSeed(dir, [t], { [SID]: t.id });
  st.finishAgent("zzz", dir);
  assert.equal(st.loadState(dir).task.agents.length, 3);
  st.finishAgent("b", dir);
  assert.deepEqual(st.loadState(dir).task.agents.map((a) => a.id), ["a", null]);
  st.finishAgent(null, dir);
  assert.equal(st.loadState(dir).task.agents.length, 2, "no id, no type: nothing");
  st.finishAgent(null, dir, "drip:scout"); // a host that never sent the agent's id: found by type among the id-less
  assert.deepEqual(st.loadState(dir).task.agents.map((a) => a.id), ["a"]);
});

test("WS1: listTasks and discardTask: only an expired task, or your own, can be removed", () => {
  const dir = wsTmp("list");
  const mine = wsTask({ ownerSession: SID });
  const live = wsTask({ ownerSession: "other-live" });
  const dead = wsTask({ ownerSession: "other-dead", touchedAt: Date.now() - 7 * 3600e3 });
  wsSeed(dir, [mine, live, dead], { [SID]: mine.id, "other-live": live.id, "other-dead": dead.id });
  const rows = st.listTasks(dir);
  assert.deepEqual(rows.map((r) => [r.id, r.live, r.mine]), [[mine.id, true, true], [live.id, true, false], [dead.id, false, false]]);
  assert.equal(st.discardTask(live.id, dir).ok, false);
  assert.equal(st.discardTask(dead.id, dir).ok, true);
  assert.equal(st.discardTask("nope", dir).ok, false);
  assert.equal(st.discardTask(mine.id, dir).ok, true);
  assert.deepEqual(Object.keys(wsRaw(dir).tasks), [live.id]);
});

test("WS1: isUiFile skips files outside the project, and README.md unless the task is a README task", () => {
  const dir = wsTmp("ui");
  assert.ok(st.isUiFile(path.join(dir, "src", "A.tsx"), dir));
  assert.ok(st.isUiFile("src/A.tsx", dir), "relative to the project");
  assert.ok(!st.isUiFile(path.join(dir, "..", "elsewhere", "A.tsx"), dir), "outside the project folder");
  assert.ok(!st.isUiFile(path.join(os.tmpdir(), "other-project", "a.css"), dir));
  assert.ok(!st.isUiFile(path.join(dir, "README.md"), dir));
  assert.ok(!st.isUiFile(path.join(dir, "README.md"), dir, { surface: "landing" }));
  assert.ok(st.isUiFile(path.join(dir, "README.md"), dir, { surface: "readme" }));
  assert.ok(!st.isUiFile(path.join(dir, "node_modules", "x", "a.css"), dir));
});

test("WS1: the Stop hook's reconcile looks only in the task's own folders, at files changed since the task began", () => {
  const dir = wsTmp("roots");
  fs.mkdirSync(path.join(dir, "site"), { recursive: true });
  fs.mkdirSync(path.join(dir, "other"), { recursive: true });
  fs.writeFileSync(path.join(dir, "site", "index.html"), "<h1>x</h1>");
  fs.writeFileSync(path.join(dir, "other", "app.css"), "a{}");
  const t = wsTask({ ownerSession: SID, startedAt: new Date().toISOString() });
  wsSeed(dir, [t], { [SID]: t.id });
  ev.takeSnapshot(st.loadState(dir).task, dir);
  assert.deepEqual(JSON.parse(fs.readFileSync(ev.snapshotFile(t.id, dir), "utf8")).roots.sort(), ["other", "site"]);
  // roots follow the snapshot: a folder with no UI file at drip_start is outside it
  fs.mkdirSync(path.join(dir, "later"), { recursive: true });
  fs.writeFileSync(path.join(dir, "later", "new.css"), "b{}");
  fs.writeFileSync(path.join(dir, "site", "index.html"), "<h1>changed</h1>");
  assert.deepEqual(st.reconcileWorkspace(dir, { quick: true }).map((u) => u.file), ["site/index.html"]);
  // the full check (drip_end) sees everything that changed
  const t2 = st.loadState(dir).task;
  assert.ok(t2.uiWrites.some((w) => w.file === "site/index.html"));
  assert.ok(ev.uiFilesIn(dir, undefined, { max: 1, stat: {} }).length <= 1, "a file cap");
  const stat = {};
  ev.uiFilesIn(dir, undefined, { max: 1, stat });
  assert.equal(stat.truncated, true);
  assert.ok(!ev.uiFilesIn(dir, undefined, { readme: false }).includes("README.md"));
});

test("WS1: drip_start's session record is written for the server's session and removed when the task ends", () => {
  const home = wsTmp("home");
  const dir = wsTmp("sessrec");
  const prev = process.env.DRIP_HOME;
  process.env.DRIP_HOME = home;
  try {
    st.setIdentity({ server: true });
    st.updateState((s) => {
      s.task = wsTask({ title: "recorded" });
    }, dir);
    const file = path.join(home, "sessions", `${SID}.json`);
    const rec = JSON.parse(fs.readFileSync(file, "utf8"));
    assert.equal(rec.project, pathsMod.projectDir(dir));
    assert.equal(rec.taskId, st.loadState(dir).task.id);
    assert.equal(pathsMod.readSessionFile(SID).taskId, rec.taskId);
    st.updateState((s) => {
      s.task = null;
    }, dir);
    assert.ok(!fs.existsSync(file), "drip_end removes it");
  } finally {
    st.setIdentity({ server: false });
    if (prev === undefined) delete process.env.DRIP_HOME;
    else process.env.DRIP_HOME = prev;
  }
});

test("WS1: a workspace redirect nobody renewed within the TTL expires", async () => {
  const home = wsTmp("wshome");
  const prev = process.env.DRIP_HOME;
  process.env.DRIP_HOME = home;
  try {
    const from = wsTmp("from");
    const to = wsTmp("to");
    pathsMod.setWorkspaceSession("ws-session");
    pathsMod.setWorkspace(from, to);
    assert.equal(pathsMod.workspaceFor(from), to);
    const file = path.join(home, "workspaces.json");
    const map = JSON.parse(fs.readFileSync(file, "utf8"));
    for (const e of Object.values(map)) for (const v of Object.values(e.sessions)) v.at = new Date(Date.now() - 7 * 3600e3).toISOString();
    fs.writeFileSync(file, JSON.stringify(map));
    await new Promise((r) => setTimeout(r, 1600)); // the reader caches for 1.5 s
    assert.equal(pathsMod.workspaceFor(from), null);
  } finally {
    pathsMod.setWorkspaceSession(SID);
    if (prev === undefined) delete process.env.DRIP_HOME;
    else process.env.DRIP_HOME = prev;
  }
});

test("WS1: one regex for the Drip tool prefix, in hooks.json and in code", () => {
  for (const name of ["mcp__plugin_drip_drip__drip_start", "mcp__drip__drip_start", "mcp__plugin_drip_drip__fitcheck_shot"]) assert.ok(DRIP_TOOL_RE.test(name), name);
  assert.ok(!DRIP_TOOL_RE.test("mcp__other__drip_start"));
  assert.equal("mcp__plugin_drip_drip__drip_end".replace(DRIP_TOOL_RE, ""), "drip_end");
  const hooksJson = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "hooks", "hooks.json"), "utf8"));
  const matchers = Object.values(hooksJson.hooks).flat().map((g) => g.matcher).filter((m) => /drip/.test(m || ""));
  assert.equal(matchers.length, 3, "claims, bind, film");
  for (const m of matchers) assert.ok(m.startsWith("mcp__(plugin_)?drip(_drip)?__"), m);
  for (const [tool, re] of [["drip_skip", matchers[0]], ["drip_start", matchers[1]], ["fitcheck_shot", matchers[2]]])
    for (const prefix of ["mcp__plugin_drip_drip__", "mcp__drip__"]) assert.ok(new RegExp(re).test(prefix + tool), `${re} vs ${prefix}${tool}`);
});
