// Gemini CLI (legacy; Antigravity replaced it for consumer tiers on 2026-06-18, enterprise users keep it): an extension folder.
// install builds it in ~/.drip/hosts/gemini-extension and runs `gemini extensions link <dir>` when gemini is on PATH.
// Built from the Gemini CLI extension docs; not run in the real app. Unverified points: docs/HOSTS.md.
import fs from "node:fs";
import path from "node:path";
import { commandSkills, criticMarkdown, geminiCommands, hostRules } from "./adapt.mjs";
import { onPath, runCli } from "./antigravity.mjs";
import { baseChecks, check, requireBuilt, summarize } from "./checks.mjs";
import { Changes, SKILL_MARK, readManifest, undoManifest } from "./common.mjs";
import { copyRuntime, pluginDescription, pluginVersion } from "./packages.mjs";

export const meta = {
  id: "gemini",
  label: "Gemini CLI",
  kind: "native",
  summary: "Gemini CLI (legacy, replaced by Antigravity for consumer tiers): an extension with the local Drip server, /drip:* commands, skills, hooks and a critic subagent (preview).",
  capabilities: { mcpTools: "supported", imageResults: "unknown", skills: "supported", writeHook: "supported", stopHook: "supported", sessionStart: "supported", criticSubagent: "partial", mcpApps: "unknown" },
};

const dirs = (o) => ({ ext: path.join(o.home, ".drip", "hosts", "gemini-extension") });

/** gemini-extension.json. `context` is the context file: GEMINI.md in the extension folder, hosts/gemini/GEMINI.md for the repo-root copy. */
export function extensionJson(root, context = "GEMINI.md") {
  return {
    name: "drip",
    version: pluginVersion(root),
    description: pluginDescription(root),
    contextFileName: context,
    mcpServers: { drip: { command: "node", args: ["${extensionPath}${/}mcp${/}dist${/}drip-mcp.mjs"], env: { DRIP_HOST: "gemini" } } },
  };
}

/** hooks/hooks.json: { hooks: { <Event>: [{ matcher?, hooks: [{ type, command, timeout (ms) }] }] } }. Exit 2 blocks, stderr is the reason. */
export function hooksJson() {
  const h = (ev) => ({ type: "command", command: `node "\${extensionPath}/hooks/hosts/gemini.mjs" ${ev}`, timeout: 10000 });
  return {
    hooks: {
      SessionStart: [{ hooks: [h("session-start")] }],
      BeforeTool: [{ matcher: "write_file|replace", hooks: [h("pre-write")] }],
      AfterTool: [
        { matcher: "write_file|replace", hooks: [h("post-write")] },
        { matcher: "drip_start", hooks: [h("post-write")] },
      ],
      AfterAgent: [{ hooks: [h("stop")] }],
    },
  };
}

/** The text files of the extension (everything but the runtime), as { relPath: content }. */
export function extensionFiles(root) {
  const out = {};
  out["gemini-extension.json"] = `${JSON.stringify(extensionJson(root), null, 2)}\n`;
  out["GEMINI.md"] = hostRules("gemini", "full");
  out["hooks/hooks.json"] = `${JSON.stringify(hooksJson(), null, 2)}\n`;
  out["agents/critic.md"] = criticMarkdown("gemini", root);
  Object.assign(out, geminiCommands(root), commandSkills("gemini", root));
  return out;
}

/** The copy at the repo root, so `gemini extensions install https://github.com/8bitgfx/drip` finds a manifest. */
export const rootExtensionJson = (root) => `${JSON.stringify(extensionJson(root, "hosts/gemini/GEMINI.md"), null, 2)}\n`;

export function buildExtension(o, dest) {
  copyRuntime(o.pluginRoot, dest, "gemini");
  fs.rmSync(path.join(dest, "agents"), { recursive: true, force: true });
  for (const [rel, content] of Object.entries(extensionFiles(o.pluginRoot))) {
    const f = path.join(dest, rel);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, content);
  }
  fs.writeFileSync(path.join(dest, SKILL_MARK), "Built by drip install --agent gemini. Remove with: drip uninstall --agent gemini\n");
}

