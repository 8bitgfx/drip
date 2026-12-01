// Stop: Claude may not end its turn after changing UI until a fit check was recorded
// (full loop: fitcheck_shot + fitcheck_done; quick loop: fitcheck_done or at least fitcheck_lint).
// It blocks at most twice per turn and never in a continuation the hook itself caused (stop_hook_active), and only for
// the session that owns a live task.
import { agentsRunning, allow, evidenceStale, loadConfig, loadState, needsFitcheck, out, readInput, reconcileWorkspace, run, updateState, hookDir } from "./lib.mjs";
import { lastAssistantText, waitingOnUser } from "./transcript.mjs";

const MAX_BLOCKS = 2; // per turn (a turn is what one user prompt started)

run(async () => {
  const input = await readInput();
  if (input.stop_hook_active) return allow(); // this Stop is the answer to our own block: never block twice in a row
  const dir = hookDir(input);
  const config = loadConfig(dir);
  const first = loadState(dir).task; // live only
  if (!first || (first.ownerSession && input.session_id && first.ownerSession !== input.session_id)) return allow();
  // UI files changed without any hook seeing it (a shell edit, another tool) are folded in as UI writes first, within the
  // task's own folders and a small time budget.
  const unseen = config.gates.enforce ? reconcileWorkspace(dir, { quick: true }) : [];
  const { task } = loadState(dir);
  if (!task || !needsFitcheck(task, config)) return allow();
  // The critic (or any subagent) is still running in the background: the agent is waiting for it, not skipping the check.
  // Don't block and don't count it; the Stop after it finishes is judged as usual (a subagent that never reports expires after 10 minutes).
  if (agentsRunning(task).length) return allow();
  // The agent asked the user something (a plan to approve, a direction to pick): the turn ends so they can answer.
  // Re-prompting it only makes it repeat "still waiting" (the user saw that three times in a row on a film plan).
  if (waitingOnUser(lastAssistantText(input))) return allow();
  const turn = task.turnAt || 0;
  const blocks = task.stopTurn === turn ? task.stopBlocks || 0 : 0; // a new prompt starts a new count; within a turn it never resets
  if (blocks >= MAX_BLOCKS) {
    // The turn may end, but the user is told once, in Drip's words, what wasn't checked.
    if (task.endedUncheckedTurn === turn) return allow();
    const why = task.mode === "motion" ? "the latest version of the film wasn't looked at (no clean motion_frames sweep and motion_trace speed curve of it, or a critic REVISE the user hasn't ruled on)" : "the latest UI changes weren't checked (no fit check of this version, or a critic REVISE the user hasn't ruled on)";
    updateState((st) => {
      if (!st.task) return;
      st.task.endedUncheckedTurn = turn;
      st.task.endedUnchecked = [...(st.task.endedUnchecked || []), { at: new Date().toISOString(), why }].slice(-10);
    }, dir);
    return out({ systemMessage: `[Drip] This turn ended unchecked: ${why}. Don't take this version as reviewed; ask Claude to finish the check, or say you accept it as it is.` });
  }
  const counted = updateState(
    (st) => {
      if (!st.task) return;
      st.task.stopTurn = turn;
      st.task.stopBlocks = blocks + 1;
    },
    dir,
  );
  if (counted.skipped) return allow(); // the count couldn't be saved: a block nobody counts could repeat for ever
  const files = [...new Set(task.uiWrites.map((w) => w.file))].slice(-8).join(", ");
  const fcDone = task.fitcheck?.doneAt && task.fitcheck.doneAt >= task.lastUiWriteAt;
  const critic = (task.critic?.records || []).filter((r) => r.kind === "build").at(-1);
  const filmCritic = (task.critic?.records || []).filter((r) => r.kind === "motion").at(-1);
  const how =
    task.mode === "motion"
      ? fcDone && filmCritic && filmCritic.verdict !== "pass"
        ? `The critic said ${String(filmCritic.verdict).toUpperCase()} on the film ("${filmCritic.worst || ""}"). Fix what it listed and look again (motion_frames), then ask the user: "Ship with these open points" (list them) or "One more critic round". If they ship: drip_end({ acceptOpen: "<their words>" }).`
        : "Look at the film as it is now: motion_frames({ target: <composition> }) (the full sweep) and motion_trace({ target: <composition> }) (the speed curve: stills can't show jitter), and fix what they flag; the critic once on the finished cut (critic_prepare kind \"motion\")."
      : task.loop === "fast" && critic && critic.verdict !== "pass"
      ? `The critic said ${String(critic.verdict).toUpperCase()} on this build ("${critic.worst || ""}"), and your own pass doesn't overrule it. Fix what it listed, then ask the user with AskUserQuestion: "Ship with these open points" (list them) or "One more critic round". If they ship: fitcheck_done({ ..., acceptedByUser: true }).`
      : task.size === "full"
      ? fcDone
        ? 'The critic hasn\'t passed the latest build. critic_prepare({ kind: "build", targets: [<page URL>] }) -> Agent drip:critic -> critic_record, fix what it says, repeat (max 3 rounds).'
        : 'Run the page: fitcheck_shot (phone + desktop), fitcheck_compare, then the critic (critic_prepare kind "build" -> Agent drip:critic -> critic_record), fix, fitcheck_done.'
      : "Call fitcheck_lint on the changed files and look at the change (fitcheck_shot if the page runs), then fitcheck_done.";
  out({
    decision: "block",
    reason: `[Drip] You changed ${task.mode === "motion" ? "the film" : "UI"} (${files}) after the last ${task.mode === "motion" ? "frame and speed check (motion_frames + motion_trace)" : "fit check"}${unseen.length ? ` (${unseen.length} edit(s) Drip never saw: ${unseen.slice(0, 5).map((u) => u.file).join(", ")})` : ""}${evidenceStale(task).length ? `; the evidence is stale (${evidenceStale(task).join("; ")})` : ""}. ${how} If you are waiting on the user (e.g. a direction choice), say so and they can reply; if the user said to skip, call drip_skip with their words.`,
  });
});
