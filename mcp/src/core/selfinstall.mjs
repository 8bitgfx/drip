// `npx -y github:8bitgfx/drip install`: the one command an agent runs when someone sends it this repository.
// It works out which agent is running it, moves the code out of npm's throwaway cache into ~/.drip/app (hosts that
// point at files need them to stay put), installs, and prints one receipt line the agent quotes back. Reading the
// README is not installing; this line is the proof.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

/** Which agent is running this command: its environment first, then the one app installed on the machine. */
export function detectAgent(env = process.env, home = os.homedir()) {
  const keys = Object.keys(env);
  if (env.CLAUDECODE === "1" || env.CLAUDE_CODE_ENTRYPOINT || env.CLAUDE_CODE_SESSION_ID) return { agent: "claude-code", why: "running inside Claude Code" };
  if (keys.some((k) => /^ANTIGRAVITY/i.test(k))) return { agent: "antigravity", why: "running inside Antigravity" };
  if (env.GEMINI_CLI === "1" || keys.some((k) => /^GEMINI_CLI/.test(k))) return { agent: "gemini", why: "running inside Gemini CLI" };
  if (keys.some((k) => /^CODEX_/.test(k))) return { agent: "codex", why: "running inside Codex" };
  if (env.CURSOR_TRACE_ID || env.CURSOR_AGENT || keys.some((k) => /^CURSOR_/.test(k))) return { agent: "cursor", why: "running inside Cursor" };
  if (env.OPENCODE === "1" || keys.some((k) => /^OPENCODE/.test(k))) return { agent: "opencode", why: "running inside OpenCode" };
  const apps = [
    ["claude-code", ".claude"],
    ["codex", ".codex"],
    ["cursor", ".cursor"],
    ["antigravity", path.join(".gemini", "antigravity")],
    ["opencode", path.join(".config", "opencode")],
  ].filter(([, d]) => fs.existsSync(path.join(home, d)));
  if (apps.length === 1) return { agent: apps[0][0], why: `the only agent app found (~/${apps[0][1]})` };
  return { agent: null, found: apps.map((a) => a[0]) };
}

/** True when the code runs from a folder npm or the OS may delete (npx cache, temp). */
export function isEphemeral(root) {
  const r = path.resolve(root).toLowerCase();
  return /[\\/]_npx[\\/]|[\\/]npm-cache[\\/]|[\\/]\.npm[\\/]/.test(r) || r.startsWith(path.resolve(os.tmpdir()).toLowerCase());
}

const KEEP = ["mcp/dist", "mcp/src", "mcp/package.json", "hooks", "skills", "agents", "commands", "content", "hosts", ".claude-plugin", "plugin.json", "mcp.json", "README.md", "LICENSE", "CREDITS.md", "AGENTS.md", "package.json"];

/** Copy the runtime to ~/.drip/app (replacing an older copy) and return that folder. */
export function settle(root, home = os.homedir()) {
  const dest = path.join(home, ".drip", "app");
  if (path.resolve(root) === path.resolve(dest)) return dest;
  fs.rmSync(dest, { recursive: true, force: true });
  for (const rel of KEEP) {
    const from = path.join(root, rel);
    if (fs.existsSync(from)) fs.cpSync(from, path.join(dest, rel), { recursive: true });
  }
  return dest;
}

/** The line the agent quotes to the user, and the receipt in ~/.drip/installed.json. */
export function receipt(r, { agent, version, home = os.homedir(), root }) {
  const label = { "claude-code": "Claude Code", codex: "Codex", cursor: "Cursor", opencode: "OpenCode", "claude-desktop": "Claude Desktop", chatgpt: "ChatGPT desktop", antigravity: "Antigravity", gemini: "Gemini CLI" }[agent] || agent;
  const pending = agent === "claude-code" && !r.viaCli && !r.installed;
  const line = !r.ok
    ? `DRIP NOT INSTALLED for ${label}: ${r.error || (r.warnings || []).join(" ") || "see above"}`
    : pending
      ? `DRIP ENABLED for ${label} ${version}: it installs from 8bitgfx/drip when ${label} restarts (or /plugin install drip@drip-design now). ${r.restart || ""}`.trim()
      : `DRIP INSTALLED for ${label} ${version}. ${r.restart || "Restart it to load Drip."}`;
  try {
    const file = path.join(home, ".drip", "installed.json");
    const prev = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify({ ...prev, [agent]: { version, at: new Date().toISOString(), root, ok: !!r.ok, pending } }, null, 2));
  } catch {
    /* the line still prints */
  }
  return line;
}
