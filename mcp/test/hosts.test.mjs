// Host adapters: install / uninstall against temp HOME folders, hook adapters with sample payloads, generated packages.
// Nothing here touches the real machine. No host software is started; every host is "built, not verified in the real app".
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { adaptText } from "../src/hosts/adapt.mjs";
import { MANIFEST_KEYS } from "../src/hosts/antigravity.mjs";
import * as hosts from "../src/hosts/index.mjs";
import { packMcpb, packPlugin, renderTemplates } from "../build-hosts.mjs";
import { readZip, zipDir } from "../src/hosts/zip.mjs";
import { newTask, saveState, loadState, setIdentity } from "../src/core/state.mjs";

setIdentity({ session: "drip-test-session" }); // these tests play the hosts; never the Claude session that runs them

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..", "..");
const tmp = (p) => fs.mkdtempSync(path.join(os.tmpdir(), `drip-hosts-${p}-`));
const read = (f) => fs.readFileSync(f, "utf8");
const rj = (f) => JSON.parse(read(f));
const opts = (home, extra = {}) => ({ pluginRoot: root, home, env: { APPDATA: path.join(home, "AppData", "Roaming"), LOCALAPPDATA: path.join(home, "AppData", "Local") }, platform: process.platform, ...extra });

// The committed bundle must exist for installs (CI builds before testing).
const built = fs.existsSync(path.join(root, "mcp", "dist", "drip-mcp.mjs"));

/** Parse the TOML subset Drip writes: [tables], key = "string" | number | ["array"]. */
function miniToml(text) {
  const out = {};
  let cur = out;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    let m;
    if ((m = /^\[([A-Za-z0-9_.-]+)\]$/.exec(line))) {
      cur = out;
      for (const k of m[1].split(".")) cur = cur[k] = cur[k] || {};
    } else if ((m = /^([A-Za-z0-9_-]+) = (.+)$/.exec(line))) {
      cur[m[1]] = JSON.parse(m[2]);
    } else assert.fail(`not in the TOML subset: ${line}`);
  }
  return out;
}

// ---- install / uninstall ----