export async function install(o) {
  requireBuilt(o);
  const d = dirs(o);
  const ch = new Changes(o, meta.id);
  const warnings = [];
  const gemini = onPath(o, "gemini");
  ch.note(`build extension folder ${d.ext}`);
  if (gemini) ch.note(`run: gemini extensions link ${d.ext}`);
  let linked = false;
  if (!o.dryRun) {
    buildExtension(o, d.ext);
    if (gemini) {
      const r = runCli(o, gemini, ["extensions", "link", d.ext]);
      linked = r.code === 0;
      if (!linked) warnings.push(`gemini extensions link failed (${(r.stderr || r.stdout).trim().slice(0, 300)}); run \`gemini extensions link ${d.ext}\` yourself.`);
    }
  }
  ch.track({ kind: "dir", path: d.ext });
  ch.save({ linked });
  if (!gemini) warnings.push(`gemini was not found on PATH. When it is installed, run: gemini extensions link ${d.ext}`);
  warnings.push("Gemini CLI was superseded by the Antigravity CLI on 2026-06-18 for consumer tiers; use `drip install --agent antigravity` there. This extension is for Gemini CLI installs that remain (enterprise).");
  warnings.push("The extension layout, hook payloads and exit-code behaviour follow the published docs and were not run in Gemini CLI. Subagents are a preview feature there.");
  return { ok: true, host: meta.id, dryRun: o.dryRun, extension: d.ext, linked, actions: ch.actions, warnings, restart: "Start a new Gemini CLI session; /drip:ui and the other commands load from the extension." };
}

export async function uninstall(o) {
  const man = readManifest(o, meta.id);
  const r = undoManifest(o, meta.id);
  const note = !r.removed.length ? "Nothing of Drip's was found." : man?.linked ? "Also run `gemini extensions uninstall drip` so Gemini CLI drops the link." : "Removed the extension folder.";
  return { ok: true, host: meta.id, dryRun: o.dryRun, removed: r.removed, note };
}

export async function doctor(o) {
  const d = dirs(o);
  const checks = baseChecks(o, ["gemini"]);
  checks.push(onPath(o, "gemini") ? check("gemini", "ok", "gemini is on PATH") : check("gemini", "info", "gemini is not on PATH (Gemini CLI not installed here)"));
  if (!fs.existsSync(path.join(d.ext, "gemini-extension.json"))) {
    checks.push(check("extension", "warn", "Drip extension folder not built", "Run: drip install --agent gemini"));
    return summarize(meta.id, checks);
  }
  checks.push(check("extension", "ok", d.ext));
  try {
    const m = JSON.parse(fs.readFileSync(path.join(d.ext, "gemini-extension.json"), "utf8"));
    const rel = String(m.mcpServers?.drip?.args?.[0] || "").replace("${extensionPath}${/}", "").split("${/}").join("/");
    checks.push(rel && fs.existsSync(path.join(d.ext, rel)) ? check("mcp", "ok", "gemini-extension.json points at the Drip server") : check("mcp", "fail", `gemini-extension.json points at a missing file: ${rel}`, "Run: drip install --agent gemini"));
    JSON.parse(fs.readFileSync(path.join(d.ext, "hooks", "hooks.json"), "utf8"));
    checks.push(check("hooks", "ok", "hooks/hooks.json parses"));
  } catch (e) {
    checks.push(check("extension-files", "fail", e.message));
  }
  checks.push(fs.existsSync(path.join(d.ext, "commands", "drip", "ui.toml")) ? check("commands", "ok", "/drip:ui and the other commands are in the extension") : check("commands", "warn", "commands are missing"));
  checks.push(fs.existsSync(path.join(d.ext, "skills", "drip", "SKILL.md")) ? check("skills", "ok", "skills are in the extension") : check("skills", "warn", "skills are missing"));
  return summarize(meta.id, checks);
}
