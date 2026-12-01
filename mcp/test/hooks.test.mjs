// Hook behaviour: feed the scripts the same JSON Claude Code sends and check their decisions.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { newTask, saveState, loadState } from "../src/core/state.mjs";

const hooks = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "hooks");

function runHook(name, input, project) {
  const r = spawnSync(process.execPath, [path.join(hooks, name)], { input: JSON.stringify({ cwd: project, ...input }), env: { ...process.env, CLAUDE_PROJECT_DIR: project }, encoding: "utf8" });
  return r.stdout ? JSON.parse(r.stdout) : null;
}

function project({ strict = true } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "drip-hooks-"));
  fs.mkdirSync(path.join(dir, "src"));
  if (strict) {
    fs.mkdirSync(path.join(dir, ".drip"));
    fs.writeFileSync(path.join(dir, ".drip", "config.json"), JSON.stringify({ gates: { mode: "always" } }));
  }
  fs.writeFileSync(path.join(dir, "src", "Old.tsx"), "export const Old = () => <div className='p-4'>hi</div>;");
  return dir;
}

const deny = (r) => r?.hookSpecificOutput?.permissionDecision === "deny";

test("default (opt-in): without a Drip task the hooks stay out of the way", () => {
  const p = project({ strict: false });
  const file = path.join(p, "src/New.tsx");
  assert.equal(runHook("pre-write.mjs", { tool_name: "Write", tool_input: { file_path: file, content: "<div/>" } }, p), null);
  assert.equal(runHook("pre-write.mjs", { tool_name: "Edit", tool_input: { file_path: path.join(p, "src/Old.tsx"), old_string: "p-4", new_string: "className='p-8 bg-zinc-900'" } }, p), null);
  fs.writeFileSync(file, `<h1 className="from-purple-500 to-pink-500">Unlock</h1>`);
  assert.equal(runHook("post-write.mjs", { tool_name: "Write", tool_input: { file_path: file, content: "x" } }, p), null);
  assert.equal(runHook("prompt.mjs", { prompt: "redesign the pricing page" }, p), null);
  assert.equal(runHook("session-start.mjs", {}, p), null);
  assert.equal(runHook("stop.mjs", {}, p), null);
});

test("default (opt-in): once a task is started, the gate applies", () => {
  const p = project({ strict: false });
  saveState({ version: 1, task: newTask({ title: "pricing", size: "full", surface: "landing", guides: ["loop"] }), history: [] }, p);
  assert.ok(deny(runHook("pre-write.mjs", { tool_name: "Write", tool_input: { file_path: path.join(p, "src/P.tsx"), content: "<div/>" } }, p)));
});

test("strict: new UI file without a task is blocked", () => {
  const p = project();
  assert.ok(deny(runHook("pre-write.mjs", { tool_name: "Write", tool_input: { file_path: path.join(p, "src/New.tsx"), content: "<div/>" } }, p)));
});

test("non-UI files are never blocked", () => {
  const p = project();
  assert.equal(runHook("pre-write.mjs", { tool_name: "Write", tool_input: { file_path: path.join(p, "src/util.ts"), content: "x" } }, p), null);
});

test("logic-only edit to a UI file without a task is allowed", () => {
  const p = project();
  assert.equal(runHook("pre-write.mjs", { tool_name: "Edit", tool_input: { file_path: path.join(p, "src/Old.tsx"), old_string: "hi", new_string: "count + 1" } }, p), null);
});

test("strict: visual edit without a task is blocked", () => {
  const p = project();
  assert.ok(deny(runHook("pre-write.mjs", { tool_name: "Edit", tool_input: { file_path: path.join(p, "src/Old.tsx"), old_string: "p-4", new_string: "className='p-8 bg-zinc-900'" } }, p)));
});

