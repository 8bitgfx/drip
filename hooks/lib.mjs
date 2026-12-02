// Shared bits for the hook scripts. Hooks must be fast and must never crash the session:
// on any unexpected error they exit 0 with no output (= allow). Node built-ins only (see AGENTS.md).
import fs from "node:fs";
import path from "node:path";
export { loadConfig } from "../mcp/src/core/config.mjs";
import { loadConfig } from "../mcp/src/core/config.mjs";
import { DRIP_TOOL_RE, findProjectRoot, projectDir, readSessionFile, setWorkspaceSession } from "../mcp/src/core/paths.mjs";
import { sha1 } from "../mcp/src/core/util.mjs";
import { filmDir } from "../mcp/src/core/film.mjs";
import { agentsRunning, liveTask, loadState as loadStateRaw, setIdentity } from "../mcp/src/core/state.mjs";

/**
 * The folder a hook works in. One answer for the server and every hook: the folder this session's drip_start recorded
 * (~/.drip/sessions/<session id>.json), else the host's project variable, else the project root found by walking up from
 * the hook's cwd (the same findProjectRoot walk the server uses); then any drip_start({ project }) redirect.
 */
export const hookDir = (input) => {
  const sid = input.session_id || null;
  setWorkspaceSession(sid);
  const rec = readSessionFile(sid || process.env.CLAUDE_CODE_SESSION_ID);
  const base = (rec?.project && fs.existsSync(rec.project) ? rec.project : null) || process.env.CLAUDE_PROJECT_DIR || (input.cwd ? findProjectRoot(input.cwd) : undefined);
  return projectDir(base);
};
export { REWORK_WORDS, agentStarted, agentsRunning, bindSession, checklist, evidenceStale, finishAgent, isUiFile, liveTask, missingBeforeUi, needsFitcheck, orphanTasks, otherTasks, reconcileWorkspace, saveState, taskAgeMs, updateState, versionMismatch } from "../mcp/src/core/state.mjs";
export { hashFile, markSeen, shotHash } from "../mcp/src/core/evidence.mjs";
export { filmDir, filmEvent, startEvent, writeHints } from "../mcp/src/core/film.mjs";
export { DRIP_TOOL_RE, loadStateRaw, sha1 };

/** This session's task, if it is still live (touched within the task TTL). An expired task comes back as `expired`: hooks never act on it. */
export function loadState(dir) {
  const s = loadStateRaw(dir);
  if (s.task && !liveTask(s.task, loadConfig(dir))) return { ...s, task: null, expired: s.task };
  return s;
}

export async function readInput() {
  let raw = "";
  for await (const chunk of process.stdin) raw += chunk;
  let input = {};
  try {
    input = JSON.parse(raw || "{}");
  } catch {
    /* empty */
  }
  // Each session sees only its own Drip task (several sessions can share a folder).
  setIdentity({ session: input.session_id });
  return input;
}

export function out(obj) {
  process.stdout.write(JSON.stringify(obj));
  process.exit(0);
}

export function allow() {
  process.exit(0);
}

/** Names of the Drip MCP tools as Claude sees them inside the plugin. */
export const T = (name) => `mcp__plugin_drip_drip__${name}`;
/** A tool name without the Drip prefix (any install). */
export const dripTool = (input) => String(input.tool_name || "").replace(DRIP_TOOL_RE, "");

/** An agent that isn't Drip's (a subagent the user or another plugin started): Drip's gates and records are not its business. */
export const isOtherAgent = (input) => !!input.agent_type && !/^drip:/.test(String(input.agent_type));

