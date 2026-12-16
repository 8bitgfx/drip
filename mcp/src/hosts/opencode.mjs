// OpenCode: ~/.config/opencode/{opencode.json, agents/drip-critic.md, skills/, AGENTS.md}.
// OpenCode's docs exist in two generations (V1 `mcp.<name>`, V2 `mcp.servers.<name>`); the installer follows the shape already
// in the user's config, defaults to V1. Built from the docs; not verified in the real app.
import fs from "node:fs";
import path from "node:path";
import { adaptText, criticMarkdown, hostRules } from "./adapt.mjs";
import { baseChecks, check, requireBuilt, summarize } from "./checks.mjs";
import { Changes, fwd, installSkills, isDripServer, readConfig, serverFile, undoManifest, writeBlockFile, writeConfig, removeJsonEntry } from "./common.mjs";

export const meta = {
  id: "opencode",
  label: "OpenCode",
  kind: "native",
  summary: "OpenCode: local MCP, the drip skill, read-only critic subagent.",
  capabilities: { mcpTools: "supported", imageResults: "unknown", skills: "supported", criticSubagent: "supported", mcpApps: "unknown" },
};

const dirs = (o) => {
  const base = o.env.XDG_CONFIG_HOME ? path.resolve(o.env.XDG_CONFIG_HOME) : path.join(o.home, ".config");
  const oc = path.join(base, "opencode");
  return { oc, json: path.join(oc, "opencode.json"), jsonc: path.join(oc, "opencode.jsonc"), plugin: path.join(oc, "plugins", "drip.js"), agents: path.join(oc, "agents"), skills: path.join(oc, "skills"), agentsMd: path.join(oc, "AGENTS.md") };
};

export function serverEntry(o) {
  return { type: "local", command: [o.node, serverFile(o)], environment: { CLAUDE_PLUGIN_ROOT: fwd(o.pluginRoot), DRIP_HOST: "opencode" }, enabled: true };
}

export function variantOf(cfg, forced) {
  if (forced === "v1" || forced === "v2") return forced;
  return cfg?.mcp?.servers && typeof cfg.mcp.servers === "object" ? "v2" : "v1";
}

export async function install(o) {
  requireBuilt(o);
  const d = dirs(o);
  const ch = new Changes(o, meta.id);
  const warnings = [];
  let cfgFile = d.json;
  if (!fs.existsSync(d.json) && fs.existsSync(d.jsonc)) {
    warnings.push(`${d.jsonc} exists (JSON with comments). Drip does not rewrite it; add this to it by hand: "mcp": { "drip": ${JSON.stringify(serverEntry(o))} }`);
    cfgFile = null;
  }
  let variant = "v1";
  if (cfgFile) {
    const cfg = readConfig(cfgFile);
    variant = variantOf(cfg, o.variant);
    const holder = variant === "v2" ? ((cfg.mcp = cfg.mcp || {}), (cfg.mcp.servers = cfg.mcp.servers || {})) : (cfg.mcp = cfg.mcp || {});
    if (holder.drip !== undefined && !isDripServer({ command: holder.drip?.command?.[0], args: holder.drip?.command?.slice(1) })) warnings.push(`${cfgFile} already has an mcp entry named drip that is not Drip's; left it alone.`);
    else {
      if (variant === "v2") {
        const { type, command, environment } = serverEntry(o);
        holder.drip = { type, command, environment };
      } else holder.drip = serverEntry(o);
      writeConfig(ch, cfgFile, cfg);
      ch.track({ kind: "entry", path: cfgFile, name: "drip", handler: "mcp", variant });
    }
  }
  // Drip 1.x installed a plugin that blocked writes; 2.x doesn't have one.
  if (fs.existsSync(d.plugin) && /installed by drip/i.test(fs.readFileSync(d.plugin, "utf8"))) {
    ch.note(`remove Drip 1.x plugin ${d.plugin}`);
    if (!o.dryRun) fs.rmSync(d.plugin, { force: true });
  }
  const skills = installSkills(ch, d.skills, (t) => adaptText(t, "opencode"));
  const critic = path.join(d.agents, "drip-critic.md");
  ch.write(critic, criticMarkdown("opencode", o.pluginRoot));
  ch.track({ kind: "file", path: critic });
  writeBlockFile(ch, d.agentsMd, hostRules("opencode"), "md");
  ch.save();
  return { ok: true, host: meta.id, dryRun: o.dryRun, variant, actions: ch.actions, skills: skills.length, warnings, restart: "Restart OpenCode to load the MCP server, agent and skills." };
}

export async function uninstall(o) {
  const r = undoManifest(o, meta.id, {
    mcp: (e) => removeJsonEntry(e.path, (cfg) => (e.variant === "v2" ? [cfg.mcp?.servers, "drip"] : [cfg.mcp, "drip"]), o.dryRun, (v) => isDripServer({ command: v?.command?.[0], args: v?.command?.slice(1) })),
  });
  return { ok: true, host: meta.id, dryRun: o.dryRun, removed: r.removed, note: r.removed.length ? "Only entries Drip added were removed. Backups of changed files are next to them (*.drip-backup-*)." : "Nothing of Drip's was found." };
}

export async function doctor(o) {
  const d = dirs(o);
  const checks = baseChecks(o);
  checks.push(fs.existsSync(d.oc) ? check("host", "ok", `${d.oc} found`) : check("host", "info", `${d.oc} not found (OpenCode is not set up on this machine)`));
  let cfg = {};
  try {
    cfg = readConfig(d.json);
  } catch (e) {
    checks.push(check("config", "fail", e.message));
  }
  const v = variantOf(cfg);
  const entry = v === "v2" ? cfg.mcp?.servers?.drip : cfg.mcp?.drip;
  checks.push(entry ? check("mcp", "ok", `Drip MCP server is in opencode.json (${v} layout)`) : check("mcp", "warn", "Drip MCP server is not in opencode.json", "Run: drip install --agent opencode"));
  checks.push(fs.existsSync(path.join(d.skills, "drip", "SKILL.md")) ? check("skills", "ok", `skills in ${d.skills}`) : check("skills", "warn", "Drip skills are not installed"));
  checks.push(fs.existsSync(path.join(d.agents, "drip-critic.md")) ? check("critic", "ok", "drip-critic subagent installed (edit and bash denied)") : check("critic", "warn", "drip-critic subagent not installed"));
  return summarize(meta.id, checks);
}