test("full task blocks until guides, references and direction are done", () => {
  const p = project();
  const task = newTask({ title: "pricing", size: "full", surface: "landing", guides: ["rules/hard-rules", "loop"] });
  saveState({ version: 1, task, history: [] }, p);
  const r = runHook("pre-write.mjs", { tool_name: "Write", tool_input: { file_path: path.join(p, "src/Pricing.tsx"), content: "<div/>" } }, p);
  assert.ok(deny(r));
  assert.match(r.hookSpecificOutput.permissionDecisionReason, /guides[\s\S]*references[\s\S]*direction/);
  task.guidesRead = ["rules/hard-rules", "loop"];
  task.brief = { what: "pricing", audience: "devs", job: "pick a plan", feel: ["precise"], ambition: "bold" };
  task.refs.viewed = ["a", "b", "c", "d", "e", "f"].map((x) => `dribbble:${x}`);
  task.refs.studied = task.refs.viewed.map((key, i) => ({ key, designer: `designer${i % 3}`, onSurface: false }));
  task.board = { id: "b", items: 9, directions: 2, chosen: "Terminal Calm" };
  task.critic.records.push({ kind: "directions", verdict: "pass", summary: "ok", at: new Date().toISOString() });
  task.guidesRead = ["rules/hard-rules", "loop"];
  saveState({ version: 1, task, history: [] }, p);
  const printOnly = runHook("pre-write.mjs", { tool_name: "Write", tool_input: { file_path: path.join(p, "src/Pricing.tsx"), content: "<div/>" } }, p);
  assert.ok(deny(printOnly), "6 studies of posters and books must not unlock a landing page");
  assert.match(printOnly.hookSpecificOutput.permissionDecisionReason, /real examples/);
  task.refs.studied = task.refs.studied.map((x, i) => ({ ...x, onSurface: i < 4 }));
  saveState({ version: 1, task, history: [] }, p);
  const tasteOnly = runHook("pre-write.mjs", { tool_name: "Write", tool_input: { file_path: path.join(p, "src/Pricing.tsx"), content: "<div/>" } }, p);
  assert.ok(deny(tasteOnly), "a landing page needs competitors and the same kind of page, not only style");
  assert.match(tasteOnly.hookSpecificOutput.permissionDecisionReason, /competitor references/);
  const noBook = runHook("pre-write.mjs", { tool_name: "Write", tool_input: { file_path: path.join(p, "src/Pricing.tsx"), content: "<div/>" } }, p);
  assert.match(noBook.hookSpecificOutput.permissionDecisionReason, /book: drip_book/, "no Book, no UI");
  task.book = { path: "BOOK.md", muse: "saul-bass", signature: "a diagonal cut", at: new Date().toISOString() };
  task.refs.studied.push({ key: "site:linear.app", role: "competitor", designer: "linear.app", onSurface: true }, { key: "site:height.app", role: "competitor", designer: "height.app", onSurface: true });
  task.refs.studied.push({ key: "site:stripe.com", role: "page", designer: "stripe.com", onSurface: true }, { key: "site:vercel.com", role: "page", designer: "vercel.com", onSurface: true });
  task.toolUse = { components_find: 1, images_search: 1 }; // the parts' sources were searched
  task.critic.records = [];
  task.board = { id: "b", items: 9, directions: 2, chosen: "Terminal Calm" };
  task.critic.records.push({ kind: "directions", verdict: "pass", summary: "ok", at: new Date().toISOString() });
  saveState({ version: 1, task, history: [] }, p);
  const noPlan = runHook("pre-write.mjs", { tool_name: "Write", tool_input: { file_path: path.join(p, "src/Pricing.tsx"), content: "<div/>" } }, p);
  assert.ok(deny(noPlan), "sections need a plan that names their borrowed move and picture");
  assert.match(noPlan.hookSpecificOutput.permissionDecisionReason, /board_plan/);
  task.plan = { page: "landing", at: new Date().toISOString(), sections: [] };
  saveState({ version: 1, task, history: [] }, p);
  assert.equal(runHook("pre-write.mjs", { tool_name: "Write", tool_input: { file_path: path.join(p, "src/Pricing.tsx"), content: "<div/>" } }, p), null);
});

test("post-write records the change and reports slop", () => {
  const p = project();
  saveState({ version: 1, task: { ...newTask({ title: "t", size: "quick", surface: "other", guides: [] }) }, history: [] }, p);
  const file = path.join(p, "src/Hero.tsx");
  fs.writeFileSync(file, `<h1 className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">Unlock seamless growth</h1>`);
  const r = runHook("post-write.mjs", { tool_name: "Write", tool_input: { file_path: file, content: "x" } }, p);
  assert.match(r.hookSpecificOutput.additionalContext, /ai-gradient/);
  assert.equal(loadState(p).task.uiWrites.length, 1);
});

