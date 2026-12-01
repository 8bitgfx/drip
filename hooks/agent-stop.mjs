// SubagentStop: a subagent finished (the background critic, a scout, a builder...). It no longer holds the Stop hook back.
// It goes by its id; SubagentStop owns finishing (the Agent tool's PostToolUse only counts critic runs).
import { allow, filmEvent, finishAgent, loadState, readInput, run, hookDir } from "./lib.mjs";

run(async () => {
  const input = await readInput();
  const dir = hookDir(input);
  const { task } = loadState(dir);
  if (!task) return allow();
  const type = String(input.agent_type || input.subagent_type || "") || null;
  filmEvent(task, { kind: "end", agent: input.agent_id || null, type }, dir);
  finishAgent(input.agent_id || null, dir, type);
  allow();
});