const VISUAL = [
  /\bclassName\s*=|\bclass\s*=/, // a class attribute
  /\bstyle\s*=|\{[^}]*\b(color|margin|padding|font[\w-]*|display|grid[\w-]*|flex[\w-]*|border[\w-]*|background[\w-]*)\s*:|(^|[;{\s])(color|margin|padding|font-(size|family|weight)|display|border(-radius)?|background(-color)?|gap|box-shadow)\s*:/m, // style attribute, CSS declarations
  /\bstyled\.|\bcss`|\btw`|@apply/, // CSS-in-JS
  /var\(--/, // a design token
  /\b(bg|text|p[xytrbl]?|m[xytrbl]?|gap|rounded|shadow|font|grid|flex|w|h)-[\w[\]/.-]+/, // utility classes
];

/** #rgb #rgba #rrggbb #rrggbbaa as a colour: not inside a word or a URL, and not an issue number (#123, #4567). */
function hasHex(s) {
  for (const m of s.matchAll(/(?<![\w&#/])#([0-9a-fA-F]+)\b/g)) {
    if (![3, 4, 6, 8].includes(m[1].length)) continue;
    if (/^\d+$/.test(m[1]) && m[1].length < 6) continue;
    return true;
  }
  return false;
}

/** Does this edit look visual (classes, styles, colours, layout) rather than logic? It takes two different kinds of signal. */
export function looksVisual(toolInput) {
  const s = [toolInput.content, toolInput.new_string, ...(toolInput.edits || []).map((e) => e.new_string)].filter(Boolean).join("\n");
  return VISUAL.filter((re) => re.test(s)).length + (hasHex(s) ? 1 : 0) >= 2;
}

/** A file of logic only (a hook, a helper, a store): nothing visual in it and no markup. */
export const isLogicOnly = (toolInput) => !looksVisual(toolInput) && !/<[A-Za-z][\w.-]*[\s/>]/.test([toolInput.content, toolInput.new_string].filter(Boolean).join("\n"));

// ---- film: the old content of a file and the lines a write changed ----
const STASH_MAX = 200 * 1024;
export const stashPath = (task, abs, dir) => path.join(filmDir(task.id, dir), "pre", sha1(path.resolve(abs).replace(/\\/g, "/")));

/** Before a UI write: keep the file as it is (up to 200 KB) so post-write can say what changed. */
export function stashOld(task, abs, dir) {
  try {
    if (!task?.id || task.film === false) return;
    const f = stashPath(task, abs, dir);
    fs.rmSync(f, { force: true });
    const st = fs.statSync(abs);
    if (!st.isFile() || st.size > STASH_MAX) return;
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, fs.readFileSync(abs));
  } catch {
    /* a new file has nothing to keep; the film is a nicety */
  }
}

/** The stashed old content of a file, or null (the stash is removed once read). */
export function takeStash(task, abs, dir) {
  try {
    const f = stashPath(task, abs, dir);
    const text = fs.readFileSync(f, "utf8");
    fs.rmSync(f, { force: true });
    return text;
  } catch {
    return null;
  }
}

/**
 * What a write changed: { added, removed, rewrite, lines }. `lines` are the added lines: film hints come only from them.
 * Taken from the tool's structuredPatch when it has one, else a line diff of the old file (the stash) against the new one;
 * without either, the write's own text. rewrite: more than 60% of the file's lines changed.
 */
export function changeInfo(input, oldText, newText) {
  const ti = input.tool_input || {};
  const patch = input.tool_response?.structuredPatch;
  const nl = (t) => String(t || "").split("\n").filter((l) => l.trim());
  let addedLines = [];
  let removedLines = [];
  if (Array.isArray(patch) && patch.length) {
    for (const h of patch)
      for (const l of h.lines || []) {
        if (l.startsWith("+") && l.slice(1).trim()) addedLines.push(l.slice(1));
        else if (l.startsWith("-") && l.slice(1).trim()) removedLines.push(l.slice(1));
      }
  } else if (oldText != null && newText != null) {
    // The lines of one file the other doesn't have, counted as a multiset.
    const diff = (from, to) => {
      const left = new Map();
      for (const l of nl(from)) left.set(l.trim(), (left.get(l.trim()) || 0) + 1);
      const rest = [];
      for (const l of nl(to)) {
        const k = l.trim();
        if (left.get(k) > 0) left.set(k, left.get(k) - 1);
        else rest.push(l);
      }
      return rest;
    };
    addedLines = diff(oldText, newText);
    removedLines = diff(newText, oldText);
  } else {
    addedLines = nl([ti.content, ti.new_string, ...(ti.edits || []).map((e) => e.new_string)].filter(Boolean).join("\n"));
    removedLines = nl([ti.old_string, ...(ti.edits || []).map((e) => e.old_string)].filter(Boolean).join("\n"));
  }
  const total = Math.max(nl(newText).length, nl(oldText).length, 1);
  return { added: addedLines.length, removed: removedLines.length, rewrite: Math.max(addedLines.length, removedLines.length) / total > 0.6, lines: addedLines };
}

/** Files a shell command writes to: redirects, tee, sed -i, PowerShell Set-Content/Add-Content/Out-File, inline
 *  node/python writes. Best effort: it only has to catch the common ways an agent writes a file from the shell. */
export function shellWrites(command) {
  const s = String(command || "");
  const files = new Set();
  const add = (f) => {
    f = String(f || "").replace(/^["']|["']$/g, "").trim();
    if (f && !/^(\/dev\/|nul$|\$null$|&)/i.test(f)) files.add(f);
  };
  let m;
  const redirect = /(?:^|[^0-9&<>=-])>>?\s*(?!&)("[^"]+"|'[^']+'|[^\s;&|<>()]+)/g;
  while ((m = redirect.exec(s))) add(m[1]);
  const tee = /\btee\s+(?:-a\s+)?("[^"]+"|'[^']+'|[^\s;&|<>]+)/g;
  while ((m = tee.exec(s))) add(m[1]);
  const ps = /\b(?:Set-Content|Add-Content|Out-File)\b[^;|\n]*?(?:-(?:Literal)?(?:File)?Path\s+)?("[^"]+"|'[^']+'|[^\s;|-][^\s;|]*)/gi;
  while ((m = ps.exec(s))) add(m[1]);
  const code = /\b(?:writeFileSync|appendFileSync|writeFile|appendFile)\s*\(\s*["'`]([^"'`]+)["'`]|\bopen\s*\(\s*["']([^"']+)["']\s*,\s*["'][wa]/g;
  while ((m = code.exec(s))) add(m[1] || m[2]);
  for (const seg of s.split(/&&|\|\||;|\n/)) {
    const words = seg.trim().split(/\s+/).filter((w) => !/^-/.test(w));
    // sed -i edits its last argument in place; cp / mv / Copy-Item / Move-Item write their last argument (the destination).
    if (/\bsed\b[^|]*\s-i/.test(seg) || /^(cp|mv|copy|move|install|Copy-Item|Move-Item|cpi|mi)$/i.test(words[0] || "")) {
      const dest = (seg.match(/-Destination\s+("[^"]+"|'[^']+'|\S+)/i) || [])[1] || words[words.length - 1];
      if (words.length > 2 || /-Destination/i.test(seg)) add(dest);
    }
  }
  return [...files];
}

/** Drip's own bookkeeping (task state, config, memory, kits): written by Drip's tools, never by the agent's hands. */
export const isDripState = (file) => /(^|[\\/])\.drip[\\/](.*\.jsonl?$|memory[\\/])/i.test(String(file || "").replace(/^["']|["']$/g, ""));

export const DRIP_STATE_DENY =
  "This is Drip's own bookkeeping (.drip/*.json, memory): only Drip's tools write it. To change a setting, the user runs /drip:settings or edits .drip/config.json themselves; to drop a task, drip_end({ abandon: true }) or drip_status({ discard: \"<id>\" }); to move a step on, do the step.";

export const DIRECTOR_MAX = { lines: 40, chars: 2500, total: 150, edits: 6 };

/** A message when the main agent is about to write a big chunk of UI itself in a swarm fast loop; null otherwise. */
export function directorTooBig(input, ti, task, config) {
  if (task?.loop !== "fast" || task.swarm === false || config.swarm === false || task.skipped) return null;
  const host = String(process.env.DRIP_HOST || "").toLowerCase();
  if (host && host !== "claude-code") return null; // hosts without Drip's subagents: the main agent builds
  if (input.agent_id || input.agent_type) return null; // a builder or helper: theirs to write
  // Older hosts don't say who is writing: while a builder or helper runs, give it the benefit of the doubt.
  if (!("agent_id" in input) && agentsRunning(task).some((a) => /builder|helper/.test(a.type))) return null;
  const s = [ti.content, ti.new_string, ...(ti.edits || []).map((e) => e.new_string)].filter(Boolean).join("\n");
  const lines = s.split("\n").length;
  // Many small edits add up: the director's own lines since the last build_prepare have a ceiling too.
  const sofar = task.directorLines || 0;
  // Each of the director's edits re-reads its whole context (200-400k tokens late in a run): fixes go as one list.
  if ((task.built || []).length && (task.directorEdits || 0) >= DIRECTOR_MAX.edits && !((ti.edits || []).length > 1))
    return (
      `You have made ${task.directorEdits} edits yourself since the last page check, and each one re-reads your whole context. ` +
      "Put every fix still open in ONE list: send it to the builder that wrote the section (SendMessage to its agent: it keeps its context), or make them in one MultiEdit per file. Then fitcheck_shot once (that resets this count)."
    );
  if (lines <= DIRECTOR_MAX.lines && s.length <= DIRECTOR_MAX.chars && sofar + lines <= DIRECTOR_MAX.total) return null;
  const what = lines > DIRECTOR_MAX.lines || s.length > DIRECTOR_MAX.chars ? `This write is ${lines} lines` : `You have written ${sofar} lines yourself since the builders last ran, and this adds ${lines}`;
  return (
    `You are the director: plan, choose the pieces, write specs and delegate. ${what}: that is a builder's job. ` +
    `build_prepare({ sections: [{ section, spec, piece }] }) and launch the drip:builder (Sonnet); for a mechanical job (install, download, rename, copy swaps) launch a drip:helper (Haiku) with a one-paragraph task. ` +
    `Fixes under ${DIRECTOR_MAX.lines} lines you make yourself. (The user can turn the roles off: drip_start({ swarm: false }) or "swarm": false in .drip/config.json.)`
  );
}

export function run(main) {
  main().catch((e) => {
    if (process.env.DRIP_DEBUG) console.error(e);
    process.exit(0);
  });
}