test("stop is blocked after UI changes until a fit check, then gives up after 2 in a turn", () => {
  const p = project();
  const task = newTask({ title: "t", size: "full", surface: "landing", guides: [] });
  task.lastUiWriteAt = new Date().toISOString();
  task.uiWrites = [{ file: "src/A.tsx", at: task.lastUiWriteAt }];
  saveState({ version: 1, task, history: [] }, p);
  for (let i = 0; i < 2; i++) assert.equal(runHook("stop.mjs", {}, p)?.decision, "block");
  const gaveUp = runHook("stop.mjs", {}, p);
  assert.ok(!gaveUp?.decision, "the turn may end: never stuck");
  assert.match(gaveUp.systemMessage, /ended unchecked/, "but the user is told");
  assert.equal(loadState(p).task.endedUnchecked.length, 1);
  assert.equal(runHook("stop.mjs", {}, p), null, "and once: the count never resets within the turn");
  assert.equal(loadState(p).task.endedUnchecked.length, 1);
  // A new prompt is a new turn.
  runHook("prompt.mjs", { prompt: "carry on" }, p);
  assert.equal(runHook("stop.mjs", {}, p)?.decision, "block");
  const t2 = loadState(p).task;
  t2.fitcheck.doneAt = new Date(Date.now() + 1000).toISOString();
  saveState({ version: 1, task: t2, history: [] }, p);
  const r = runHook("stop.mjs", {}, p);
  assert.equal(r?.decision, "block", "fit check alone isn't enough on a full loop: the critic must pass the build");
  assert.match(r.reason, /critic/);
  t2.critic.records.push({ kind: "build", verdict: "pass", summary: "ok", at: new Date(Date.now() + 2000).toISOString() });
  saveState({ version: 1, task: t2, history: [] }, p);
  assert.equal(runHook("stop.mjs", {}, p), null);
});

test("strict: prompt hook nudges design prompts only", () => {
  const p = project();
  assert.match(runHook("prompt.mjs", { prompt: "redesign the pricing page" }, p).hookSpecificOutput.additionalContext, /drip_start/);
  assert.equal(runHook("prompt.mjs", { prompt: "fix the failing unit test in the parser" }, p), null);
});

test("two sessions in one folder never see or change each other's task", () => {
  const p = project({ strict: false });
  const t = newTask({ title: "README polish", size: "full", surface: "landing", guides: ["loop"] });
  t.ownerSession = "session-A";
  t.ownerPid = process.pid; // a live process
  fs.mkdirSync(path.join(p, ".drip"), { recursive: true });
  fs.writeFileSync(path.join(p, ".drip", "state.json"), JSON.stringify({ version: 2, tasks: { [t.id]: t }, sessions: { "session-A": t.id }, history: [] }));
  const write = { tool_name: "Write", tool_input: { file_path: path.join(p, "src/P.tsx"), content: "<div/>" } };
  assert.ok(deny(runHook("pre-write.mjs", { session_id: "session-A", ...write }, p)), "the owner is gated by its task");
  assert.equal(runHook("pre-write.mjs", { session_id: "session-B", ...write }, p), null, "another session is not");
  const ss = runHook("session-start.mjs", { session_id: "session-B" }, p);
  assert.match(ss.hookSpecificOutput.additionalContext, /README polish.*they are theirs/s);
  assert.doesNotMatch(ss.hookSpecificOutput.additionalContext, /still open/);
  // B's hooks record nothing into A's task.
  runHook("post-write.mjs", { session_id: "session-B", ...write }, p);
  const raw = JSON.parse(fs.readFileSync(path.join(p, ".drip", "state.json"), "utf8"));
  assert.equal(raw.tasks[t.id].uiWrites.length, 0);
});

