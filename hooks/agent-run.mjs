// PostToolUse (Agent | Task): record that the drip:critic subagent actually ran, so critic_record can't be called with an
// invented verdict. Finishing an agent is SubagentStop's job (agent-stop.mjs), not this hook's.
import { allow, loadState, readInput, run, updateState, hookDir } from "./lib.mjs";

run(async () => {
  const input = await readInput();
  const dir = hookDir(input);
  const type = String(input.tool_input?.subagent_type || "");
  if (!/critic/i.test(type) || !loadState(dir).task) return allow();
  updateState((st) => {
    if (!st.task) return;
    st.task.critic = st.task.critic || { runs: [], records: [] };
    st.task.critic.runs = [...(st.task.critic.runs || []), new Date().toISOString()].slice(-50);
  }, dir);
  allow();
});
