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

test("codex: install writes config.toml, the drip skill, agent and rules, strips Drip 1.x hooks; uninstall restores the user's files", { skip: !built }, async () => {
  const home = tmp("codex");
  const codexDir = path.join(home, ".codex");
  fs.mkdirSync(codexDir, { recursive: true });
  const userToml = '# my settings\nmodel = "gpt-x"\n\n[mcp_servers.other]\ncommand = "node"\nargs = ["other.js"]\n';
  const userHooks = { hooks: { Stop: [{ hooks: [{ type: "command", command: "echo mine" }] }] } };
  fs.writeFileSync(path.join(codexDir, "config.toml"), userToml);
  // A Drip 1.x install left its hooks here, next to the user's own.
  const oldHooks = structuredClone(userHooks);
  oldHooks.hooks.Stop.push({ hooks: [{ type: "command", command: 'node "/old/drip/hooks/hosts/codex.mjs" Stop' }] });
  oldHooks.hooks.PreToolUse = [{ matcher: "apply_patch", hooks: [{ type: "command", command: 'node "/old/drip/hooks/hosts/codex.mjs" PreToolUse' }] }];
  fs.writeFileSync(path.join(codexDir, "hooks.json"), JSON.stringify(oldHooks, null, 2));
  fs.writeFileSync(path.join(codexDir, "AGENTS.md"), "# My rules\nBe nice.\n");

  const r = await hosts.install("codex", opts(home));
  assert.equal(r.ok, true);
  const toml = miniToml(read(path.join(codexDir, "config.toml")));
  assert.equal(toml.model, "gpt-x");
  assert.deepEqual(toml.mcp_servers.other.args, ["other.js"]);
  assert.equal(toml.mcp_servers.drip.command, "node");
  assert.ok(fs.existsSync(toml.mcp_servers.drip.args[0]), "server path exists");
  assert.equal(toml.mcp_servers.drip.env.DRIP_HOST, "codex");
  assert.deepEqual(rj(path.join(codexDir, "hooks.json")), userHooks, "Drip's old hooks are gone, the user's stay");
  assert.ok(fs.existsSync(path.join(home, ".agents", "skills", "drip", "SKILL.md")));
  assert.ok(!/ToolSearch|mcp__plugin_drip/.test(read(path.join(home, ".agents", "skills", "drip", "SKILL.md"))));
  assert.deepEqual(fs.readdirSync(path.join(home, ".agents", "skills")), ["drip"], "one skill, the rest comes from drip_guide");
  const agent = miniToml(read(path.join(codexDir, "agents", "drip-critic.toml")).split("developer_instructions")[0]);
  assert.equal(agent.name, "drip-critic");
  assert.match(read(path.join(codexDir, "AGENTS.md")), /# My rules[\s\S]*Drip/);
  assert.ok(fs.readdirSync(codexDir).some((f) => f.startsWith("config.toml.drip-backup-")), "backup made");
  assert.ok(fs.existsSync(path.join(home, ".drip", "hosts", "codex.json")));

  // Installing twice does not duplicate anything.
  await hosts.install("codex", opts(home));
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

test("cursor: install merges mcp.json, strips old hooks, adds the drip skill, critic and a project rule; uninstall keeps user entries", { skip: !built }, async () => {
  const home = tmp("cursor");
  const project = tmp("cursor-project");
  const cur = path.join(home, ".cursor");
  fs.mkdirSync(cur, { recursive: true });
  const userMcp = { mcpServers: { mine: { command: "node", args: ["m.js"] } } };
  const userHooks = { version: 1, hooks: { stop: [{ command: "./mine.sh" }] } };
  fs.writeFileSync(path.join(cur, "mcp.json"), JSON.stringify(userMcp));
  fs.writeFileSync(path.join(cur, "hooks.json"), JSON.stringify({ version: 1, hooks: { stop: [...userHooks.hooks.stop, { command: 'node "/old/drip/hooks/hosts/cursor.mjs" stop' }], preToolUse: [{ command: 'node "/old/drip/hooks/hosts/cursor.mjs" preToolUse' }] } }));
  const r = await hosts.install("cursor", opts(home, { project }));
  assert.equal(r.ok, true);
  const mcp = rj(path.join(cur, "mcp.json"));
  assert.deepEqual(mcp.mcpServers.mine, userMcp.mcpServers.mine);
  assert.equal(mcp.mcpServers.drip.env.DRIP_PROJECT_DIR, "${workspaceFolder}");
  assert.ok(fs.existsSync(mcp.mcpServers.drip.args[0]));
  const hooks = rj(path.join(cur, "hooks.json"));
  assert.deepEqual(hooks, userHooks);
  const critic = read(path.join(cur, "agents", "drip-critic.md"));
  assert.match(critic, /^---\nname: drip-critic\n[\s\S]*readonly: true\n---/);
  assert.match(read(path.join(project, ".cursor", "rules", "drip.mdc")), /^---\ndescription: [\s\S]*alwaysApply: (true|false)\n---/);
  assert.ok(fs.existsSync(path.join(cur, "skills", "drip", "SKILL.md")));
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

test("opencode: install follows the user's config layout; agent, skill; uninstall", { skip: !built }, async () => {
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
  assert.ok(!fs.existsSync(path.join(oc, "plugins", "drip.js")), "no hook plugin");
  assert.match(read(path.join(oc, "agents", "drip-critic.md")), /mode: subagent\npermission:\n {2}edit: deny\n {2}bash: deny/);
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
  for (const h of list.filter((x) => x.installable)) for (const k of ["mcpTools", "skills", "criticSubagent"]) assert.ok(["supported", "partial", "unsupported", "unknown"].includes(h.capabilities[k]), `${h.id}.${k}`);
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
  assert.ok(!fs.existsSync(path.join(dir, "hooks")), "no hooks in the package");
  for (const rel of ["skills/drip/SKILL.md", "skills/drip/playbook.md", "content/rules/hard-rules.md", "content/data/slop.json", "content/kit/base.css", ".claude-plugin/plugin.json", "mcp/src/core/state.mjs", "skills/emil-design-eng/SKILL.md"]) assert.ok(fs.existsSync(path.join(dir, rel)), rel);
  assert.ok(!fs.existsSync(path.join(dir, "node_modules")));
  assert.ok(!/ToolSearch/.test(read(path.join(dir, "skills", "drip", "SKILL.md"))));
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
  assert.ok(!fs.existsSync(path.join(dir, "hooks.json")), "no hooks");
  const critic = get("agents/critic.md");
  assert.match(critic, /^---\nname: drip-critic\n[\s\S]*tools: \[read_file, list_dir\]\nmodel: inherit\ncommandExecutionPolicy: off\n---/);
  assert.match(get("agents/builder.md"), /^---\nname: drip-builder\n[\s\S]*model: flash\n[\s\S]*---/);
  const rule = get("rules/AGENTS.md");
  assert.match(rule, /^---\ntrigger: always_on\n---/);
  assert.ok(Buffer.byteLength(rule) < 2048, "the rule stays under 2 KB");
  assert.match(get("skills/drip-ui/SKILL.md"), /^---\nname: drip-ui\ndescription: /);
  assert.ok(!/ToolSearch|mcp__plugin_drip|AskUserQuestion|\$ARGUMENTS/.test(get("skills/drip-ui/SKILL.md")));
  assert.ok(!fs.existsSync(path.join(dir, "commands")), "no commands/ folder (Antigravity does not load it)");
  return { mcp };
}

test("antigravity: the generated template matches the manifest schema and Antigravity's agent and rule shapes", () => {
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
  const { mcp } = assertAntigravityTemplate((rel) => read(path.join(dest, rel)), dest);
  assert.ok(fs.existsSync(mcp.mcpServers.drip.args[0]) && mcp.mcpServers.drip.args[0].startsWith(dest.split(path.sep).join("/")), "absolute server path inside the plugin");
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
  assert.ok(!fs.existsSync(path.join(dir, "hooks")), "no hooks");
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
  for (const rel of ["gemini-extension.json", "GEMINI.md", "mcp/dist/drip-mcp.mjs", "commands/drip/ui.toml", "skills/drip/SKILL.md", "agents/critic.md"]) assert.ok(fs.existsSync(path.join(dest, rel)), rel);
  assert.ok(!fs.existsSync(path.join(dest, "agents", "builder.md")) && !fs.existsSync(path.join(dest, "agents", "scout.md")), "only the Gemini-format critic agent");
  assert.ok(!fs.existsSync(path.join(dest, "hooks")), "no hooks");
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
  for (const rel of ["antigravity/plugin.json", "antigravity/mcp_config.json", "antigravity/agents/critic.md", "antigravity/rules/AGENTS.md", "gemini/gemini-extension.json", "gemini/GEMINI.md", "gemini/commands/drip/ui.toml"]) assert.ok(files.includes(rel), rel);
  const check = () => spawnSync(process.execPath, [path.join(root, "mcp", "build-hosts.mjs"), "--check"], { encoding: "utf8" });
  assert.equal(check().status, 0, check().stderr);
  // A stale generated file is reported by name (and the file is put back).
  assert.ok(!fs.existsSync(path.join(root, "gemini-extension.json")), "no root gemini-extension.json: hosts/gemini is the extension");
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
