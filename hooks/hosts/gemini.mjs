// Gemini CLI -> Drip's hooks.
// Usage in the extension's hooks/hooks.json: node ".../hooks/hosts/gemini.mjs" <session-start|pre-write|post-write|stop>
//
// Gemini CLI payload (docs: geminicli.com hooks reference): { session_id, transcript_path, cwd, hook_event_name, timestamp,
// tool_name, tool_input, tool_response, stop_hook_active (AfterAgent), ... }. write_file has { file_path, content };
// replace has { file_path, old_string, new_string }. Gemini reads a hook's stdout as JSON on exit 0; exit 2 blocks and stderr is the reason.
// Answers used here: BeforeTool deny = exit 2 + stderr; AfterAgent block = { decision: "deny", reason } (the agent retries with the reason);
// SessionStart / AfterTool context = hookSpecificOutput.additionalContext.
// Unverified against a running Gemini CLI: all of the above, and the tool name of Drip's own MCP tools (matched by suffix drip_start).
import { emit, interpret, readStdinJson, runDripHook } from "./adapter.mjs";

const HOST = "gemini";
const isWrite = (name) => /^(write_file|replace|edit|write)$/i.test(String(name || ""));

function writeCall(p) {
  const ti = p.tool_input || {};
  const file = ti.file_path || ti.path || ti.filePath;
  if (!file) return null;
  if (/^(write_file|write)$/i.test(p.tool_name)) return { tool_name: "Write", tool_input: { file_path: file, content: String(ti.content ?? "") } };
  return { tool_name: "Edit", tool_input: { file_path: file, old_string: ti.old_string, new_string: String(ti.new_string ?? ti.content ?? "") } };
}

/** Returns { out } (JSON for stdout) and/or { deny } (exit 2 with this reason on stderr). */
export async function handle(event, p) {
  const dir = p.cwd || process.env.GEMINI_PROJECT_DIR || process.cwd();
  const base = { session_id: p.session_id, cwd: dir, transcript_path: p.transcript_path };
  const run = (script, extra) => interpret(runDripHook(script, { ...base, ...extra }, { projectDir: dir }), HOST);

  if (event === "session-start") {
    const r = run("session-start.mjs", { hook_event_name: "SessionStart" });
    return r.context ? { out: { hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: r.context } } } : null;
  }
  if (event === "pre-write") {
    if (!isWrite(p.tool_name)) return null;
    const call = writeCall(p);
    if (!call) return null;
    const r = run("pre-write.mjs", { hook_event_name: "PreToolUse", ...call });
    return r.deny ? { deny: `[Drip] ${r.deny.replace(/^\[Drip\] /, "")}` } : null;
  }
  if (event === "post-write") {
    if (/drip_start$/.test(String(p.tool_name || ""))) {
      runDripHook("bind.mjs", { ...base, hook_event_name: "PostToolUse", tool_name: p.tool_name, tool_response: p.tool_response }, { projectDir: dir });
      return null;
    }
    if (!isWrite(p.tool_name)) return null;
    const call = writeCall(p);
    if (!call) return null;
    const r = run("post-write.mjs", { hook_event_name: "PostToolUse", ...call });
    return r.context ? { out: { hookSpecificOutput: { hookEventName: "AfterTool", additionalContext: r.context } } } : null;
  }
  if (event === "stop") {
    const r = run("stop.mjs", { hook_event_name: "Stop", stop_hook_active: p.stop_hook_active });
    return r.block ? { out: { decision: "deny", reason: r.block } } : null;
  }
  return null;
}

if (/[\\/]gemini\.mjs$/.test(process.argv[1] || "")) {
  let res = null;
  try {
    res = await handle(process.argv[2], await readStdinJson());
  } catch {
    res = null; // never break the host
  }
  if (res?.deny) {
    process.stderr.write(res.deny);
    process.exit(2);
  }
  if (res?.out) emit(res.out);
  process.exit(0);
}
