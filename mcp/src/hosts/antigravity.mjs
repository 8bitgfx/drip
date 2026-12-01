// Antigravity (agy, the Antigravity CLI and IDE): a plugin folder, ~/.gemini/config/plugins/drip, built from the shared sources.
// Antigravity replaced Gemini CLI for consumer tiers on 2026-06-18 (see gemini.mjs for the legacy extension).
// Format facts and what is unverified: docs/HOSTS.md. Built from the docs; not run in the real app.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { builderMarkdown, commandSkills, criticMarkdown, hostRules } from "./adapt.mjs";
import { baseChecks, check, requireBuilt, summarize } from "./checks.mjs";
import { Changes, SKILL_MARK, hookFile, readManifest, serverFile, undoManifest } from "./common.mjs";
import { copyRuntime, pluginDescription, pluginVersion, writeJsonFile } from "./packages.mjs";

export const meta = {
  id: "antigravity",
  label: "Antigravity",
  kind: "native",
  summary: "Antigravity (agy): a plugin with the local Drip server, skills, hooks (write gate, stop gate), critic and builder subagents, an always-on rule.",
  capabilities: { mcpTools: "supported", imageResults: "unknown", skills: "supported", writeHook: "supported", stopHook: "supported", sessionStart: "supported", criticSubagent: "supported", mcpApps: "unknown" },
};

/** Keys plugin.json may hold (the schema has additionalProperties: false). */
export const MANIFEST_KEYS = ["$schema", "name", "displayName", "description", "version", "logo", "suggestedPrompts", "skills", "author", "homepage", "repository", "license", "keywords", "extensions"];

export const REPOSITORY = "https://github.com/8bitgfx/drip";

// Antigravity's own file tools, as far as known (unverified); the adapter also matches by pattern.
export const WRITE_TOOLS = "write_to_file|replace_file_content|multi_replace_file_content";
export const MCP_START = "drip_start|drip_drip_start";

const dirs = (o) => ({
  staging: path.join(o.home, ".drip", "hosts", "antigravity-plugin"),
  target: path.join(o.home, ".gemini", "config", "plugins", "drip"),
});

export function pluginJson(root) {
  return {
    name: "drip",
    displayName: "Drip",
    description: pluginDescription(root),
    version: pluginVersion(root),
    logo: "logo.png",
    suggestedPrompts: ["Design a pricing page for my app", "Make a logo for a sourdough bakery", "Polish this screen, it looks generic"],
    license: "MIT",
    repository: REPOSITORY,
  };
}

export function mcpConfig(o) {
  return { mcpServers: { drip: { command: o.node, args: [serverFile(o)], env: { DRIP_HOST: "antigravity" } } } };
}

/** Antigravity hooks.json: { "<hookName>": { "<Event>": [{ matcher?, hooks: [{ command, timeout }] }] } }. */
export function hooksJson(o) {
  const h = (ev) => ({ command: `${o.node} "${hookFile(o, "antigravity")}" ${ev}`, timeout: 10 });
  return {
    drip: {
      SessionStart: [{ hooks: [h("session-start")] }],
      PreToolUse: [{ matcher: WRITE_TOOLS, hooks: [h("pre-write")] }],
      PostToolUse: [
        { matcher: WRITE_TOOLS, hooks: [h("post-write")] },
        { matcher: MCP_START, hooks: [h("post-write")] },
      ],
      Stop: [{ hooks: [h("stop")] }],
    },
  };
}

export const ruleFile = (text) => `---\ntrigger: always_on\n---\n\n${text}`;

/** Everything in the plugin that is text, as { relPath: content }. `o` is a template (placeholder root) or the real install. */
export function pluginFiles(o, root) {
  const out = {};
  const json = (rel, data) => (out[rel] = `${JSON.stringify(data, null, 2)}\n`);
  json("plugin.json", pluginJson(root));
  json("mcp_config.json", mcpConfig(o));
  json("hooks.json", hooksJson(o));
  out["agents/critic.md"] = criticMarkdown("antigravity", root);
  out["agents/builder.md"] = builderMarkdown("antigravity", root);
  out["rules/AGENTS.md"] = ruleFile(hostRules("antigravity", "full"));
  Object.assign(out, commandSkills("antigravity", root));
  return out;
}

/** Build the whole plugin folder at `dest`: the runtime (server, hook adapters, adapted skills, data) plus the files above. */
export function buildPlugin(o, dest) {
  copyRuntime(o.pluginRoot, dest, "antigravity");
  fs.rmSync(path.join(dest, "agents"), { recursive: true, force: true }); // Claude-format agents would be loaded as Antigravity agents
  const own = { ...o, pluginRoot: dest };
  for (const [rel, content] of Object.entries(pluginFiles(own, o.pluginRoot))) {
    const f = path.join(dest, rel);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, content);
  }
  const icon = path.join(o.pluginRoot, ".claude-plugin", "icon.png");
  if (fs.existsSync(icon)) fs.copyFileSync(icon, path.join(dest, "logo.png"));
  else {
    const m = JSON.parse(fs.readFileSync(path.join(dest, "plugin.json"), "utf8"));
    delete m.logo;
    writeJsonFile(path.join(dest, "plugin.json"), m);
  }
  fs.writeFileSync(path.join(dest, SKILL_MARK), "Built by drip install --agent antigravity. Remove with: drip uninstall --agent antigravity\n");
}

