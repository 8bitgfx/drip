// PreToolUse (Bash | PowerShell): while a Drip task is open, UI files are written with Write/Edit (or by a builder)
// before the loop's front half (look, deal, ...) is done. A heredoc appended to a stylesheet skips every gate. Once nothing
// is missing the shell may write: reconcileWorkspace folds the change in at Stop. Commands that don't write UI pass untouched.
import { DRIP_STATE_DENY, allow, isDripState, isOtherAgent, isUiFile, loadConfig, loadState, missingBeforeUi, out, readInput, run, shellWrites, hookDir } from "./lib.mjs";

run(async () => {
  const input = await readInput();
  if (isOtherAgent(input)) return allow();
  const dir = hookDir(input);
  const command = input.tool_input?.command;
  if (!command) return allow();
  const { task } = loadState(dir);
  if (!task) return allow(); // no live task of this session's: nothing to guard
  const targets = shellWrites(command);
  const deny = (reason) => out({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason } });
  const deletesState = /\b(rm|del|Remove-Item|truncate)\b/i.test(command) && /\.drip[\\/]\S*\.jsonl?\b/i.test(command);
  if (targets.some(isDripState) || deletesState) return deny(`[Drip] ${DRIP_STATE_DENY}`);
  const config = loadConfig(dir);
  if (!config.gates.enforce || task.skipped) return allow();
  // A film holds only its composition (the HTML that plays); support files (fonts.css, data scripts) are free.
  const ui = targets.filter((f) => isUiFile(f, dir, task) && (task.mode !== "motion" || /\.html?$/i.test(f)));
  if (!ui.length) return allow();
  const missing = missingBeforeUi(task, config);
  if (!missing.length) return allow();
  deny(`[Drip] This command writes UI (${ui.join(", ")}) from the shell, and the loop still needs:\n${missing.map((m) => `- ${m.need}: ${m.how}`).join("\n")}\nDo these first (UI is written with Write/Edit, fixes under 40 lines, or by drip:builder agents through build_prepare).`);
});
