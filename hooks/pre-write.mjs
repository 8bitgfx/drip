// PreToolUse (Write | Edit | MultiEdit): the gate. UI may only be written once the Drip task's
// requirements are met (guides read, references studied, direction chosen for full loops).
// It speaks only for this session's live task, and never about another agent's writes.
import fs from "node:fs";
import path from "node:path";
import { DRIP_STATE_DENY, allow, directorTooBig, isDripState, isLogicOnly, isOtherAgent, isUiFile, loadConfig, loadState, looksVisual, missingBeforeUi, out, readInput, run, hookDir, stashOld } from "./lib.mjs";

run(async () => {
  const input = await readInput();
  if (isOtherAgent(input)) return allow(); // a subagent that isn't Drip's: not gated, nothing recorded
  const dir = hookDir(input);
  const ti = input.tool_input || {};
  const file = ti.file_path;
  const { task } = loadState(dir);
  // The bookkeeping guard only matters while a live task is open (nothing to protect otherwise, and a reset must stay possible).
  if (task && file && isDripState(file) && !input.agent_id) return out({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: `[Drip] ${DRIP_STATE_DENY}` } });
  if (!file || !isUiFile(file, dir, task)) return allow();
  const config = loadConfig(dir);
  if (!config.gates.enforce) return allow();

  const abs = path.isAbsolute(file) ? file : path.join(dir, file);
  const isNew = input.tool_name === "Write" && !fs.existsSync(abs);
  const rel = path.relative(dir, abs);

  const deny = (reason) =>
    out({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: `[Drip] ${reason}\nUnsure what is next: drip_status. Tools not loaded: ToolSearch select:mcp__plugin_drip_drip__drip_status,mcp__plugin_drip_drip__drip_guide. If the user wants out of the process, they can turn checks off in /drip:settings (or you call drip_skip quoting their words, or drip_end({ abandon: true }) drops the task).`,
      },
    });

  if (!task) {
    // Default: Drip is opt-in. Without an active task it never gets in the way.
    if (config.gates.mode !== "always") return allow();
    if (isNew && !isLogicOnly(ti)) return deny(`Creating a new UI file (${rel}) without a Drip task. Call drip_start with what you are designing (full loop for new UI), follow what it returns, then write this file.`);
    if (looksVisual(ti)) return deny(`This edit to ${rel} changes how the UI looks. Call drip_start first (size "quick" for a tweak, "full" for a redesign) and read the guides it lists; then make the edit.`);
    return allow();
  }

  // The film's "before" picture of this file, so post-write can say what changed.
  stashOld(task, abs, dir);

  // A film holds only its composition (the HTML that plays) until the storyboard; fonts.css and data files are free.
  if (task.mode === "motion" && !/\.html?$/i.test(abs)) return allow();
  const missing = missingBeforeUi(task, config);
  if (!missing.length) {
    // The fast loop's roles: the main agent (Opus) directs and makes small fixes; builders (Sonnet) write the sections.
    const big = looksVisual(ti) ? directorTooBig(input, ti, task, config) : null;
    if (big) return deny(big);
    return allow();
  }
  // Logic-only files and edits are not design work; don't block them.
  if (isNew ? isLogicOnly(ti) : !looksVisual(ti)) return allow();
  deny(`Not yet: the ${task.size} design loop for "${task.title}" is missing:\n${missing.map((m) => `- ${m.need}: ${m.how}`).join("\n")}\nDo these, then write ${rel}.`);
});