test("a task whose session is gone is not picked up by the next session: it is silent, and only its own session is told", () => {
  const p = project({ strict: false });
  const t = newTask({ title: "old", size: "full", surface: "landing", guides: ["loop"] });
  t.ownerSession = "gone";
  t.touchedAt = Date.now() - 7 * 3600e3; // expired (6 h)
  fs.mkdirSync(path.join(p, ".drip"), { recursive: true });
  fs.writeFileSync(path.join(p, ".drip", "state.json"), JSON.stringify({ version: 2, tasks: { [t.id]: t }, sessions: { gone: t.id }, history: [] }));
  assert.equal(runHook("session-start.mjs", { session_id: "new" }, p), null, "another session hears nothing");
  const write = { tool_name: "Write", tool_input: { file_path: path.join(p, "src/P.tsx"), content: "<div/>" } };
  assert.equal(runHook("pre-write.mjs", { session_id: "new", ...write }, p), null);
  const own = runHook("session-start.mjs", { session_id: "gone" }, p);
  assert.match(own.hookSpecificOutput.additionalContext, /Your design task "old" from 7 h ago is still open: drip_status to continue, or drip_end\(\{abandon:true\}\)/);
  assert.equal(runHook("pre-write.mjs", { session_id: "gone", ...write }, p), null, "and an expired task gates nothing, even for its own session");
});

test("a v1 state file still loads", () => {
  const p = project({ strict: false });
  fs.mkdirSync(path.join(p, ".drip"), { recursive: true });
  const t = newTask({ title: "legacy", size: "quick", surface: "app", guides: [] });
  t.ownerSession = "drip-test-session"; // nothing is adopted: the task has to be this session's
  fs.writeFileSync(path.join(p, ".drip", "state.json"), JSON.stringify({ version: 1, task: t, history: [] }));
  assert.equal(loadState(p).task.title, "legacy");
});

test("stop lets the turn end when the agent is waiting on the user (a plan to approve), and speaks of films as films", () => {
  const p = project();
  const task = newTask({ title: "film", size: "full", surface: "other", guides: ["video"], mode: "motion" });
  task.lastUiWriteAt = new Date().toISOString();
  task.uiWrites = [{ file: "film/index.html", at: task.lastUiWriteAt }];
  saveState({ version: 1, task, history: [] }, p);
  const waiting = "I'm waiting on your OK for the film plan (prompt, slop page, paint wipe, logo) before I build anything. Say go, or tell me what to change.";
  assert.equal(runHook("stop.mjs", { last_assistant_message: waiting }, p), null);
  assert.equal(runHook("stop.mjs", { last_assistant_message: "Which of the two directions do you want?" }, p), null);
  // From the transcript when the host doesn't pass the message.
  const tr = path.join(p, "t.jsonl");
  fs.writeFileSync(tr, [JSON.stringify({ type: "user", message: { content: "make a trailer" } }), JSON.stringify({ type: "assistant", message: { content: [{ type: "text", text: waiting }] } })].join("\n"));
  assert.equal(runHook("stop.mjs", { transcript_path: tr }, p), null);
  const r = runHook("stop.mjs", { last_assistant_message: "Done: the film is built." }, p);
  assert.equal(r?.decision, "block");
  assert.match(r.reason, /changed the film .*frame and speed check/);
  assert.doesNotMatch(r.reason, /fit check/);
});

// ---- 0.14 WS1: quiet, session-scoped hooks ----

const SID = "drip-test-session"; // test/env.mjs: the session every test (and every hook it spawns) runs as
const HOURS = 3600e3;
const seedState = (p, task, sessions = {}, extra = {}) => {
  fs.mkdirSync(path.join(p, ".drip"), { recursive: true });
  fs.writeFileSync(path.join(p, ".drip", "state.json"), JSON.stringify({ version: 2, tasks: { [task.id]: task }, sessions, history: [], ...extra }));
};
const readState = (p) => JSON.parse(fs.readFileSync(path.join(p, ".drip", "state.json"), "utf8"));
const taskOf = (p) => Object.values(readState(p).tasks)[0];
const ownTask = (over = {}) => ({ ...newTask({ title: "pricing", size: "full", surface: "landing", guides: ["loop"] }), ownerSession: SID, ...over });
const writeTo = (p) => ({ tool_name: "Write", tool_input: { file_path: path.join(p, "src/P.tsx"), content: "<div/>" } });
const filmEvents = (p, t) =>
  fs
    .readFileSync(path.join(p, ".drip", "film", t.id, "events.jsonl"), "utf8")
    .trim()
    .split("\n")
    .map((l) => JSON.parse(l));