/** Is `bin` on PATH? Looks in o.env.PATH only, so tests (which pass no PATH) never find the real one. */
export function onPath(o, bin) {
  const dirsOnPath = String(o.env.PATH || o.env.Path || "").split(path.delimiter).filter(Boolean);
  const exts = o.platform === "win32" ? ["", ".exe", ".cmd", ".bat"] : [""];
  for (const d of dirsOnPath) for (const e of exts) if (fs.existsSync(path.join(d, `${bin}${e}`))) return path.join(d, `${bin}${e}`);
  return null;
}

/** Run a CLI. `o.run` is injectable for tests; the default is spawnSync. */
export function runCli(o, file, args) {
  if (typeof o.run === "function") return o.run(file, args);
  const r = spawnSync(file, args, { encoding: "utf8", timeout: 60000, windowsHide: true, shell: /\.(cmd|bat)$/i.test(file) });
  return { code: r.status ?? 1, stdout: r.stdout || "", stderr: r.stderr || "" };
}

export async function install(o) {
  requireBuilt(o);
  const d = dirs(o);
  const ch = new Changes(o, meta.id);
  const warnings = [];
  const agy = onPath(o, "agy");
  let dest = d.target;
  let viaAgy = false;

  if (agy) {
    dest = d.staging;
    ch.note(`build plugin folder ${dest}`);
    ch.note(`run: agy plugin install ${dest}`);
  } else ch.note(`build plugin folder ${dest}`);

  const foreign = !agy && fs.existsSync(dest) && !fs.existsSync(path.join(dest, SKILL_MARK));
  if (foreign) {
    warnings.push(`${dest} already exists and is not Drip's; left it alone. Move it away, then run install again.`);
    return { ok: true, host: meta.id, dryRun: o.dryRun, plugin: dest, actions: ch.actions, warnings, restart: "Nothing was installed." };
  }
  if (!o.dryRun) {
    buildPlugin(o, dest);
    if (agy) {
      const v = runCli(o, agy, ["plugin", "validate", "--strict", dest]);
      if (v.code !== 0) warnings.push(`agy plugin validate --strict reported problems: ${(v.stderr || v.stdout).trim().slice(0, 400)}`);
      const r = runCli(o, agy, ["plugin", "install", dest]);
      viaAgy = r.code === 0;
      if (!viaAgy) {
        warnings.push(`agy plugin install failed (${(r.stderr || r.stdout).trim().slice(0, 300)}); the built folder is at ${dest}. Run \`agy plugin install ${dest}\` yourself.`);
      }
    }
  }
  ch.track({ kind: "dir", path: dest });
  ch.save({ viaAgy, agy: agy || null });
  if (!agy) warnings.push(`agy was not found on PATH, so the plugin was copied to ${dest}. Antigravity loads plugins from there; if it does not, install agy and run \`agy plugin install ${dest}\`.`);
  warnings.push("The plugin's file layout, the hook payloads and the write tool names follow the published docs and were not run in Antigravity. The first hook payload is saved to ~/.drip/hosts/antigravity-payload.json (values shortened) so a real run can confirm them.");
  warnings.push("Antigravity prefixes a plugin's MCP tool names; the skills tell the agent to use the names its tool list shows.");
  return { ok: true, host: meta.id, dryRun: o.dryRun, plugin: dest, viaAgy, actions: ch.actions, warnings, restart: "Restart Antigravity (or start a new session) to load the plugin." };
}

export async function uninstall(o) {
  const man = readManifest(o, meta.id);
  const r = undoManifest(o, meta.id);
  const note = !r.removed.length ? "Nothing of Drip's was found." : man?.viaAgy ? "Also run `agy plugin uninstall drip` so Antigravity forgets the plugin." : "Removed the plugin folder.";
  return { ok: true, host: meta.id, dryRun: o.dryRun, removed: r.removed, note };
}

export async function doctor(o) {
  const d = dirs(o);
  const checks = baseChecks(o, ["antigravity"]);
  const where = [d.target, d.staging].find((p) => fs.existsSync(path.join(p, "plugin.json")));
  checks.push(onPath(o, "agy") ? check("agy", "ok", "agy is on PATH") : check("agy", "info", "agy is not on PATH (Antigravity CLI not installed here)"));
  if (!where) {
    checks.push(check("plugin", "warn", "Drip plugin folder not built", "Run: drip install --agent antigravity"));
    return summarize(meta.id, checks);
  }
  checks.push(check("plugin", "ok", where));
  try {
    const m = JSON.parse(fs.readFileSync(path.join(where, "plugin.json"), "utf8"));
    const extra = Object.keys(m).filter((k) => !MANIFEST_KEYS.includes(k));
    checks.push(extra.length ? check("manifest", "fail", `plugin.json has keys the schema rejects: ${extra.join(", ")}`) : check("manifest", "ok", "plugin.json keys are all in the schema"));
    const mcp = JSON.parse(fs.readFileSync(path.join(where, "mcp_config.json"), "utf8"));
    const server = mcp.mcpServers?.drip?.args?.[0];
    checks.push(server && fs.existsSync(server) ? check("mcp", "ok", "mcp_config.json points at the Drip server") : check("mcp", "fail", `mcp_config.json points at a missing file: ${server}`, "Run: drip install --agent antigravity"));
  } catch (e) {
    checks.push(check("plugin-files", "fail", e.message));
  }
  checks.push(fs.existsSync(path.join(where, "skills", "drip", "SKILL.md")) ? check("skills", "ok", "skills are in the plugin") : check("skills", "warn", "skills are missing from the plugin"));
  checks.push(fs.existsSync(path.join(where, "agents", "critic.md")) ? check("critic", "ok", "drip-critic agent in the plugin") : check("critic", "warn", "drip-critic agent missing"));
  return summarize(meta.id, checks);
}