test("codex: install writes config.toml, hooks, skills, agent, rules; uninstall restores the user's files", { skip: !built }, async () => {
  const home = tmp("codex");
  const codexDir = path.join(home, ".codex");
  fs.mkdirSync(codexDir, { recursive: true });
  const userToml = '# my settings\nmodel = "gpt-x"\n\n[mcp_servers.other]\ncommand = "node"\nargs = ["other.js"]\n';
  const userHooks = { hooks: { Stop: [{ hooks: [{ type: "command", command: "echo mine" }] }] } };
  fs.writeFileSync(path.join(codexDir, "config.toml"), userToml);
  fs.writeFileSync(path.join(codexDir, "hooks.json"), JSON.stringify(userHooks, null, 2));
  fs.writeFileSync(path.join(codexDir, "AGENTS.md"), "# My rules\nBe nice.\n");

  const r = await hosts.install("codex", opts(home));
  assert.equal(r.ok, true);
  const toml = miniToml(read(path.join(codexDir, "config.toml")));
  assert.equal(toml.model, "gpt-x");
  assert.deepEqual(toml.mcp_servers.other.args, ["other.js"]);
  assert.equal(toml.mcp_servers.drip.command, "node");
  assert.ok(fs.existsSync(toml.mcp_servers.drip.args[0]), "server path exists");
  assert.equal(toml.mcp_servers.drip.env.DRIP_HOST, "codex");
  const hooks = rj(path.join(codexDir, "hooks.json"));
  assert.equal(hooks.hooks.Stop.length, 2, "user's Stop hook kept, Drip's added");
  assert.equal(hooks.hooks.Stop[0].hooks[0].command, "echo mine");
  for (const ev of ["SessionStart", "UserPromptSubmit", "PreToolUse", "PostToolUse", "Stop", "SubagentStop"]) assert.ok(hooks.hooks[ev].some((g) => g.hooks.some((h) => /codex\.mjs/.test(h.command))), ev);
  assert.ok(fs.existsSync(path.join(home, ".agents", "skills", "drip", "SKILL.md")));
  assert.ok(!/ToolSearch|mcp__plugin_drip/.test(read(path.join(home, ".agents", "skills", "drip", "SKILL.md"))));
  const agent = miniToml(read(path.join(codexDir, "agents", "drip-critic.toml")).split("developer_instructions")[0]);
  assert.equal(agent.name, "drip-critic");
  assert.match(read(path.join(codexDir, "AGENTS.md")), /# My rules[\s\S]*Drip \(design process\)/);
  assert.ok(fs.readdirSync(codexDir).some((f) => f.startsWith("config.toml.drip-backup-")), "backup made");
  assert.ok(fs.existsSync(path.join(home, ".drip", "hosts", "codex.json")));

  // Installing twice does not duplicate anything.
  await hosts.install("codex", opts(home));
  assert.equal(rj(path.join(codexDir, "hooks.json")).hooks.Stop.length, 2);
  assert.equal((read(path.join(codexDir, "config.toml")).match(/\[mcp_servers\.drip\]/g) || []).length, 1);

  const u = await hosts.uninstall("codex", opts(home));
  assert.ok(u.removed.length >= 4);
  assert.equal(read(path.join(codexDir, "config.toml")).trim(), userToml.trim());
  assert.deepEqual(rj(path.join(codexDir, "hooks.json")), userHooks);
  assert.equal(read(path.join(codexDir, "AGENTS.md")).trim(), "# My rules\nBe nice.");
  assert.ok(!fs.existsSync(path.join(home, ".agents", "skills", "drip")));
  assert.ok(!fs.existsSync(path.join(codexDir, "agents", "drip-critic.toml")));
});

test("codex: a foreign [mcp_servers.drip] table is never clobbered", { skip: !built }, async () => {
  const home = tmp("codex-conflict");
  fs.mkdirSync(path.join(home, ".codex"), { recursive: true });
  const mine = '[mcp_servers.drip]\ncommand = "python"\nargs = ["mine.py"]\n';
  fs.writeFileSync(path.join(home, ".codex", "config.toml"), mine);
  const r = await hosts.install("codex", opts(home));
  assert.match(r.warnings.join("\n"), /did not write/);
  assert.equal(read(path.join(home, ".codex", "config.toml")), mine);
  await hosts.uninstall("codex", opts(home));
  assert.equal(read(path.join(home, ".codex", "config.toml")), mine);
});

test("cursor: install merges mcp.json and hooks.json, adds skills, critic and a project rule; uninstall keeps user entries", { skip: !built }, async () => {
  const home = tmp("cursor");
  const project = tmp("cursor-project");
  const cur = path.join(home, ".cursor");
  fs.mkdirSync(cur, { recursive: true });
  const userMcp = { mcpServers: { mine: { command: "node", args: ["m.js"] } } };
  const userHooks = { version: 1, hooks: { stop: [{ command: "./mine.sh" }] } };
  fs.writeFileSync(path.join(cur, "mcp.json"), JSON.stringify(userMcp));
  fs.writeFileSync(path.join(cur, "hooks.json"), JSON.stringify(userHooks));
  const r = await hosts.install("cursor", opts(home, { project }));
  assert.equal(r.ok, true);
  const mcp = rj(path.join(cur, "mcp.json"));
  assert.deepEqual(mcp.mcpServers.mine, userMcp.mcpServers.mine);
  assert.equal(mcp.mcpServers.drip.env.DRIP_PROJECT_DIR, "${workspaceFolder}");
  assert.ok(fs.existsSync(mcp.mcpServers.drip.args[0]));
  const hooks = rj(path.join(cur, "hooks.json"));
  assert.equal(hooks.version, 1);
  assert.equal(hooks.hooks.stop.length, 2);
  assert.ok(hooks.hooks.preToolUse[0].command.includes("cursor.mjs"));
  const critic = read(path.join(cur, "agents", "drip-critic.md"));
  assert.match(critic, /^---\nname: drip-critic\n[\s\S]*readonly: true\n---/);
  assert.match(read(path.join(project, ".cursor", "rules", "drip.mdc")), /^---\ndescription: [\s\S]*alwaysApply: true\n---/);
  assert.ok(fs.existsSync(path.join(cur, "skills", "drip-color", "SKILL.md")));
  await hosts.uninstall("cursor", opts(home, { project }));
  assert.deepEqual(rj(path.join(cur, "mcp.json")), userMcp);
  assert.deepEqual(rj(path.join(cur, "hooks.json")).hooks, userHooks.hooks);
  assert.ok(!fs.existsSync(path.join(project, ".cursor", "rules", "drip.mdc")));
});

test("cursor: a user's own server named drip is left alone; a config that does not parse is never overwritten", { skip: !built }, async () => {
  const home = tmp("cursor-conflict");
  fs.mkdirSync(path.join(home, ".cursor"), { recursive: true });
  const mine = { mcpServers: { drip: { command: "python", args: ["mine.py"] } } };
  fs.writeFileSync(path.join(home, ".cursor", "mcp.json"), JSON.stringify(mine));
  const r = await hosts.install("cursor", opts(home));
  assert.match(r.warnings.join("\n"), /not Drip's/);
  assert.deepEqual(rj(path.join(home, ".cursor", "mcp.json")), mine);
  await hosts.uninstall("cursor", opts(home));
  assert.deepEqual(rj(path.join(home, ".cursor", "mcp.json")), mine);

  const home2 = tmp("cursor-badjson");
  fs.mkdirSync(path.join(home2, ".cursor"), { recursive: true });
  fs.writeFileSync(path.join(home2, ".cursor", "mcp.json"), "{ not json");
  await assert.rejects(hosts.install("cursor", opts(home2)), /not valid JSON/);
  assert.equal(read(path.join(home2, ".cursor", "mcp.json")), "{ not json");
});

test("opencode: install follows the user's config layout; plugin, agent, skills; uninstall", { skip: !built }, async () => {
  const home = tmp("opencode");
  const oc = path.join(home, ".config", "opencode");
  fs.mkdirSync(oc, { recursive: true });
  const user = { $schema: "https://opencode.ai/config.json", theme: "dark", mcp: { mine: { type: "local", command: ["x"] } } };
  fs.writeFileSync(path.join(oc, "opencode.json"), JSON.stringify(user));
  const r = await hosts.install("opencode", opts(home));
  assert.equal(r.variant, "v1");
  const cfg = rj(path.join(oc, "opencode.json"));
  assert.equal(cfg.theme, "dark");
  assert.deepEqual(cfg.mcp.mine, user.mcp.mine);
  assert.equal(cfg.mcp.drip.type, "local");
  assert.ok(fs.existsSync(cfg.mcp.drip.command[1]));
  const plugin = read(path.join(oc, "plugins", "drip.js"));
  assert.match(plugin, /tool\.execute\.before/);
  assert.ok(fs.existsSync(JSON.parse(plugin.match(/const ADAPTER = (".*");/)[1])), "plugin points at an existing adapter");
  assert.match(read(path.join(oc, "agents", "drip-critic.md")), /mode: subagent\npermission:\n {2}edit: deny\n {2}bash: deny/);
  assert.match(r.warnings.join("\n"), /cannot block the end of a turn/);
  await hosts.uninstall("opencode", opts(home));
  assert.deepEqual(rj(path.join(oc, "opencode.json")), user);
  assert.ok(!fs.existsSync(path.join(oc, "plugins", "drip.js")));

  // V2 layout in the user's config: mcp.servers
  const home2 = tmp("opencode-v2");
  const oc2 = path.join(home2, ".config", "opencode");
  fs.mkdirSync(oc2, { recursive: true });
  fs.writeFileSync(path.join(oc2, "opencode.json"), JSON.stringify({ mcp: { servers: {} } }));
  const r2 = await hosts.install("opencode", opts(home2));
  assert.equal(r2.variant, "v2");
  assert.ok(rj(path.join(oc2, "opencode.json")).mcp.servers.drip);
  assert.ok(!fs.existsSync(path.join(oc2, "plugins", "drip.js")));
  await hosts.uninstall("opencode", opts(home2));
  assert.deepEqual(rj(path.join(oc2, "opencode.json")), { mcp: { servers: {} } });
});

test("claude-desktop: config path per platform (incl. the Store build), merge and uninstall", { skip: !built }, async () => {
  for (const [platform, expect] of [["darwin", ["Library", "Application Support", "Claude"]], ["linux", [".config", "Claude"]]]) {
    const home = tmp(`cd-${platform}`);
    const r = await hosts.install("claude-desktop", opts(home, { platform, project: "/work/site" }));
    assert.ok(r.configFile.includes(path.join(home, ...expect)), r.configFile);
    const cfg = rj(r.configFile);
    assert.equal(cfg.mcpServers.drip.env.DRIP_PROJECT_DIR, path.resolve("/work/site").split(path.sep).join("/"));
    await hosts.uninstall("claude-desktop", opts(home, { platform }));
    assert.deepEqual(rj(r.configFile).mcpServers, {});
  }
  // Windows: the Store (MSIX) build reads a copy under Packages\Claude_*; it is used when it exists.
  const home = tmp("cd-win");
  const appdata = path.join(home, "AppData", "Roaming");
  const msix = path.join(home, "AppData", "Local", "Packages", "Claude_pzs8sxrjxfjjc", "LocalCache", "Roaming", "Claude");
  fs.mkdirSync(msix, { recursive: true });
  fs.mkdirSync(path.join(appdata, "Claude"), { recursive: true });
  const user = { mcpServers: { files: { command: "npx", args: ["x"] } }, theme: "dark" };
  fs.writeFileSync(path.join(msix, "claude_desktop_config.json"), JSON.stringify(user));
  const r = await hosts.install("claude-desktop", opts(home, { platform: "win32" }));
  assert.equal(r.configFile, path.join(msix, "claude_desktop_config.json"));
  const cfg = rj(r.configFile);
  assert.deepEqual(cfg.mcpServers.files, user.mcpServers.files);
  assert.equal(cfg.theme, "dark");
  assert.ok(cfg.mcpServers.drip);
  await hosts.uninstall("claude-desktop", opts(home, { platform: "win32" }));
  assert.deepEqual(rj(r.configFile), user);
  // The classic %APPDATA% location when there is no Store build.
  const home2 = tmp("cd-win2");
  fs.mkdirSync(path.join(home2, "AppData", "Roaming", "Claude"), { recursive: true });
  const r2 = await hosts.install("claude-desktop", opts(home2, { platform: "win32" }));
  assert.equal(r2.configFile, path.join(home2, "AppData", "Roaming", "Claude", "claude_desktop_config.json"));
});

test("chatgpt: builds a self-contained plugin folder and a local marketplace entry; uninstall removes both", { skip: !built }, async () => {
  const home = tmp("chatgpt");
  fs.mkdirSync(path.join(home, ".agents", "plugins"), { recursive: true });
  const userMarket = { name: "mine", plugins: [{ name: "other", source: { source: "local", path: "./o" } }] };
  fs.writeFileSync(path.join(home, ".agents", "plugins", "marketplace.json"), JSON.stringify(userMarket));
  const r = await hosts.install("chatgpt", opts(home));
  assert.equal(r.ok, true);
  const plug = path.join(home, ".drip", "hosts", "chatgpt-plugin");
  assertPluginFolder(plug);
  const market = rj(path.join(home, ".agents", "plugins", "marketplace.json"));
  assert.equal(market.plugins.length, 2);
  assert.equal(market.plugins.find((p) => p.name === "drip").source.path, "./.drip/hosts/chatgpt-plugin");
  assert.ok(fs.existsSync(path.join(home, market.plugins.find((p) => p.name === "drip").source.path)));
  await hosts.uninstall("chatgpt", opts(home));
  assert.deepEqual(rj(path.join(home, ".agents", "plugins", "marketplace.json")), userMarket);
  assert.ok(!fs.existsSync(plug));
});

test("dry run changes nothing; unbuilt checkout is refused with the fix", { skip: !built }, async () => {
  for (const id of ["codex", "cursor", "opencode", "claude-desktop", "chatgpt", "antigravity", "gemini"]) {
    const home = tmp(`dry-${id}`);
    const r = await hosts.install(id, opts(home, { dryRun: true }));
    assert.equal(r.dryRun, true);
    assert.ok(r.actions.length > 0, id);
    assert.deepEqual(fs.readdirSync(home).filter((f) => !f.startsWith("AppData")), [], `${id} wrote into home`);
  }
  const fake = tmp("unbuilt");
  await assert.rejects(hosts.install("codex", opts(tmp("x"), { pluginRoot: fake })), /server bundle is missing/);
});

test("hosts list, aliases, deferred and indirect hosts", async () => {
  const list = hosts.listHosts();
  for (const id of ["claude-code", "codex", "cursor", "opencode", "t3code", "claude-desktop", "chatgpt", "antigravity", "gemini", "claude-web", "chatgpt-web"]) assert.ok(list.some((h) => h.id === id), id);
  for (const h of list) assert.ok(h.label && h.summary && h.capabilities, h.id);
  for (const h of list.filter((x) => x.installable)) for (const k of ["mcpTools", "skills", "writeHook", "stopHook", "criticSubagent"]) assert.ok(["supported", "partial", "unsupported", "unknown"].includes(h.capabilities[k]), `${h.id}.${k}`);
  assert.equal((await hosts.install("t3", { home: tmp("t3") })).ok, true);
  assert.match((await hosts.install("t3code", { home: tmp("t3") })).note, /drives Codex/);
  assert.match((await hosts.install("claude-code", { home: tmp("cc"), env: { PATH: "" }, dryRun: true })).actions.join(" "), /drip@drip-design/);
  await assert.rejects(hosts.install("chatgpt-web", {}), /unsupported/);
  await assert.rejects(hosts.install("claude-web", {}), /unsupported/);
  await assert.rejects(hosts.install("nope", {}), /Unknown host/);
  const d = await hosts.doctor("codex", opts(tmp("doc")));
  assert.ok(d.checks.some((c) => c.id === "mcp"));
  assert.ok((await hosts.doctor(undefined, opts(tmp("doc2")))).checks.length >= 5);
});

// ---- hook adapters ----

const adapterEnv = (project) => ({ ...process.env, CLAUDE_PROJECT_DIR: "", DRIP_PROJECT_DIR: project });

function runAdapter(host, event, payload, project) {
  const r = spawnSync(process.execPath, [path.join(root, "hooks", "hosts", `${host}.mjs`), event], { input: JSON.stringify(payload), encoding: "utf8", env: adapterEnv(project), timeout: 30000 });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.trim() ? JSON.parse(r.stdout) : null;
}

function projectWithTask(extra = {}) {
  const project = tmp("proj");
  const task = { ...newTask({ title: "Landing page", size: "full", surface: "landing", guides: [] }), ...extra };
  saveState({ task, history: [] }, project);
  // The hosts' own session ids: a hook only acts on the task its session started or bound (drip_start's PostToolUse binds it).
  const file = path.join(project, ".drip", "state.json");
  const raw = rj(file);
  delete raw.tasks[task.id].ownerSession; // a host's server has no session id: the first hook to bind names the owner
  for (const sid of ["s1", "s", "c1", "o1", "a1", "a2", "g1", "g2", "drip-test-session"]) raw.sessions[sid] = task.id;
  fs.writeFileSync(file, JSON.stringify(raw));
  return project;
}

const PATCH = "*** Begin Patch\n*** Add File: src/Hero.tsx\n+export const Hero = () => <div className=\"bg-red-500 p-4\">Hi</div>;\n*** End Patch";

test("codex adapter: a UI write is denied while the design loop is incomplete; logic edits and other tools pass", () => {
  const project = projectWithTask();
  const deny = runAdapter("codex", "PreToolUse", { session_id: "s1", cwd: project, hook_event_name: "PreToolUse", tool_name: "apply_patch", tool_input: { command: PATCH } }, project);
  assert.equal(deny.hookSpecificOutput.permissionDecision, "deny");
  assert.match(deny.hookSpecificOutput.permissionDecisionReason, /^\[Drip\] Not yet: the full design loop/);
  assert.ok(!/ToolSearch|mcp__plugin_drip/.test(deny.hookSpecificOutput.permissionDecisionReason), "Claude-only wording removed");
  assert.equal(runAdapter("codex", "PreToolUse", { cwd: project, tool_name: "apply_patch", tool_input: { command: "*** Begin Patch\n*** Add File: src/util.js\n+export const a = 1;\n*** End Patch" } }, project), null);
  assert.equal(runAdapter("codex", "PreToolUse", { cwd: project, tool_name: "Bash", tool_input: { command: "ls" } }, project), null);
  assert.equal(runAdapter("codex", "PreToolUse", { cwd: project, tool_name: "apply_patch", tool_input: { command: "garbage" } }, project), null);
});

test("codex adapter: UI and Drip state are never written from Codex's shell tool", () => {
  const project = projectWithTask();
  for (const [tool_name, command] of [
    ["Bash", "cat >> src/index.css <<'EOF'\n.a{}\nEOF"],
    ["shell", ["bash", "-lc", "echo '.b{}' > src/App.css"]],
    ["exec_command", "rm .drip/state.json"],
  ]) {
    const deny = runAdapter("codex", "PreToolUse", { cwd: project, tool_name, tool_input: { command } }, project);
    assert.equal(deny?.hookSpecificOutput.permissionDecision, "deny", `${tool_name}: ${command}`);
    assert.match(deny.hookSpecificOutput.permissionDecisionReason, /^\[Drip\] /);
  }
  assert.equal(runAdapter("codex", "PreToolUse", { cwd: project, tool_name: "shell", tool_input: { command: ["npm", "run", "build"] } }, project), null);
  const hooks = rj(path.join(root, "hosts", "codex", "hooks.json"));
  assert.ok(hooks.hooks.PreToolUse.some((g) => /\bBash\b/.test(g.matcher) && /shell/.test(g.matcher)), "the shell gate is wired for Codex");
});

test("codex adapter: no Drip task means no blocking; post-write records the UI change; stop blocks until a fit check", () => {
  const empty = tmp("empty");
  assert.equal(runAdapter("codex", "PreToolUse", { cwd: empty, tool_name: "apply_patch", tool_input: { command: PATCH } }, empty), null);
  assert.equal(runAdapter("codex", "Stop", { cwd: empty, session_id: "s" }, empty), null);

  const project = projectWithTask({ brief: { at: new Date().toISOString() } });
  const post = runAdapter("codex", "PostToolUse", { session_id: "s1", cwd: project, tool_name: "apply_patch", tool_input: { command: PATCH }, tool_response: "ok" }, project);
  assert.ok(post === null || post.hookSpecificOutput.hookEventName === "PostToolUse");
  const t = loadState(project).task;
  assert.ok(t.uiWrites.some((w) => w.file.split(path.sep).join("/") === "src/Hero.tsx"), "UI write recorded");
  const stop = runAdapter("codex", "Stop", { session_id: "s1", cwd: project, hook_event_name: "Stop", stop_hook_active: false }, project);
  assert.equal(stop.decision, "block");
  assert.match(stop.reason, /\[Drip\] You changed UI/);
  assert.ok(!/ToolSearch|mcp__plugin_drip/.test(stop.reason));
});

test("codex adapter: session start context, critic run recorded from SubagentStop, drip_start binds the session", () => {
  const project = projectWithTask();
  // A session that never started or bound a task is told it is another session's, with no checklist.
  const start = runAdapter("codex", "SessionStart", { session_id: "s9", cwd: project, source: "startup" }, project);
  assert.match(start.hookSpecificOutput.additionalContext, /they are theirs/);
  assert.doesNotMatch(start.hookSpecificOutput.additionalContext, /ToolSearch|Task: /);
  const id = loadState(project).task.id;
  runAdapter("codex", "PostToolUse", { session_id: "s9", cwd: project, tool_name: "mcp__drip__drip_start", tool_response: `Started. task id ${id} ready` }, project);
  const raw = rj(path.join(project, ".drip", "state.json"));
  assert.equal(raw.sessions.s9, id, "session bound to the task");
  assert.equal(runAdapter("codex", "SubagentStop", { session_id: "s9", cwd: project, agent_type: "drip-critic" }, project), null);
});

test("cursor adapter: preToolUse deny, followup on stop, session start context, afterFileEdit recording, afterMCPExecution binding", () => {
  const project = projectWithTask();
  const base = { conversation_id: "c1", workspace_roots: [project] };
  const deny = runAdapter("cursor", "preToolUse", { ...base, hook_event_name: "preToolUse", tool_name: "Write", tool_input: { file_path: path.join(project, "src", "Hero.tsx"), contents: "export const H = () => <div className=\"p-4 bg-red-500\" />" } }, project);
  assert.equal(deny.permission, "deny");
  assert.match(deny.agent_message, /^\[Drip\] Not yet/);
  assert.equal(runAdapter("cursor", "preToolUse", { ...base, tool_name: "Shell", tool_input: { command: "ls" } }, project), null);
  assert.equal(runAdapter("cursor", "preToolUse", { ...base, tool_name: "Write", tool_input: { file_path: path.join(project, "a.js"), contents: "x" } }, project), null);

  assert.equal(runAdapter("cursor", "sessionStart", { ...base, session_id: "c1" }, project), null, "a live task of this session adds no checklist at session start");

  const edited = runAdapter("cursor", "afterFileEdit", { ...base, file_path: path.join(project, "src", "Card.tsx"), edits: [{ old_string: "a", new_string: "<div className=\"p-4\">x</div>" }] }, project);
  assert.equal(edited, null);
  assert.ok(loadState(project).task.uiWrites.some((w) => w.file.endsWith("Card.tsx")));
  const stop = runAdapter("cursor", "stop", { ...base, status: "completed", loop_count: 0 }, project);
  assert.match(stop.followup_message, /\[Drip\] You changed UI/);

  const id = loadState(project).task.id;
  runAdapter("cursor", "afterMCPExecution", { ...base, tool_name: "drip_start", result_json: JSON.stringify({ content: [{ type: "text", text: `task id ${id}` }] }) }, project);
  assert.equal(rj(path.join(project, ".drip", "state.json")).sessions.c1, id);
  runAdapter("cursor", "subagentStop", { ...base, subagent_type: "drip-critic", status: "completed" }, project);
  assert.equal(loadState(project).task.critic.runs.length, 1);
});

test("opencode adapter: write gate, note after write, no stop gate", () => {
  const project = projectWithTask();
  const deny = runAdapter("opencode", "pre-write", { tool: "write", args: { filePath: path.join(project, "src", "Hero.tsx"), content: "<div className=\"p-4\" />" }, directory: project, sessionID: "o1" }, project);
  assert.equal(deny.block, true);
  assert.match(deny.reason, /^\[Drip\] Not yet/);
  assert.equal(runAdapter("opencode", "pre-write", { tool: "write", args: { filePath: path.join(project, "x.js"), content: "1" }, directory: project }, project), null);
  runAdapter("opencode", "post-write", { tool: "edit", args: { filePath: path.join(project, "src", "Nav.tsx"), newString: "<nav className=\"p-4\" />" }, directory: project }, project);
  assert.ok(loadState(project).task.uiWrites.some((w) => w.file.endsWith("Nav.tsx")));
  assert.equal(runAdapter("opencode", "stop", {}, project), null);
});

test("adapters never break the host: garbage input exits 0 with no output", () => {
  for (const [h, ev] of [["codex", "PreToolUse"], ["cursor", "preToolUse"], ["opencode", "pre-write"], ["antigravity", "pre-write"], ["gemini", "pre-write"]]) {
    const r = spawnSync(process.execPath, [path.join(root, "hooks", "hosts", `${h}.mjs`), ev], { input: "not json at all", encoding: "utf8", timeout: 20000, env: { ...process.env, HOME: tmp("garbage"), USERPROFILE: tmp("garbage") } });
    assert.equal(r.status, 0);
    assert.equal(r.stdout.trim(), "");
  }
});

// ---- text adaptation, generated packages ----

test("adapted skills and rules contain no Claude Code only wording", () => {
  const files = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) walk(f);
      else if (f.endsWith(".md")) files.push(f);
    }
  };
  walk(path.join(root, "skills"));
  walk(path.join(root, "content", "rules"));
  for (const host of ["codex", "cursor", "opencode", "claude-desktop", "chatgpt", "antigravity", "gemini"]) {
    for (const f of files) {
      const t = adaptText(read(f), host);
      assert.ok(!/ToolSearch|mcp__plugin_drip_drip__|AskUserQuestion/.test(t), `${host}: ${path.relative(root, f)}`);
      assert.ok(!/drip:critic/.test(t), `${host}: critic name in ${path.relative(root, f)}`);
    }
  }
});