test("WS1: a task with no owner is never adopted, by any hook; the session that started it is gated", () => {
  const p = project({ strict: false });
  const t = ownTask();
  delete t.ownerSession;
  seedState(p, t);
  for (const session_id of [SID, "someone-else"]) {
    assert.equal(runHook("pre-write.mjs", { session_id, ...writeTo(p) }, p), null);
    assert.equal(runHook("stop.mjs", { session_id }, p), null);
    assert.equal(runHook("prompt.mjs", { session_id, prompt: "redesign the page" }, p), null);
    assert.equal(runHook("session-start.mjs", { session_id }, p), null);
  }
  seedState(p, { ...t, ownerSession: SID }, { [SID]: t.id });
  assert.ok(deny(runHook("pre-write.mjs", { session_id: SID, ...writeTo(p) }, p)));
});

test("WS1: an expired task (6 h untouched) is silent: no gate, no record, no stop block, no prompt nudge", () => {
  const p = project({ strict: false });
  const at = new Date().toISOString();
  const t = ownTask({ touchedAt: Date.now() - 7 * HOURS, lastUiWriteAt: at, uiWrites: [{ file: "src/A.tsx", at }] });
  seedState(p, t, { [SID]: t.id });
  assert.equal(runHook("pre-write.mjs", { session_id: SID, ...writeTo(p) }, p), null);
  assert.equal(runHook("pre-shell.mjs", { session_id: SID, tool_name: "Bash", tool_input: { command: "echo x > src/a.css" } }, p), null);
  assert.equal(runHook("stop.mjs", { session_id: SID }, p), null);
  assert.equal(runHook("prompt.mjs", { session_id: SID, prompt: "make the pricing page better" }, p), null);
  fs.writeFileSync(path.join(p, "src", "P.tsx"), '<div className="p-4 bg-red-500" />');
  assert.equal(runHook("post-write.mjs", { session_id: SID, ...writeTo(p) }, p), null);
  assert.equal(taskOf(p).uiWrites.length, 1, "nothing recorded");
  // Touched again, the same task gates and blocks.
  seedState(p, { ...t, touchedAt: Date.now() }, { [SID]: t.id });
  assert.equal(runHook("stop.mjs", { session_id: SID }, p)?.decision, "block");
});

test("WS1: a subagent that isn't Drip's is not gated and records nothing; Drip's own agents and the main agent are", () => {
  const p = project({ strict: false });
  const t = ownTask();
  seedState(p, t, { [SID]: t.id });
  const w = writeTo(p);
  assert.equal(runHook("pre-write.mjs", { session_id: SID, agent_type: "general-purpose", agent_id: "g1", ...w }, p), null);
  assert.ok(deny(runHook("pre-write.mjs", { session_id: SID, agent_type: "drip:builder", agent_id: "b1", ...w }, p)));
  assert.ok(deny(runHook("pre-write.mjs", { session_id: SID, ...w }, p)));
  const sh = { tool_name: "Bash", tool_input: { command: "echo x > src/a.css" } };
  assert.equal(runHook("pre-shell.mjs", { session_id: SID, agent_type: "Explore", ...sh }, p), null);
  assert.ok(deny(runHook("pre-shell.mjs", { session_id: SID, ...sh }, p)));
  // It records nothing: not a launch, not a write.
  runHook("agent-start.mjs", { session_id: SID, agent_type: "general-purpose", tool_name: "Agent", tool_input: { subagent_type: "drip:critic" } }, p);
  assert.equal((taskOf(p).agents || []).length, 0);
  fs.writeFileSync(path.join(p, "src", "P.tsx"), '<div className="p-4 bg-red-500" />');
  runHook("post-write.mjs", { session_id: SID, agent_type: "general-purpose", ...w }, p);
  assert.equal(taskOf(p).uiWrites.length, 0);
});

test("WS1: the shell may write UI once the loop has nothing missing (the Stop hook folds it in); until then it may not", () => {
  const p = project({ strict: false });
  const t = ownTask();
  seedState(p, t, { [SID]: t.id });
  const sh = { tool_name: "Bash", tool_input: { command: "echo x > src/a.css" } };
  assert.ok(deny(runHook("pre-shell.mjs", { session_id: SID, ...sh }, p)));
  const done = ownTask({ size: "quick", requiredGuides: [] });
  seedState(p, done, { [SID]: done.id });
  assert.equal(runHook("pre-shell.mjs", { session_id: SID, ...sh }, p), null);
});

