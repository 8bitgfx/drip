// Claude Code: the native plugin, installed for real. With the `claude` CLI on PATH it runs
//   claude plugin marketplace add 8bitgfx/drip   and   claude plugin install drip@drip-design
// and checks the plugin list. Without it (the desktop app's Code tab, a sandbox), it installs the plugin the way the
// CLI does: the marketplace clone, the versioned cache copy, installed_plugins.json, known_marketplaces.json and
// enabledPlugins in ~/.claude/settings.json. Either way Claude Code loads it on its next start.
import fs from "node:fs";
import path from "node:path";
import { onPath, runCli } from "./antigravity.mjs";
import { check, summarize } from "./checks.mjs";
import { Changes, readConfig, readManifest, writeConfig } from "./common.mjs";
import { pluginVersion } from "../core/paths.mjs";

export const REPO = "8bitgfx/drip";
export const MARKET = "drip-design";
export const PLUGIN = `drip@${MARKET}`;

export const meta = {
  id: "claude-code",
  label: "Claude Code",
  kind: "native",
  summary: "Claude Code: the full plugin (skills, critic and builder agents, hooks, the local server), from this repository's marketplace.",
  capabilities: { mcpTools: "supported", imageResults: "supported", skills: "supported", writeHook: "supported", stopHook: "supported", sessionStart: "supported", criticSubagent: "supported", mcpApps: "unknown" },
};

const settingsFile = (o) => path.join(o.home, ".claude", "settings.json");
const pluginsDir = (o) => path.join(o.home, ".claude", "plugins");
const GIT_URL = `https://github.com/${REPO}.git`;
const COPY = ["mcp/dist", "mcp/src", "mcp/package.json", "hooks", "skills", "agents", "commands", "content", "hosts", ".claude-plugin", "plugin.json", "mcp.json", "README.md", "LICENSE", "CREDITS.md", "AGENTS.md"];
const copyRuntime = (from, to) => {
  fs.rmSync(to, { recursive: true, force: true });
  for (const rel of COPY) if (fs.existsSync(path.join(from, rel))) fs.cpSync(path.join(from, rel), path.join(to, rel), { recursive: true, filter: (f) => !/[\\/](node_modules|\.git)([\\/]|$)/.test(f) });
};

/** No claude CLI: write what `claude plugin install` writes, from the files this command runs from. */
function installDirect(o, ch) {
  const version = pluginVersion(o.pluginRoot) || "0.0.0";
  const now = new Date().toISOString();
  const market = path.join(pluginsDir(o), "marketplaces", MARKET);
  const git = onPath(o, "git");
  if (!fs.existsSync(path.join(market, ".claude-plugin", "marketplace.json"))) {
    ch.note(git ? `git clone ${GIT_URL} ${market}` : `copy the marketplace to ${market}`);
    const r = git ? runCli(o, git, ["clone", "--depth", "1", GIT_URL, market]) : { code: 1 };
    if (r.code !== 0) copyRuntime(o.pluginRoot, market);
  }
  const cache = path.join(pluginsDir(o), "cache", MARKET, "drip", version);
  ch.note(`copy Drip ${version} to ${cache}`);
  copyRuntime(o.pluginRoot, cache);
  const kmFile = path.join(pluginsDir(o), "known_marketplaces.json");
  const km = readConfig(kmFile);
  if (!km[MARKET]) {
    km[MARKET] = { source: { source: "git", url: GIT_URL }, installLocation: market, lastUpdated: now };
    writeConfig(ch, kmFile, km);
  }
  const ipFile = installedFile(o);
  const ip = readConfig(ipFile);
  ip.version = ip.version || 2;
  ip.plugins = ip.plugins || {};
  const prev = (ip.plugins[PLUGIN] || [])[0];
  ip.plugins[PLUGIN] = [{ scope: "user", installPath: cache, version, installedAt: prev?.installedAt || now, lastUpdated: now }];
  writeConfig(ch, ipFile, ip);
  ch.track({ kind: "dir", path: cache });
}
const installedFile = (o) => path.join(o.home, ".claude", "plugins", "installed_plugins.json");

/** Is Drip in Claude Code's installed plugins list? Returns its record or null. */
export function installedRecord(o) {
  try {
    const j = JSON.parse(fs.readFileSync(installedFile(o), "utf8"));
    const rec = j.plugins?.[PLUGIN];
    return Array.isArray(rec) ? rec[0] || null : rec || null;
  } catch {
    return null;
  }
}

