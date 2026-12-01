// SessionStart: only speaks when there is something to say: this session's own expired task (a resume), other live
// sessions in the folder, project memory, or strict mode. No checklist: the prompt hook carries it while a task is in use.
import { allow, loadConfig, loadStateRaw, liveTask, otherTasks, out, readInput, run, taskAgeMs, hookDir } from "./lib.mjs";
import { sessionPointer } from "../mcp/src/core/project.mjs";

const ago = (ms) => {
  const m = Math.round(ms / 60000);
  return m < 60 ? `${Math.max(m, 1)} min ago` : m < 2880 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`;
};

run(async () => {
  const input = await readInput();
  const dir = hookDir(input);
  const config = loadConfig(dir);
  const mine = loadStateRaw(dir).task;
  // An expired task is only ever mentioned to the session that owns it (a resume), in one line.
  const resumed = mine && !liveTask(mine, config) && input.session_id && mine.ownerSession === input.session_id ? mine : null;
  const load = "Load its tools with ToolSearch select:mcp__plugin_drip_drip__drip_status,mcp__plugin_drip_drip__drip_start,mcp__plugin_drip_drip__drip_guide.";
  const others = otherTasks(dir);
  const memory = sessionPointer(dir);
  const mem = memory ? ` [Drip] ${memory}` : "";
  const busy = others.length ? `\nOther live sessions are working on Drip tasks here (${others.map((o) => `"${o.title}"`).join(", ")}): they are theirs. Never drip_end them; drip_start your own task if you need one.` : "";
  const reopen = resumed ? `[Drip] Your design task "${resumed.title}" from ${ago(taskAgeMs(resumed))} is still open: drip_status to continue, or drip_end({abandon:true}).` : "";
  if (reopen || busy)
    return out({ hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: `${reopen}${busy}${mem}${reopen ? ` ${load}` : ""}`.trim() } });
  if (memory && config.gates.mode !== "always") return out({ hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: `[Drip] ${memory} ${load}` } });
  if (config.gates.mode !== "always") return allow();
  out({
    hookSpecificOutput: {
      hookEventName: "SessionStart",
      additionalContext: `[Drip] Strict mode: any UI work needs a Drip task first (drip_start). ${load}${mem}`,
    },
  });
});