test("WS1: the Stop hook respects stop_hook_active and blocks at most twice per turn", () => {
  const p = project({ strict: false });
  const at = new Date().toISOString();
  const t = ownTask({ lastUiWriteAt: at, uiWrites: [{ file: "src/A.tsx", at }], turnAt: 1000 });
  seedState(p, t, { [SID]: t.id });
  assert.equal(runHook("stop.mjs", { session_id: SID, stop_hook_active: true }, p), null);
  assert.equal(taskOf(p).stopBlocks || 0, 0, "a continuation we caused is not counted");
  assert.equal(runHook("stop.mjs", { session_id: SID }, p)?.decision, "block");
  assert.equal(runHook("stop.mjs", { session_id: SID }, p)?.decision, "block");
  assert.match(runHook("stop.mjs", { session_id: SID }, p).systemMessage, /ended unchecked/);
  for (let i = 0; i < 3; i++) assert.equal(runHook("stop.mjs", { session_id: SID }, p), null, "never resets within the turn");
  // Another session's Stop is not this task's business.
  seedState(p, { ...taskOf(p), stopBlocks: 0, endedUncheckedTurn: undefined }, { [SID]: t.id });
  assert.equal(runHook("stop.mjs", { session_id: "another" }, p), null);
});

test("WS1: rework needs the user's design words besides the rework word: a code review is not a redesign; a round with no UI lets go", () => {
  const p = project({ strict: false });
  const t = ownTask({ uiWrites: [{ file: "src/A.tsx" }] });
  seedState(p, t, { [SID]: t.id });
  const said = (prompt) => runHook("prompt.mjs", { session_id: SID, prompt }, p);
  assert.doesNotMatch(said("this error handling is ugly").hookSpecificOutput.additionalContext, /NEW ROUND/);
  assert.equal(taskOf(p).rework, undefined);
  assert.match(said("the pricing page is ugly, redo it").hookSpecificOutput.additionalContext, /NEW ROUND/);
  assert.ok(taskOf(p).rework?.at > 0);
  said("thanks"); // a turn went by and no UI was written
  assert.equal(taskOf(p).rework, undefined);
});

test("WS1: a prompt sends the checklist only for a task in use; an idle one gets one line, once", () => {
  const p = project({ strict: false });
  const t = ownTask({ title: "quiet one", touchedAt: Date.now(), activeAt: Date.now() - 40 * 60e3 });
  seedState(p, t, { [SID]: t.id });
  const said = (prompt) => runHook("prompt.mjs", { session_id: SID, prompt }, p);
  assert.equal(said("hello").hookSpecificOutput.additionalContext, '[Drip] A design task is open ("quiet one"). Ignore this unless the request is design work.');
  assert.equal(said("and another thing"), null, "once per session");
  const recent = Date.now() - 60e3;
  seedState(p, { ...taskOf(p), activeAt: recent }, { [SID]: t.id });
  assert.match(said("carry on").hookSpecificOutput.additionalContext, /Active design task/);
  assert.equal(taskOf(p).activeAt, recent, "a prompt alone isn't work on the task: it doesn't keep it fresh");
});