function enableInSettings(o, ch) {
  const file = settingsFile(o);
  const cfg = readConfig(file);
  const before = JSON.stringify(cfg);
  cfg.extraKnownMarketplaces = { ...(cfg.extraKnownMarketplaces || {}), [MARKET]: cfg.extraKnownMarketplaces?.[MARKET] || { source: { source: "git", url: GIT_URL } } };
  cfg.enabledPlugins = { ...(cfg.enabledPlugins || {}), [PLUGIN]: true };
  if (JSON.stringify(cfg) !== before) writeConfig(ch, file, cfg);
  ch.track({ kind: "entry", path: file, name: "claude-code-plugin" });
}

export async function install(o) {
  const ch = new Changes(o, meta.id);
  const warnings = [];
  const claude = onPath(o, "claude");
  let viaCli = false;
  if (claude) {
    ch.note(`run: claude plugin marketplace add ${REPO}`);
    ch.note(`run: claude plugin install ${PLUGIN}`);
    if (!o.dryRun) {
      const m = runCli(o, claude, ["plugin", "marketplace", "add", REPO]);
      if (m.code !== 0 && !/already/i.test(m.stderr + m.stdout)) warnings.push(`claude plugin marketplace add failed: ${(m.stderr || m.stdout).trim().slice(0, 300)}`);
      const r = runCli(o, claude, ["plugin", "install", PLUGIN]);
      viaCli = r.code === 0 || /already installed/i.test(r.stderr + r.stdout);
      if (!viaCli) warnings.push(`claude plugin install failed: ${(r.stderr || r.stdout).trim().slice(0, 300)}`);
    }
  }
  // No CLI (or it failed): install the files directly. Settings always: the plugin is enabled on the next start.
  let direct = false;
  if (!viaCli) {
    ch.note(`install ${PLUGIN} into ${pluginsDir(o)} directly (no working claude CLI)`);
    if (!o.dryRun) {
      installDirect(o, ch);
      direct = true;
    }
  }
  ch.note(`enable ${PLUGIN} in ${settingsFile(o)}`);
  if (!o.dryRun) enableInSettings(o, ch);
  ch.save({ viaCli, direct, claude: claude || null });
  if (direct) warnings.push(`Installed without the claude CLI (copied into ${pluginsDir(o)}, as the CLI would). If Claude Code doesn't list Drip after a restart, run /plugin install ${PLUGIN} in it.`);
  return { ok: true, host: meta.id, dryRun: o.dryRun, viaCli, direct, installed: !!installedRecord(o), actions: ch.actions, warnings, restart: "Restart Claude Code (or open a new session), then run /drip:ui." };
}

export async function uninstall(o) {
  const man = readManifest(o, meta.id);
  const ch = new Changes(o, meta.id);
  const removed = [];
  const file = settingsFile(o);
  if (fs.existsSync(file)) {
    const cfg = readConfig(file);
    if (cfg.enabledPlugins?.[PLUGIN] !== undefined || cfg.extraKnownMarketplaces?.[MARKET]) {
      delete cfg.enabledPlugins?.[PLUGIN];
      if (cfg.extraKnownMarketplaces) delete cfg.extraKnownMarketplaces[MARKET];
      if (!o.dryRun) writeConfig(ch, file, cfg);
      removed.push(`${file}: ${PLUGIN}`);
    }
  }
  const claude = onPath(o, "claude");
  if (claude && !o.dryRun) runCli(o, claude, ["plugin", "uninstall", PLUGIN]);
  if (!o.dryRun) fs.rmSync(path.join(o.home, ".drip", "hosts", `${meta.id}.json`), { force: true });
  return { ok: true, host: meta.id, dryRun: o.dryRun, removed, note: claude ? "Ran claude plugin uninstall too." : man ? "Removed from settings; run /plugin uninstall drip in Claude Code if it is still listed." : "Nothing of Drip's was found." };
}

export async function doctor(o) {
  const checks = [];
  const rec = installedRecord(o);
  checks.push(rec ? check("plugin", "ok", `installed ${rec.version || ""} at ${rec.installPath || "?"}`) : check("plugin", "warn", "Drip is not in Claude Code's installed plugins", "Run: drip install --agent claude-code, then restart Claude Code"));
  let cfg = {};
  try {
    cfg = readConfig(settingsFile(o));
  } catch {
    /* unreadable: reported by the plugin check */
  }
  checks.push(cfg.enabledPlugins?.[PLUGIN] ? check("enabled", "ok", `${PLUGIN} enabled in settings`) : check("enabled", rec ? "info" : "warn", `${PLUGIN} is not enabled in ${settingsFile(o)}`));
  checks.push(onPath(o, "claude") ? check("cli", "ok", "claude CLI on PATH") : check("cli", "info", "claude CLI not on PATH (the desktop app installs from settings on start)"));
  return summarize(meta.id, checks);
}