test("hosts/ is generated and up to date; every file parses", () => {
  const files = renderTemplates();
  for (const [rel, content] of Object.entries(files)) {
    const f = path.join(root, "hosts", rel);
    assert.ok(fs.existsSync(f), `hosts/${rel} missing: run npm run build:hosts`);
    assert.equal(read(f).replace(/\r\n/g, "\n"), content, `hosts/${rel} is stale: run npm run build:hosts`);
    if (rel.endsWith(".json")) JSON.parse(content);
    if (rel.endsWith(".toml") && !rel.includes("agents/") && !rel.includes("commands/")) miniToml(content);
  }
  assert.ok(!Object.values(files).some((c) => c.includes(os.homedir()) || /C:\\Dev|C:\/Dev/.test(c)), "no machine-specific paths");
});

function assertPluginFolder(dir) {
  const plugin = rj(path.join(dir, "plugin.json"));
  assert.equal(plugin.name, "drip");
  const mcp = rj(path.join(dir, "mcp.json"));
  const server = mcp.mcpServers.drip.args[0].replace("${PLUGIN_ROOT}", dir);
  assert.ok(fs.existsSync(server), `server ${server}`);
  const hooks = rj(path.join(dir, "hooks", "hooks.json"));
  const cmds = Object.values(hooks.hooks).flat().flatMap((g) => g.hooks.map((h) => h.command));
  assert.ok(cmds.length >= 6);
  for (const c of cmds) {
    const file = /"([^"]+)"/.exec(c)[1].replace("${PLUGIN_ROOT}", dir);
    assert.ok(fs.existsSync(file), `hook adapter ${file}`);
  }
  for (const rel of ["skills/drip/SKILL.md", "skills/drip/playbook.md", "content/rules/hard-rules.md", "content/data/slop.json", "content/kit/base.css", "content/film-viewer/index.html", ".claude-plugin/plugin.json", "hooks/lib.mjs", "mcp/src/core/state.mjs"]) assert.ok(fs.existsSync(path.join(dir, rel)), rel);
  assert.ok(!fs.existsSync(path.join(dir, "node_modules")));
  assert.ok(!/ToolSearch/.test(read(path.join(dir, "skills", "drip", "SKILL.md"))));
  // The packaged hook adapter runs from inside the package.
  const project = tmp("pkgproj");
  const r = spawnSync(process.execPath, [path.join(dir, "hooks", "hosts", "codex.mjs"), "PreToolUse"], { input: JSON.stringify({ cwd: project, tool_name: "apply_patch", tool_input: { command: PATCH } }), encoding: "utf8", env: adapterEnv(project) });
  assert.equal(r.status, 0, r.stderr);
}

