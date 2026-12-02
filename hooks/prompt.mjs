// UserPromptSubmit: keep Claude on track while this session's Drip task is live. In "always" mode, also
// remind it to start Drip on design prompts. Otherwise silent (Drip is opt-in), except for one line when the user sends a skill or plugin link.
import { REWORK_WORDS, allow, checklist, filmEvent, loadConfig, loadState, out, readInput, run, updateState, versionMismatch, hookDir } from "./lib.mjs";
import { userWords } from "./transcript.mjs";
import { isSettingsCommand, openSettingsInBackground } from "./settings-open.mjs";
import { adoptNote } from "./adopt-note.mjs";

const LOAD = "If the drip_* tools are not loaded, ToolSearch select:mcp__plugin_drip_drip__drip_status,mcp__plugin_drip_drip__drip_start,mcp__plugin_drip_drip__drip_guide.";
const FRESH_MS = 30 * 60e3; // the task counts as in use when it was worked on this recently

/** A request for a big change on built UI: a rework word, and design words besides it ("this error handling is ugly" is a code review). */
function asksRework(said, config) {
  if (!said || !REWORK_WORDS.test(said)) return false;
  const rest = said.replace(new RegExp(REWORK_WORDS.source, "gi"), " ");
  return new RegExp(config.designWords, "i").test(rest);
}

run(async () => {
  const input = await readInput();
  const dir = hookDir(input);
  // /drip:settings is a page, not a conversation: open it here and stop the prompt, so no model is involved.
  if (isSettingsCommand(input.prompt)) {
    const url = await openSettingsInBackground(dir);
    // continue: false ends the turn with a plain message; decision "block" showed as a red "A hook blocked your prompt" card.
    return out({
      continue: false,
      stopReason: url ? `Drip settings opened in your browser: ${url}` : "Drip settings couldn't start here. Run `drip settings` in a terminal.",
      hookSpecificOutput: { hookEventName: "UserPromptSubmit", suppressOriginalPrompt: true },
    });
  }
  const config = loadConfig(dir);
  const { task } = loadState(dir); // this session's task, and only while it is live
  const sent = adoptNote(userWords(input.prompt), !!task); // only the user's own words: a report quoting a link is not a request
  // A skipped task gates nothing: it isn't "active design work" to keep reminding about.
  if (task?.skipped) return sent ? out({ hookSpecificOutput: { hookEventName: "UserPromptSubmit", additionalContext: sent.trim() } }) : allow();
  if (task) {
    const now = Date.now();
    const used = now - (Number(task.activeAt) || Number(task.touchedAt) || Date.parse(task.startedAt) || 0) < FRESH_MS;
    // Only the user's own words count: a builder's or the critic's report ("generic", "template") is not a request.
    const said = userWords(input.prompt);
    const rework = (task.uiWrites || []).length > 0 && asksRework(said, config);
    let n = 0;
    let quiet = false;
    // Turn bookkeeping is not work on the task: it doesn't keep the task alive.
    updateState(
      (st) => {
        const t = st.task;
        if (!t) return;
        t.turnAt = now; // the Stop hook counts its blocks per turn
        if (rework) t.rework = { at: now, prompt: said.slice(0, 200), turns: 0 };
        else if (t.rework) {
          // A new round that produced no UI within one turn was not a real one: the gate lets go.
          t.rework.turns = (t.rework.turns || 0) + 1;
          if (!(t.lastUiWriteAt && Date.parse(t.lastUiWriteAt) >= t.rework.at)) delete t.rework;
        }
        if (said) n = t.rounds = (t.rounds || 1) + 1; // round 1 is the build the task started with
        if (!used && !rework && !t.quietNudged) quiet = t.quietNudged = true;
      },
      dir,
      { touch: false },
    );
    if (said) filmEvent(task, { kind: "round", n, label: said.slice(0, 80), ms: now - (Date.parse(task.startedAt) || now) }, dir);
    const mismatch = versionMismatch(input.session_id, dir);
    const warn = mismatch ? `\n[Drip] Hooks (${mismatch.hooks}) and server (${mismatch.server}) differ: reinstall Drip.` : "";
    // Idle for a while: one line, once. The full checklist only when the task is in use.
    if (!used && !rework) {
      if (!quiet && !warn && !sent) return allow();
      return out({ hookSpecificOutput: { hookEventName: "UserPromptSubmit", additionalContext: `${quiet ? `[Drip] A design task is open ("${task.title}"). Ignore this unless the request is design work.` : ""}${warn}${sent}`.trim() } });
    }
    // A big-change request on a page that's already built opens a new round: a fresh look and pieces before any UI
    // write (reworkMissing in state.mjs). Without it every gate is already met and the agent hand-rolls effects.
    const round = rework
      ? `\nThis is a NEW ROUND on the built page: the user wants a big change, not a touch-up. Run the loop's front half again before writing UI (the write gate holds until you do): ` +
        `1) look: refs_site on 2-3 shipped sites that are clearly better at what's asked + refs_gallery for the pattern, in one message; name what you take from each. ` +
        `2) one drip_execute with a components_find per upgrade, then ONE pieces_preview. 3) pieces_install, ONE build_prepare with every upgrade on its piece, its one or two drip:builder agents in one message. 4) fitcheck_shot. ` +
        `Re-read taste.md (drip_guide taste) first. "Better" means bigger real pictures, a stronger composition and finished library pieces, with the libraries' own motion and effects (blur, glow, aurora, animated borders), never hand-made imitations of them.`
      : "";
    return out({
      hookSpecificOutput: {
        hookEventName: "UserPromptSubmit",
        additionalContext: `[Drip] Active design task:\n${checklist(task, config)}${round}\nContinue it (drip_status gives the next call). If the user says the design work is finished, call drip_end (it only closes this session's task). ${LOAD}${warn}${sent}`,
      },
    });
  }
  if (config.gates.mode !== "always" || !new RegExp(config.designWords, "i").test(input.prompt || ""))
    return sent ? out({ hookSpecificOutput: { hookEventName: "UserPromptSubmit", additionalContext: sent.trim() } }) : allow();
  out({
    hookSpecificOutput: {
      hookEventName: "UserPromptSubmit",
      additionalContext: `[Drip] This looks like design/UI work. Before writing or restyling UI, call drip_start with what you are designing and follow it. ${LOAD}`,
    },
  });
});