test("WS1: looksVisual needs two different visual signals; #123 is an issue, not a colour", async () => {
  const { looksVisual, isLogicOnly } = await import("../../hooks/lib.mjs");
  assert.ok(!looksVisual({ new_string: "see #123 and PR #4567 for the colour" }));
  assert.ok(!looksVisual({ content: "// fixes #123" }));
  assert.ok(!looksVisual({ new_string: "const c = '#ff0000';" }), "one signal is not enough");
  assert.ok(!looksVisual({ content: "https://x.dev/page#abcdef" }), "a URL fragment is not a colour");
  assert.ok(!looksVisual({ content: 'return <div className="card" />;' }));
  assert.ok(looksVisual({ new_string: "<div className='p-4'>" }), "class + utility");
  assert.ok(looksVisual({ new_string: "a { color: #ff0000 }" }));
  assert.ok(looksVisual({ new_string: "p { margin: 0; background: var(--bg) }" }));
  assert.ok(isLogicOnly({ content: "export const useCount = () => useState(0);" }));
  assert.ok(!isLogicOnly({ content: "<div/>" }));
  const p = project({ strict: false });
  const t = ownTask();
  seedState(p, t, { [SID]: t.id });
  const edit = (new_string) => ({ session_id: SID, tool_name: "Edit", tool_input: { file_path: path.join(p, "src/Old.tsx"), old_string: "hi", new_string } });
  assert.equal(runHook("pre-write.mjs", edit("hi, see #123"), p), null);
  assert.equal(runHook("pre-write.mjs", { session_id: SID, tool_name: "Write", tool_input: { file_path: path.join(p, "src/useThing.tsx"), content: "export const useThing = () => 1;" } }, p), null, "a logic-only file is created freely");
  assert.ok(deny(runHook("pre-write.mjs", edit('<b className="p-8 bg-black">hi</b>'), p)));
  assert.ok(deny(runHook("pre-write.mjs", { session_id: SID, ...writeTo(p) }, p)), "new markup is still gated");
});

test("WS1: the .drip bookkeeping guard applies only while a live task is open", () => {
  const p = project({ strict: false });
  const edit = { session_id: SID, tool_name: "Write", tool_input: { file_path: path.join(p, ".drip", "state.json"), content: "{}" } };
  assert.equal(runHook("pre-write.mjs", edit, p), null, "no task: a reset by hand is the user's business");
  const t = ownTask();
  seedState(p, t, { [SID]: t.id });
  assert.ok(deny(runHook("pre-write.mjs", edit, p)));
  assert.match(runHook("pre-write.mjs", edit, p).hookSpecificOutput.permissionDecisionReason, /abandon/);
});

test("WS1: the hooks record a round for each user prompt, and the old and changed lines of each write, for the film", () => {
  const p = project({ strict: false });
  const t = ownTask({ size: "quick", requiredGuides: [] });
  seedState(p, t, { [SID]: t.id });
  const said = (prompt) => runHook("prompt.mjs", { session_id: SID, prompt }, p);
  said("make the hero bolder");
  said("now the footer");
  said("<task-notification><result>done</result></task-notification>"); // a builder's report is not a round
  const rounds = filmEvents(p, t).filter((e) => e.kind === "round");
  assert.deepEqual(rounds.map((r) => [r.n, r.label]), [[2, "make the hero bolder"], [3, "now the footer"]]);
  assert.ok(rounds.every((r) => r.ms >= 0));

  const file = path.join(p, "src", "App.tsx");
  const base = [
    "export default function App() {",
    "  return (",
    "    <main>",
    '      <header id="top-nav">nav</header>',
    '      <section id="hero"><h1 className="p-4 text-4xl">Hello</h1></section>',
    '      <section id="pricing"><p className="p-2">Plans</p></section>',
    '      <footer id="footer"><p className="p-2">bye</p></footer>',
    "    </main>",
    "  );",
    "}",
  ];
  fs.writeFileSync(file, base.join("\n"));
  const write = (content, extra = {}) => {
    const call = { session_id: SID, tool_name: "Write", tool_input: { file_path: file, content }, ...extra };
    assert.equal(runHook("pre-write.mjs", call, p), null);
    fs.writeFileSync(file, content);
    runHook("post-write.mjs", call, p);
    return filmEvents(p, t).filter((e) => e.kind === "write").at(-1);
  };
  // A full-file Write that changes only the hero line: one line each way, hints from that line alone.
  const hero = write(base.map((l) => l.replace("Hello", "A bolder hello")).join("\n"));
  assert.deepEqual(hero.changes, { added: 1, removed: 1, rewrite: false });
  assert.deepEqual(hero.hints, ["hero"]);
  // A Edit: the tool's own patch says what changed.
  const call = { session_id: SID, tool_name: "Edit", tool_input: { file_path: file, old_string: "Plans", new_string: "Plans and prices" }, tool_response: { structuredPatch: [{ lines: [" ctx", '-      <section id="pricing"><p className="p-2">Plans</p></section>', '+      <section id="pricing"><p className="p-2">Plans and prices</p></section>'] }] } };
  runHook("pre-write.mjs", call, p);
  runHook("post-write.mjs", call, p);
  const edit = filmEvents(p, t).filter((e) => e.kind === "write").at(-1);
  assert.deepEqual(edit.changes, { added: 1, removed: 1, rewrite: false });
  assert.deepEqual(edit.hints, ["pricing"]);
  // A real rewrite is called one.
  const rebuilt = write(["export default function App() {", "  return <div id=\"all-new\" className=\"p-8 bg-black\">new</div>;", "}"].join("\n"));
  assert.equal(rebuilt.changes.rewrite, true);
  // The stash is gone once it was used.
  assert.ok(!fs.existsSync(path.join(p, ".drip", "film", t.id, "pre")) || fs.readdirSync(path.join(p, ".drip", "film", t.id, "pre")).length === 0);
});