test("packages: plugin folders and the .mcpb reference files that exist", { skip: !built }, () => {
  const dest = path.join(tmp("pack"), "plugin");
  packPlugin("codex", dest);
  assertPluginFolder(dest);

  const out = path.join(tmp("mcpb"), "drip.mcpb");
  const r = packMcpb(out);
  assert.ok(r.files > 50 && r.bytes > 100000);
  const zip = readZip(out);
  const manifest = JSON.parse(zip["manifest.json"].toString());
  assert.equal(manifest.manifest_version, "0.3");
  assert.equal(manifest.server.type, "node");
  assert.ok(zip[manifest.server.entry_point], "entry_point is in the archive");
  assert.ok(manifest.server.mcp_config.args[0].startsWith("${__dirname}/"));
  assert.ok(zip[manifest.server.mcp_config.args[0].replace("${__dirname}/", "")]);
  assert.ok(zip[".claude-plugin/plugin.json"], "plugin-root marker is packaged");
  assert.ok(zip["skills/drip/SKILL.md"] && !/ToolSearch/.test(zip["skills/drip/SKILL.md"].toString()));
  assert.equal(manifest.user_config.project_dir.type, "directory");
  assert.equal(manifest.name, "drip");
});

test("zip writer round trip, deterministic", () => {
  const dir = tmp("zip");
  fs.mkdirSync(path.join(dir, "a"), { recursive: true });
  fs.writeFileSync(path.join(dir, "a", "x.txt"), "hello ".repeat(1000));
  fs.writeFileSync(path.join(dir, "b.bin"), Buffer.from([0, 1, 2, 3, 255]));
  const f1 = path.join(tmp("zo"), "a.zip");
  const f2 = path.join(tmp("zo"), "b.zip");
  zipDir(dir, f1);
  zipDir(dir, f2);
  assert.ok(fs.readFileSync(f1).equals(fs.readFileSync(f2)));
  const z = readZip(f1);
  assert.equal(z["a/x.txt"].toString(), "hello ".repeat(1000));
  assert.deepEqual([...z["b.bin"]], [0, 1, 2, 3, 255]);
});

