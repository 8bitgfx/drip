// PreToolUse (Agent | Task) and SubagentStart: a subagent is starting. Remember it, so the Stop hook doesn't block the turn
// while the critic (or a scout, a builder...) is still running in the background: the agent is waiting for it, not skipping
// the fit check. The launch (PreToolUse) is recorded first; the agent's own id (SubagentStart) claims it, so SubagentStop can
// finish exactly that one. Agents that aren't Drip's are not recorded.
import { agentStarted, allow, filmEvent, isOtherAgent, loadState, readInput, run, startEvent, hookDir } from "./lib.mjs";

run(async () => {
  const input = await readInput();
  if (isOtherAgent(input)) return allow();
  const dir = hookDir(input);
  const { task } = loadState(dir);
  if (!task) return allow();
  if (input.hook_event_name === "SubagentStart" || (!input.tool_input && input.agent_id)) {
    agentStarted(String(input.agent_type || "agent"), dir, { id: input.agent_id || null });
    return allow();
  }
  filmEvent(task, startEvent(input.tool_input), dir);
  agentStarted(String(input.tool_input?.subagent_type || "agent"), dir, { tid: input.tool_use_id || null });
  allow();
});