test("WS1: hooks warn once per session when they and the server run different versions", () => {
  const p = project({ strict: false });
  const t = ownTask({ activeAt: Date.now() });
  seedState(p, t, { [SID]: t.id }, { serverVersion: "0.0.1" });
  const said = () => runHook("prompt.mjs", { session_id: SID, prompt: "go on" }, p);
  assert.match(said().hookSpecificOutput.additionalContext, /\[Drip\] Hooks \(\d+\.\d+\.\d+\) and server \(0\.0\.1\) differ: reinstall Drip\./);
  assert.doesNotMatch(said().hookSpecificOutput.additionalContext, /differ: reinstall/);
});

test("WS1: a hook works in the folder its session's drip_start recorded, whatever its own project variable says", () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "drip-sessions-"));
  const p1 = project({ strict: false });
  const p2 = project({ strict: false });
  const t = ownTask();
  seedState(p1, t, { [SID]: t.id });
  const run = (extraEnv) => {
    const input = { session_id: SID, cwd: p2, ...writeTo(p1) };
    const r = spawnSync(process.execPath, [path.join(hooks, "pre-write.mjs")], { input: JSON.stringify(input), env: { ...process.env, CLAUDE_PROJECT_DIR: p2, DRIP_HOME: home, ...extraEnv }, encoding: "utf8" });
    return r.stdout ? JSON.parse(r.stdout) : null;
  };
  assert.equal(run(), null, "without the record it works in the folder it was given, which has no task");
  fs.mkdirSync(path.join(home, "sessions"), { recursive: true });
  fs.writeFileSync(path.join(home, "sessions", `${SID}.json`), JSON.stringify({ project: p1, taskId: t.id, at: Date.now() }));
  assert.ok(deny(run()));
  fs.writeFileSync(path.join(home, "sessions", `${SID}.json`), JSON.stringify({ project: p1, taskId: t.id, at: Date.now() - 7 * HOURS }));
  assert.equal(run(), null, "a record older than the task TTL is dead");
  assert.ok(!fs.existsSync(path.join(home, "sessions", `${SID}.json`)), "and removed");
});

test("WS1: SubagentStart gives a launch its agent id; SubagentStop finishes exactly that agent and nothing when no id matches", () => {
  const p = project({ strict: false });
  const t = ownTask();
  seedState(p, t, { [SID]: t.id });
  const launch = (type) => runHook("agent-start.mjs", { session_id: SID, tool_name: "Agent", tool_use_id: `tu-${type}`, tool_input: { subagent_type: type } }, p);
  launch("drip:critic");
  launch("drip:builder");
  runHook("agent-start.mjs", { session_id: SID, hook_event_name: "SubagentStart", agent_id: "a-critic", agent_type: "drip:critic" }, p);
  runHook("agent-start.mjs", { session_id: SID, hook_event_name: "SubagentStart", agent_id: "a-builder", agent_type: "drip:builder" }, p);
  assert.deepEqual(taskOf(p).agents.map((a) => [a.type, a.id]), [["drip:critic", "a-critic"], ["drip:builder", "a-builder"]]);
  runHook("agent-stop.mjs", { session_id: SID, agent_id: "unknown", agent_type: "drip:critic" }, p);
  assert.equal(taskOf(p).agents.length, 2, "an id that matches nothing removes nothing");
  runHook("agent-stop.mjs", { session_id: SID, agent_id: "a-builder", agent_type: "drip:builder" }, p);
  assert.deepEqual(taskOf(p).agents.map((a) => a.id), ["a-critic"]);
});