// ---- Antigravity plugin and Gemini CLI extension ----

const fakeBin = (name) => {
  const dir = tmp("bin");
  fs.writeFileSync(path.join(dir, name), "#!/bin/sh\n");
  return dir;
};

function assertAntigravityTemplate(get, dir) {
  const plugin = JSON.parse(get("plugin.json"));
  // The Antigravity manifest schema has additionalProperties: false.
  for (const k of Object.keys(plugin)) assert.ok(MANIFEST_KEYS.includes(k), `plugin.json key ${k} is not in the schema`);
  assert.equal(plugin.name, "drip");
  assert.ok(plugin.displayName && plugin.description && plugin.version && plugin.license && plugin.repository);
  assert.ok(Array.isArray(plugin.suggestedPrompts) && plugin.suggestedPrompts.length > 0 && plugin.suggestedPrompts.length <= 3);
  const mcp = JSON.parse(get("mcp_config.json"));
  assert.deepEqual(Object.keys(mcp), ["mcpServers"]);
  assert.equal(mcp.mcpServers.drip.command, "node");
  assert.equal(mcp.mcpServers.drip.env.DRIP_HOST, "antigravity");
  const hooks = JSON.parse(get("hooks.json"));
  assert.deepEqual(Object.keys(hooks), ["drip"], "hooks.json is { <hookName>: { <Event>: [...] } }");
  for (const ev of ["SessionStart", "PreToolUse", "PostToolUse", "Stop"]) assert.ok(Array.isArray(hooks.drip[ev]), ev);
  assert.ok(hooks.drip.PreToolUse.every((g) => g.matcher && g.hooks.every((h) => /antigravity\.mjs" pre-write$/.test(h.command) && h.timeout > 0)));
  for (const ev of ["SessionStart", "Stop"]) assert.ok(hooks.drip[ev].every((g) => g.matcher === undefined), `${ev} takes no matcher`);
  const critic = get("agents/critic.md");
  assert.match(critic, /^---\nname: drip-critic\n[\s\S]*tools: \[read_file, list_dir\]\nmodel: inherit\ncommandExecutionPolicy: off\n---/);
  assert.match(get("agents/builder.md"), /^---\nname: drip-builder\n[\s\S]*model: flash\n[\s\S]*---/);
  const rule = get("rules/AGENTS.md");
  assert.match(rule, /^---\ntrigger: always_on\n---/);
  assert.ok(Buffer.byteLength(rule) < 2048, "the rule stays under 2 KB");
  assert.match(get("skills/drip-ui/SKILL.md"), /^---\nname: drip-ui\ndescription: /);
  assert.ok(!/ToolSearch|mcp__plugin_drip|AskUserQuestion|\$ARGUMENTS/.test(get("skills/drip-ui/SKILL.md")));
  assert.ok(!fs.existsSync(path.join(dir, "commands")), "no commands/ folder (Antigravity does not load it)");
  return { hooks, mcp };
}

test("antigravity: the generated template matches the manifest schema and Antigravity's hook, agent and rule shapes", () => {
  const dir = path.join(root, "hosts", "antigravity");
  assertAntigravityTemplate((rel) => read(path.join(dir, rel)), dir);
});

test("antigravity: install builds a self-contained plugin in ~/.gemini/config/plugins/drip; uninstall removes it; a foreign folder is never touched", { skip: !built }, async () => {
  const home = tmp("agy");
  const r = await hosts.install("antigravity", opts(home));
  assert.equal(r.ok, true);
  assert.equal(r.viaAgy, false);
  const dest = path.join(home, ".gemini", "config", "plugins", "drip");
  assert.equal(r.plugin, dest);
  const { hooks, mcp } = assertAntigravityTemplate((rel) => read(path.join(dest, rel)), dest);
  assert.ok(fs.existsSync(mcp.mcpServers.drip.args[0]) && mcp.mcpServers.drip.args[0].startsWith(dest.split(path.sep).join("/")), "absolute server path inside the plugin");
  const hookFile = /"([^"]+)"/.exec(hooks.drip.PreToolUse[0].hooks[0].command)[1];
  assert.ok(fs.existsSync(hookFile), "hook adapter exists");
  assert.ok(fs.existsSync(path.join(dest, "skills", "drip", "SKILL.md")) && !/ToolSearch/.test(read(path.join(dest, "skills", "drip", "SKILL.md"))));
  assert.ok(fs.existsSync(path.join(dest, "skills", "drip-logo", "SKILL.md")));
  assert.ok(!fs.readdirSync(path.join(dest, "agents")).some((f) => !/^(critic|builder)\.md$/.test(f)), "only Antigravity-format agents");
  assert.ok(fs.existsSync(path.join(home, ".drip", "hosts", "antigravity.json")));
  assert.match(r.warnings.join("\n"), /agy was not found/);
  const doc = await hosts.doctor("antigravity", opts(home, { machine: false }));
  assert.equal(doc.ok, true, JSON.stringify(doc.checks.filter((c) => c.status === "fail")));
  const u = await hosts.uninstall("antigravity", opts(home));
  assert.ok(u.removed.length >= 1);
  assert.ok(!fs.existsSync(dest));

  const home2 = tmp("agy-foreign");
  const mine = path.join(home2, ".gemini", "config", "plugins", "drip");
  fs.mkdirSync(mine, { recursive: true });
  fs.writeFileSync(path.join(mine, "plugin.json"), "{}");
  const r2 = await hosts.install("antigravity", opts(home2));
  assert.match(r2.warnings.join("\n"), /not Drip's/);
  assert.equal(read(path.join(mine, "plugin.json")), "{}");
  await hosts.uninstall("antigravity", opts(home2));
  assert.equal(read(path.join(mine, "plugin.json")), "{}");
});

test("antigravity: with agy on PATH install validates and runs `agy plugin install <dir>`", { skip: !built }, async () => {
  const home = tmp("agy-path");
  const calls = [];
  const run = (file, args) => {
    calls.push([path.basename(file), ...args]);
    return { code: 0, stdout: "", stderr: "" };
  };
  const r = await hosts.install("antigravity", opts(home, { env: { PATH: fakeBin("agy") }, run }));
  const staged = path.join(home, ".drip", "hosts", "antigravity-plugin");
  assert.equal(r.viaAgy, true);
  assert.deepEqual(calls.map((c) => c.slice(1, 3).join(" ")), ["plugin validate", "plugin install"]);
  assert.equal(calls[0][3], "--strict");
  assert.equal(calls[1][3], staged);
  assert.ok(fs.existsSync(path.join(staged, "plugin.json")));
  assert.ok(!fs.existsSync(path.join(home, ".gemini")), "nothing copied by hand when agy installs");
  const u = await hosts.uninstall("antigravity", opts(home));
  assert.match(u.note, /agy plugin uninstall drip/);
  assert.ok(!fs.existsSync(staged));
});

test("gemini: the generated extension matches the Gemini CLI shapes; packaged install only", () => {
  const dir = path.join(root, "hosts", "gemini");
  const ext = rj(path.join(dir, "gemini-extension.json"));
  assert.equal(ext.name, "drip");
  assert.equal(ext.contextFileName, "GEMINI.md");
  assert.deepEqual(ext.mcpServers.drip.args, ["${extensionPath}${/}mcp${/}dist${/}drip-mcp.mjs"]);
  assert.equal(ext.mcpServers.drip.env.DRIP_HOST, "gemini");
  assert.ok(fs.existsSync(path.join(dir, "GEMINI.md")));
  const hooks = rj(path.join(dir, "hooks", "hooks.json"));
  for (const ev of ["SessionStart", "BeforeTool", "AfterTool", "AfterAgent"]) assert.ok(Array.isArray(hooks.hooks[ev]), ev);
  assert.equal(hooks.hooks.BeforeTool[0].matcher, "write_file|replace");
  const h = hooks.hooks.BeforeTool[0].hooks[0];
  assert.equal(h.type, "command");
  assert.match(h.command, /\$\{extensionPath\}\/hooks\/hosts\/gemini\.mjs" pre-write$/);
  assert.equal(h.timeout, 10000, "Gemini timeouts are milliseconds");
  const cmds = fs.readdirSync(path.join(dir, "commands", "drip")).filter((f) => f.endsWith(".toml"));
  for (const c of ["ui", "logo", "motion"]) assert.ok(cmds.includes(`${c}.toml`), c);
  for (const f of cmds) {
    const t = read(path.join(dir, "commands", "drip", f));
    assert.match(t, /^description = ".+"\nprompt = """\n[\s\S]*\n"""\n$/, f);
    assert.match(t, /\{\{args\}\}/, `${f} takes {{args}}`);
    assert.ok(!/\$ARGUMENTS|ToolSearch|mcp__plugin_drip/.test(t), f);
  }
  assert.match(read(path.join(dir, "agents", "critic.md")), /^---\nname: drip-critic\n[\s\S]*kind: local\ntools:\n {2}- read_file/);
  assert.ok(fs.existsSync(path.join(dir, "skills", "drip-ui", "SKILL.md")));
});

test("gemini: install builds the extension folder and links it when gemini is on PATH; uninstall removes it", { skip: !built }, async () => {
  const home = tmp("gem");
  const r = await hosts.install("gemini", opts(home));
  const dest = path.join(home, ".drip", "hosts", "gemini-extension");
  assert.equal(r.linked, false);
  assert.match(r.warnings.join("\n"), /gemini was not found[\s\S]*superseded by the Antigravity CLI/);
  for (const rel of ["gemini-extension.json", "GEMINI.md", "hooks/hooks.json", "hooks/hosts/gemini.mjs", "mcp/dist/drip-mcp.mjs", "commands/drip/ui.toml", "skills/drip/SKILL.md", "agents/critic.md"]) assert.ok(fs.existsSync(path.join(dest, rel)), rel);
  assert.ok(!fs.existsSync(path.join(dest, "agents", "builder.md")) && !fs.existsSync(path.join(dest, "agents", "scout.md")), "only the Gemini-format critic agent");
  assert.ok(!/CLAUDE_PLUGIN_ROOT/.test(read(path.join(dest, "hooks", "hooks.json"))), "hooks/hooks.json is Gemini's, not Claude's");
  const doc = await hosts.doctor("gemini", opts(home, { machine: false }));
  assert.equal(doc.ok, true, JSON.stringify(doc.checks.filter((c) => c.status === "fail")));
  await hosts.uninstall("gemini", opts(home));
  assert.ok(!fs.existsSync(dest));

  const home2 = tmp("gem-path");
  const calls = [];
  const r2 = await hosts.install("gemini", opts(home2, { env: { PATH: fakeBin("gemini") }, run: (file, args) => (calls.push(args), { code: 0, stdout: "", stderr: "" }) }));
  assert.equal(r2.linked, true);
  assert.deepEqual(calls, [["extensions", "link", path.join(home2, ".drip", "hosts", "gemini-extension")]]);
  assert.match((await hosts.uninstall("gemini", opts(home2))).note, /gemini extensions uninstall drip/);
});

test("build:hosts --check covers hosts/antigravity and hosts/gemini; no repo-root gemini manifest", () => {
  const files = Object.keys(renderTemplates());
  for (const rel of ["antigravity/plugin.json", "antigravity/mcp_config.json", "antigravity/hooks.json", "antigravity/agents/critic.md", "antigravity/rules/AGENTS.md", "gemini/gemini-extension.json", "gemini/GEMINI.md", "gemini/hooks/hooks.json", "gemini/commands/drip/ui.toml"]) assert.ok(files.includes(rel), rel);
  const check = () => spawnSync(process.execPath, [path.join(root, "mcp", "build-hosts.mjs"), "--check"], { encoding: "utf8" });
  assert.equal(check().status, 0, check().stderr);
  // A stale generated file is reported by name (and the file is put back).
  assert.ok(!fs.existsSync(path.join(root, "gemini-extension.json")), "no root gemini-extension.json: a GitHub install would load the Claude Code hooks/hooks.json as Gemini hooks");
  for (const [f, name] of [[path.join(root, "hosts", "gemini", "GEMINI.md"), /gemini\/GEMINI\.md/]]) {
    const keep = fs.readFileSync(f);
    try {
      fs.writeFileSync(f, "stale");
      const bad = check();
      assert.equal(bad.status, 1);
      assert.match(bad.stderr, name);
    } finally {
      fs.writeFileSync(f, keep);
    }
  }
});

// Antigravity and Gemini adapters, with sample payloads in each host's shape.

function runHome(host, event, payload, project, home = tmp("home")) {
  const r = spawnSync(process.execPath, [path.join(root, "hooks", "hosts", `${host}.mjs`), event], { input: JSON.stringify(payload), encoding: "utf8", env: { ...adapterEnv(project), HOME: home, USERPROFILE: home }, timeout: 30000 });
  return { ...r, json: r.stdout.trim() ? JSON.parse(r.stdout) : null, home };
}

test("antigravity adapter: camelCase payloads in, deny out; other tools and logic files pass; the first payload is logged once", () => {
  const project = projectWithTask();
  const home = tmp("agyhome");
  const hero = { sessionId: "a1", workspace: project, hookEventName: "PreToolUse", toolName: "write_to_file", toolInput: { TargetFile: path.join(project, "src", "Hero.tsx"), CodeContent: "export const H = () => <div className=\"p-4 bg-red-500\" />" } };
  const deny = runHome("antigravity", "pre-write", hero, project, home);
  assert.equal(deny.status, 0, deny.stderr);
  assert.equal(deny.json.decision, "deny");
  assert.match(deny.json.reason, /^\[Drip\] Not yet/);
  assert.ok(!/ToolSearch|mcp__plugin_drip/.test(deny.json.reason));
  // The chunked edit tool, a logic file, a shell command.
  const chunks = runHome("antigravity", "pre-write", { workspace: project, toolName: "multi_replace_file_content", toolInput: { TargetFile: path.join(project, "src", "Nav.tsx"), ReplacementChunks: [{ ReplacementContent: "<nav className=\"p-4\" />" }] } }, project, home);
  assert.equal(chunks.json.decision, "deny");
  assert.equal(runHome("antigravity", "pre-write", { workspace: project, toolName: "write_to_file", toolInput: { TargetFile: path.join(project, "util.js"), CodeContent: "export const a = 1;" } }, project, home).json, null);
  assert.equal(runHome("antigravity", "pre-write", { workspace: project, toolName: "run_command", toolInput: { CommandLine: "ls" } }, project, home).json, null);
  const log = rj(path.join(home, ".drip", "hosts", "antigravity-payload.json"));
  assert.equal(log["pre-write"].payload.toolName, "write_to_file", "the first payload is kept");
  assert.equal(log["pre-write"].payload.toolInput.TargetFile, hero.toolInput.TargetFile);
});

test("antigravity adapter: post-write records UI, stop continues until a fit check, session start adds context, drip_start binds the session", () => {
  const project = projectWithTask({ brief: { at: new Date().toISOString() } });
  const home = tmp("agyhome2");
  const post = runHome("antigravity", "post-write", { sessionId: "a2", workspace: project, toolName: "write_to_file", toolInput: { TargetFile: path.join(project, "src", "Card.tsx"), CodeContent: "<div className=\"p-4\">x</div>" } }, project, home);
  assert.equal(post.status, 0, post.stderr);
  assert.ok(loadState(project).task.uiWrites.some((w) => w.file.endsWith("Card.tsx")));
  const stop = runHome("antigravity", "stop", { sessionId: "a2", workspace: project }, project, home);
  assert.equal(stop.json.decision, "continue");
  assert.match(stop.json.reason, /\[Drip\] You changed UI/);
  assert.equal(runHome("antigravity", "stop", {}, tmp("agy-empty"), home).json, null, "no task, no stop gate");
  const start = runHome("antigravity", "session-start", { sessionId: "a3", workspace: project }, project, home);
  assert.match(start.json.additionalContext, /they are theirs/);
  const id = loadState(project).task.id;
  runHome("antigravity", "post-write", { sessionId: "a3", workspace: project, toolName: "drip_drip_start", toolResponse: `Started. task id ${id} ready` }, project, home);
  assert.equal(rj(path.join(project, ".drip", "state.json")).sessions.a3, id);
});

test("gemini adapter: BeforeTool deny is exit 2 with the reason on stderr; AfterTool records; AfterAgent denies until a fit check", () => {
  const project = projectWithTask();
  const base = { session_id: "g1", cwd: project };
  const deny = runHome("gemini", "pre-write", { ...base, hook_event_name: "BeforeTool", tool_name: "write_file", tool_input: { file_path: path.join(project, "src", "Hero.tsx"), content: "export const H = () => <div className=\"p-4 bg-red-500\" />" } }, project);
  assert.equal(deny.status, 2);
  assert.match(deny.stderr, /^\[Drip\] Not yet/);
  assert.equal(deny.stdout, "");
  const replace = runHome("gemini", "pre-write", { ...base, tool_name: "replace", tool_input: { file_path: path.join(project, "src", "Nav.tsx"), old_string: "a", new_string: "<nav className=\"p-4\" />" } }, project);
  assert.equal(replace.status, 2);
  for (const ok of [{ tool_name: "write_file", tool_input: { file_path: path.join(project, "util.js"), content: "1" } }, { tool_name: "run_shell_command", tool_input: { command: "ls" } }, { tool_name: "read_file", tool_input: { file_path: "x.tsx" } }]) {
    const r = runHome("gemini", "pre-write", { ...base, ...ok }, project);
    assert.equal(r.status, 0);
    assert.equal(r.stderr, "");
  }
  const project2 = projectWithTask({ brief: { at: new Date().toISOString() } });
  runHome("gemini", "post-write", { session_id: "g2", cwd: project2, tool_name: "write_file", tool_input: { file_path: path.join(project2, "src", "Card.tsx"), content: "<div className=\"p-4\">x</div>" }, tool_response: { llmContent: "ok" } }, project2);
  assert.ok(loadState(project2).task.uiWrites.some((w) => w.file.endsWith("Card.tsx")));
  const stop = runHome("gemini", "stop", { session_id: "g2", cwd: project2, hook_event_name: "AfterAgent", stop_hook_active: false }, project2);
  assert.equal(stop.status, 0);
  assert.equal(stop.json.decision, "deny");
  assert.match(stop.json.reason, /\[Drip\] You changed UI/);
  const start = runHome("gemini", "session-start", { session_id: "g3", cwd: project2 }, project2);
  assert.match(start.json.hookSpecificOutput.additionalContext, /they are theirs/);
  const id = loadState(project2).task.id;
  runHome("gemini", "post-write", { session_id: "g3", cwd: project2, tool_name: "mcp_drip_drip_start", tool_response: { llmContent: `task id ${id}` } }, project2);
  assert.equal(rj(path.join(project2, ".drip", "state.json")).sessions.g3, id);
});
