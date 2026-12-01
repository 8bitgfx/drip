// Antigravity -> Drip's hooks.
// Usage in the plugin's hooks.json: node ".../hooks/hosts/antigravity.mjs" <session-start|pre-write|post-write|stop>
//
// Antigravity hooks get camelCase JSON on stdin (toolName, toolInput, sessionId, workspace, ...) and answer in camelCase JSON:
// PreToolUse { decision: "allow" | "deny" | "ask", reason }; Stop { decision: "continue", reason } keeps the agent running.
// Unverified against a running Antigravity: the write tools' names and argument names (read tolerantly below, in any case and
// with or without underscores), the workspace field, and the answer shape for SessionStart / PostToolUse context.
// The first payload of each event is saved once to ~/.drip/hosts/antigravity-payload.json (long strings shortened) so a real run can confirm them.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { emit, interpret, readStdinJson, runDripHook } from "./adapter.mjs";

const HOST = "antigravity";

/** Case- and underscore-insensitive lookup in an object. */
function pick(obj, names) {
  if (!obj || typeof obj !== "object") return undefined;
  const m = new Map(Object.entries(obj).map(([k, v]) => [k.toLowerCase().replace(/_/g, ""), v]));
  for (const n of names) {
    const v = m.get(n);
    if (v !== undefined && v !== null && v !== "") return v;
  }
  return undefined;
}

const FILE_KEYS = ["targetfile", "filepath", "path", "absolutepath", "file", "filename"];
const TEXT_KEYS = ["codecontent", "content", "filecontent", "contents", "replacementcontent", "newstring", "newcontent", "text"];

const toolName = (p) => String(pick(p, ["toolname", "tool"]) || "");
const toolInput = (p) => pick(p, ["toolinput", "args", "input"]) || {};
export const isWriteTool = (name) => /write|edit|replace|patch|create/i.test(name) && !/command|read|view|search|list/i.test(name);

function workspaceOf(p) {
  let w = pick(p, ["workspace", "cwd", "workspacepath", "workspaceroot", "workspaceroots", "workspacefolders"]);
  if (Array.isArray(w)) w = w[0];
  if (w && typeof w === "object") w = pick(w, ["path", "uri", "root", "dir"]);
  w = typeof w === "string" ? w : "";
  if (w.startsWith("file://")) {
    try {
      w = fileURLToPath(w);
    } catch {
      w = "";
    }
  }
  return w || process.env.DRIP_PROJECT_DIR || process.cwd();
}

/** One Claude-format Write or Edit for the tool call (several chunks join into one Edit). */
function writeCall(p) {
  const name = toolName(p);
  const ti = toolInput(p);
  if (!isWriteTool(name)) return null;
  const file = pick(ti, FILE_KEYS);
  if (typeof file !== "string") return null;
  const chunks = pick(ti, ["replacementchunks", "chunks", "edits"]);
  let text = pick(ti, TEXT_KEYS);
  if (Array.isArray(chunks)) text = chunks.map((c) => pick(c, TEXT_KEYS)).filter((x) => typeof x === "string").join("\n");
  text = typeof text === "string" ? text : "";
  return /write|create/i.test(name) && !Array.isArray(chunks) ? { tool_name: "Write", tool_input: { file_path: file, content: text } } : { tool_name: "Edit", tool_input: { file_path: file, new_string: text } };
}

const shorten = (v) => {
  if (typeof v === "string") return v.length > 300 ? `${v.slice(0, 300)}...[${v.length} chars]` : v;
  if (Array.isArray(v)) return v.slice(0, 5).map(shorten);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).slice(0, 30).map(([k, x]) => [k, shorten(x)]));
  return v;
};

/** Keep the first payload per event so the real tool and field names can be read off a real run. */
function logPayload(event, p) {
  try {
    const file = path.join(os.homedir(), ".drip", "hosts", "antigravity-payload.json");
    let cur = {};
    try {
      cur = JSON.parse(fs.readFileSync(file, "utf8"));
    } catch {
      /* first time */
    }
    if (cur[event]) return;
    cur[event] = { at: new Date().toISOString(), payload: shorten(p) };
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, `${JSON.stringify(cur, null, 2)}\n`);
  } catch {
    /* logging is best effort */
  }
}

export async function handle(event, p) {
  const dir = workspaceOf(p);
  const session = pick(p, ["sessionid", "conversationid"]);
  const base = { session_id: session, cwd: dir };
  const run = (script, extra) => interpret(runDripHook(script, { ...base, ...extra }, { projectDir: dir }), HOST);

  if (event === "session-start") {
    const r = run("session-start.mjs", { hook_event_name: "SessionStart" });
    return r.context ? { additionalContext: r.context } : null;
  }
  if (event === "pre-write") {
    const call = writeCall(p);
    if (!call) return null;
    const r = run("pre-write.mjs", { hook_event_name: "PreToolUse", ...call });
    return r.deny ? { decision: "deny", reason: `[Drip] ${r.deny.replace(/^\[Drip\] /, "")}` } : null;
  }
  if (event === "post-write") {
    const name = toolName(p);
    if (/drip_start$/.test(name)) {
      runDripHook("bind.mjs", { ...base, hook_event_name: "PostToolUse", tool_name: name, tool_response: pick(p, ["toolresponse", "toolresult", "result", "output"]) }, { projectDir: dir });
      return null;
    }
    const call = writeCall(p);
    if (!call) return null;
    const r = run("post-write.mjs", { hook_event_name: "PostToolUse", ...call });
    return r.context ? { additionalContext: r.context } : null;
  }
  if (event === "stop") {
    const active = pick(p, ["stophookactive"]);
    const r = run("stop.mjs", { hook_event_name: "Stop", stop_hook_active: active });
    return r.block ? { decision: "continue", reason: r.block } : null;
  }
  return null;
}

if (/[\\/]antigravity\.mjs$/.test(process.argv[1] || "")) {
  try {
    const p = await readStdinJson();
    if (Object.keys(p).length) logPayload(process.argv[2], p);
    const out = await handle(process.argv[2], p);
    if (out) emit(out);
  } catch {
    /* never break the host */
  }
  process.exit(0);
}
