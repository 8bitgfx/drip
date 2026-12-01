// Drip Film: a record of a task at work (who did what, when, where on the page) and frames of the whole page as it was
// built, so the user can watch the agents live and get the reel (an MP4) at the end, in any IDE (a static viewer on localhost).
// Hooks append events (events.jsonl, append-only, no locks); the MCP server adds the process events (references,
// assets, pieces, with thumbnails), takes the frames and writes film.json, the one file the viewer reads.
// The format is in docs/FILM.md. No dependencies: hooks import this file.
import fs from "node:fs";
import path from "node:path";
import { projectDripDir } from "./paths.mjs";

export const MODEL = { director: "opus", builder: "sonnet", critic: "sonnet", helper: "haiku", scout: "haiku", checker: "haiku" };
const JOB = { director: "plans, picks pieces, writes specs, checks", builder: "writes one section", helper: "small jobs", scout: "finds references", checker: "measures the page", critic: "final reality check" };

/** Events the server records while the task looks around before building: what was looked at, made and picked. */
export const PROCESS_KINDS = ["ref", "asset", "piece"];
/** How many frames a write's place is looked for before it counts as not on the page. */
export const TARGET_TRIES = 3;
/** The recorder shoots only once no write or stitch has happened for SETTLE_MS, and at most every MIN_GAP_MS. */
export const SETTLE_MS = 8000;
export const MIN_GAP_MS = 12000;
/** Without `round` events (old films, hosts without hooks) a round starts after this long with no writes. */
export const ROUND_GAP_MS = 3 * 60 * 1000;
/** Two sections are the same picture when their 16x16 average hashes differ in at most this many of 256 bits. */
export const HASH_DIST = 6;
/** A section that moved this many frame pixels (or more) without changing is `moved`. */
export const MOVE_PX = 4;

export const filmDir = (taskId, dir) => path.join(projectDripDir(dir), "film", String(taskId || "none"));

const typeOf = (t) => String(t || "").replace(/^drip:/, "").toLowerCase() || "agent";

/** Append one event. Never throws: the film must never get in the way of the work. */
export function filmEvent(task, ev, dir) {
  try {
    if (!task?.id || task.film === false) return;
    const d = filmDir(task.id, dir);
    fs.mkdirSync(d, { recursive: true });
    fs.appendFileSync(path.join(d, "events.jsonl"), `${JSON.stringify({ t: new Date().toISOString(), ...ev })}\n`);
  } catch {
    /* a film is a nicety */
  }
}

/** The start event of a subagent, from the Agent tool's input. */
export function startEvent(toolInput = {}) {
  const prompt = String(toolInput.prompt || "");
  const piece = (prompt.match(/THE PIECE: (\S+?)\.?(?:\s|$)/) || [])[1] || null;
  const section = (prompt.match(/DRIP BUILDER · sections?: (.+)/) || [])[1] || null;
  const type = typeOf(toolInput.subagent_type);
  return { kind: "start", type, label: toolInput.description || type, job: section ? `section ${section}${piece ? ` on ${piece.replace(/^https?:\/\/(www\.)?/, "").replace(/\/r\/|\/registry\//, " ").replace(/\.json$/, "")}` : ""}` : prompt.split("\n").find((l) => l.trim())?.slice(0, 120) || JOB[type] || "", piece };
}

// File names that say nothing about where on the page a change lands.
const GENERIC = new Set(["app", "index", "main", "page", "layout", "globals", "global", "styles", "style", "theme", "tokens", "utils", "lib", "types", "data", "content", "copy", "config", "tailwind", "base", "root", "home", "site", "drip-base"]);
const kebab = (s) =>
  String(s)
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[_\s]+/g, "-")
    .toLowerCase();

/** Where a write lands on the page, as words the recorder looks for there: the ids and data-section names it writes,
 *  the file's own name (Pricing.tsx, footer-3.tsx), its landmark tags, and for a generic file the sections it renders. */
export function writeHints(file, body = "") {
  const out = [];
  const add = (h) => {
    const k = kebab(h).replace(/^-+|-+$/g, "");
    if (k.length >= 2 && k.length <= 40 && !GENERIC.has(k) && !out.includes(k)) out.push(k);
  };
  const text = String(body || "").slice(0, 20000);
  for (const m of text.matchAll(/data-section=["'{`]*([A-Za-z][\w-]*)/g)) add(m[1]);
  for (const m of text.matchAll(/\bid=["'{`]+([A-Za-z][\w-]*)/g)) add(m[1]);
  const base = path.basename(String(file || "")).replace(/\.[a-z0-9]+$/i, "");
  const generic = GENERIC.has(kebab(base));
  if (!generic) {
    add(base);
    add(base.replace(/[-_]?\d+$/, "")); // footer-3 -> footer
  }
  for (const m of text.matchAll(/<(header|nav|footer)\b/g)) add(m[1]);
  if (generic) for (const m of text.matchAll(/<([A-Z][A-Za-z0-9]{2,})\b/g)) add(m[1]);
  return out.slice(0, 6);
}

function readEvents(d) {
  try {
    return fs
      .readFileSync(path.join(d, "events.jsonl"), "utf8")
      .split("\n")
      .filter(Boolean)
      .map((l) => {
        try {
          return JSON.parse(l);
        } catch {
          return null;
        }
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}

export function readJsonIn(d, name, fallback) {
  try {
    return JSON.parse(fs.readFileSync(path.join(d, name), "utf8"));
  } catch {
    return fallback;
  }
}

/** The key of a write event in targets.json. */
export const writeKey = (e) => `${e.t}|${e.file || ""}`;

/** The writes whose place on the page is still to be found (newest last), with what to look for. */
export function pendingTargets(task, dir) {
  const d = filmDir(task.id, dir);
  const targets = readJsonIn(d, "targets.json", {});
  return readEvents(d)
    .filter((e) => e.kind === "write" && e.file)
    .map((e) => ({ key: writeKey(e), hints: e.hints?.length ? e.hints : writeHints(e.file, "") }))
    .filter((w) => w.hints.length && (!targets[w.key] || (targets[w.key].miss && targets[w.key].miss < TARGET_TRIES)))
    .slice(-30);
}

/** Record what a frame found: a box for each write it located, a miss for the rest. */
export function saveTargets(task, found, missed, dir) {
  const d = filmDir(task.id, dir);
  const targets = readJsonIn(d, "targets.json", {});
  for (const [key, box] of Object.entries(found)) targets[key] = box;
  for (const key of missed) if (!targets[key]?.selector) targets[key] = { miss: (targets[key]?.miss || 0) + 1 };
  fs.writeFileSync(path.join(d, "targets.json"), JSON.stringify(targets));
}

// A server-side process event has no agent (the server can't tell who called): the hook logs the same call with its
// agent_id a moment later (or earlier). The nearest one of the same tool within two minutes says who it was.
function attributeProcess(raw) {
  const calls = raw.filter((e) => e.tool && e.agent && !PROCESS_KINDS.includes(e.kind) && e.kind !== "write");
  const used = new Set();
  for (const e of raw) {
    if (!PROCESS_KINDS.includes(e.kind) || e.agent || !e.tool) continue;
    const at = Date.parse(e.t);
    let best = null;
    let gap = 120000;
    for (const c of calls) {
      if (c.tool !== e.tool) continue;
      const g = Math.abs(Date.parse(c.t) - at);
      if (g < gap || (g === gap && used.has(best) && !used.has(c))) {
        gap = g;
        best = c;
      }
    }
    if (best) {
      e.agent = best.agent;
      e.type = best.type;
      used.add(best);
    }
  }
}

/** Bits that differ between two hex hashes (0 when either is missing). */
export function hamming(a, b) {
  if (!a || !b || a.length !== b.length) return 0;
  let n = 0;
  for (let i = 0; i < a.length; i++) {
    let x = parseInt(a[i], 16) ^ parseInt(b[i], 16);
    while (x) {
      n += x & 1;
      x >>= 1;
    }
  }
  return n;
}

const sameSection = (p, s) => p.textHash === s.textHash && hamming(p.pxHash, s.pxHash) <= HASH_DIST;

/** What happened to each section between two frames: added | removed | changed | moved | same, with `area` (the share of
 *  the section's pixels that changed, 0..1; `areas[id]` from the recorder when known: a hash that moved while under 1% of
 *  the pixels did is JPEG noise on a flat band, not a change) and its place (a removed section's
 *  place is in the older frame). Sections match by id; a section whose id changed (a `<tag>-<nth>` id shifted by an
 *  insertion) matches by its text. Sorted top to bottom. */
export function diffSections(prev = [], cur = [], areas = {}) {
  const byId = new Map(prev.map((p) => [p.id, p]));
  const matched = new Map();
  for (const s of cur) if (byId.has(s.id)) matched.set(s.id, byId.get(s.id));
  const free = prev.filter((p) => !cur.some((s) => s.id === p.id));
  for (const s of cur) {
    if (matched.has(s.id)) continue;
    const i = s.textHash ? free.findIndex((p) => p.textHash === s.textHash) : -1;
    if (i >= 0) matched.set(s.id, free.splice(i, 1)[0]);
  }
  const out = [];
  for (const s of cur) {
    const p = matched.get(s.id);
    if (!p) out.push({ id: s.id, status: "added", area: 1, y: s.y, h: s.h });
    else if (p.textHash !== s.textHash || (hamming(p.pxHash, s.pxHash) > HASH_DIST && (areas[s.id] == null || areas[s.id] >= 0.01))) out.push({ id: s.id, status: "changed", area: Math.min(1, areas[s.id] ?? 0.2), y: s.y, h: s.h });
    else out.push({ id: s.id, status: Math.abs(p.y - s.y) > MOVE_PX ? "moved" : "same", area: 0, y: s.y, h: s.h });
  }
  const kept = new Set([...matched.values()].map((p) => p.id));
  for (const p of prev) if (!kept.has(p.id)) out.push({ id: p.id, status: "removed", area: 1, y: p.y, h: p.h });
  return out.sort((a, b) => a.y - b.y);
}

/** Round starts from `round` events (the prompt hook), else after ROUND_GAP_MS with no writes once a frame exists.
 *  Round 1 is the initial build and starts with the task. Returns [{ n, label, startMs, endMs }]. */
export function buildRounds(raw, frameMs, startMs, endMs) {
  const evMs = (e) => (Number.isFinite(e.ms) && e.ms > 1e12 ? e.ms : Date.parse(e.t));
  const marks = [];
  const seen = new Set();
  for (const e of raw.filter((x) => x.kind === "round" && Number.isFinite(+x.n)).sort((a, b) => evMs(a) - evMs(b))) {
    if (seen.has(+e.n) || !Number.isFinite(evMs(e))) continue;
    seen.add(+e.n);
    marks.push({ n: +e.n, label: String(e.label || "").trim(), startMs: evMs(e) });
  }
  if (marks.length) {
    const one = marks.find((m) => m.n === 1);
    if (one) {
      one.startMs = Math.min(one.startMs, startMs);
      marks.sort((a, b) => a.startMs - b.startMs);
    } else marks.unshift({ n: 1, label: "", startMs });
  } else {
    marks.push({ n: 1, label: "", startMs });
    const ms = (kinds) => raw.filter((e) => kinds.includes(e.kind)).map((e) => Date.parse(e.t)).filter(Number.isFinite).sort((a, b) => a - b);
    const acts = ms(["write", "stitch"]);
    const into = ms(["write", "stitch", "ref", "piece", "asset"]);
    for (let i = 0; i + 1 < acts.length; i++) {
      if (acts[i + 1] - acts[i] <= ROUND_GAP_MS || !frameMs.some((m) => m <= acts[i])) continue;
      marks.push({ n: marks.length + 1, label: "", startMs: into.find((m) => m > acts[i] + ROUND_GAP_MS) ?? acts[i + 1] });
    }
  }
  return marks.map((m, i) => ({ ...m, endMs: marks[i + 1] ? marks[i + 1].startMs : Math.max(endMs, m.startMs) }));
}

/** Within each round drop a frame that went backwards: fewer of its sections equal the round's final frame's than the
 *  previous kept frame's (a half-written edit). The round's first and final frames stay. Frames without sections stay.
 *  Then every kept frame is diffed against the one before it (across rounds). Returns the kept frames. */
export function collapseFrames(frames, rounds) {
  const roundOf = (m) => {
    let r = rounds[0];
    for (const x of rounds) if (m >= x.startMs) r = x;
    return r;
  };
  for (const f of frames) f.round = roundOf(f.ms).n;
  const kept = [];
  const chain = []; // dropped frames since the last kept one: their areas still count
  for (const r of rounds) {
    const mine = frames.filter((f) => f.round === r.n);
    const final = mine.at(-1);
    let best = -1;
    for (const f of mine) {
      const eq = final?.sections && f.sections ? f.sections.filter((s) => final.sections.some((q) => q.id === s.id && sameSection(q, s))).length : null;
      const back = f !== final && f !== mine[0] && eq != null && best >= 0 && eq < best;
      if (back) {
        chain.push(f);
        continue;
      }
      if (eq != null) best = eq;
      f.chain = chain.splice(0);
      kept.push(f);
    }
    chain.length = 0;
  }
  let prev = null;
  for (const f of kept) {
    if (f.sections && prev?.sections) {
      const areas = {};
      for (const c of [...(f.chain || []), f]) for (const [id, a] of Object.entries(c.areas || {})) areas[id] = Math.max(areas[id] || 0, a);
      f.diff = diffSections(prev.sections, f.sections, areas);
    }
    delete f.chain;
    prev = f;
  }
  return kept;
}

const slugOf = (s) =>
  String(s || "")
    .replace(/\.json$/i, "")
    .split(/[/\s]+/)
    .filter(Boolean)
    .pop()
    ?.toLowerCase()
    .replace(/[^a-z0-9]+/g, "-") || "";

/** Build film.json from the events, the frames and the write targets. Agents: "main" is the director; a subagent's start is
 *  matched to the first unseen agent_id of the same type (tool events carry agent_id and agent_type), and ends with SubagentStop. */
export function buildFilm(task, { url = null, dir } = {}) {
  const d = filmDir(task.id, dir);
  fs.mkdirSync(d, { recursive: true });
  const raw = readEvents(d);
  attributeProcess(raw);
  const targets = readJsonIn(d, "targets.json", {});
  const agents = [{ id: "main", type: "director", model: MODEL.director, label: "Director", job: JOB.director, startedAt: task.startedAt || raw[0]?.t || new Date().toISOString(), endedAt: task.endedAt || null, status: task.endedAt ? "done" : "working" }];
  const pending = []; // started, no agent_id yet
  const byId = new Map([["main", agents[0]]]);
  const events = [];
  let n = 0;
  const attach = (id, type, t) => {
    if (!id || byId.has(id)) return byId.get(id) || null;
    const i = pending.findIndex((p) => p.type === typeOf(type));
    const a = i >= 0 ? pending.splice(i, 1)[0] : { id, type: typeOf(type), model: MODEL[typeOf(type)] || "sonnet", label: typeOf(type), job: JOB[typeOf(type)] || "", startedAt: t, endedAt: null, status: "working" };
    a.id = id;
    if (i < 0) agents.push(a);
    byId.set(id, a);
    return a;
  };
  const pieceImages = new Map(); // a picked piece shows the picture it was previewed with
  for (const e of raw) {
    if (e.kind === "start") {
      const a = { id: `pending-${++n}`, type: e.type, model: MODEL[e.type] || "sonnet", label: e.label, job: e.job, ...(e.piece ? { piece: e.piece } : {}), startedAt: e.t, endedAt: null, status: "working" };
      agents.push(a);
      pending.push(a);
      events.push({ t: e.t, agent: "main", kind: "start", ref: a, type: a.type, label: a.label, summary: `launched ${e.type}: ${e.label}` });
      continue;
    }
    if (e.kind === "end") {
      const a = (e.agent && byId.get(e.agent)) || pending.find((p) => p.type === typeOf(e.type)) || agents.find((x) => x.type === typeOf(e.type) && !x.endedAt && x.id !== "main");
      if (a) {
        a.endedAt = e.t;
        a.status = "done";
        const pi = pending.indexOf(a);
        if (pi >= 0) pending.splice(pi, 1);
        if (e.agent && !byId.has(e.agent)) byId.set(e.agent, a);
        events.push({ t: e.t, agent: a.id, kind: "stop", ref: a, type: a.type, label: a.label, summary: `${a.label} finished` });
      }
      continue;
    }
    const a = e.agent && e.agent !== "main" ? attach(e.agent, e.type, e.t) : agents[0];
    const ev = { t: e.t, agent: a?.id || "main", kind: e.kind || "tool", ...(e.tool ? { tool: e.tool } : {}), ...(e.file ? { file: e.file } : {}), summary: e.summary || "" };
    if (e.kind === "round") {
      events.push({ t: e.t, agent: "main", kind: "round", n: +e.n || 0, label: String(e.label || ""), summary: `revision ${e.n}: ${e.label || ""}`.trim() });
      continue;
    }
    if (e.kind === "write") {
      if (e.changes) ev.changes = e.changes;
      if (e.hints?.length) ev.hints = e.hints;
      const tg = targets[writeKey(e)];
      if (tg?.selector) ev.target = { selector: tg.selector, x: tg.x, y: tg.y, w: tg.w, h: tg.h, ...(tg.frame ? { frame: tg.frame } : {}) };
    } else if (e.kind === "ref") {
      Object.assign(ev, { title: e.title || e.url || "reference", url: e.url || null, image: e.image || null, ...(e.from ? { from: e.from } : {}), ...(e.studied ? { studied: true, take: e.take || "" } : {}) });
      ev.summary ||= `${e.studied ? "studied" : "looked at"} ${ev.title}`;
    } else if (e.kind === "asset") {
      Object.assign(ev, { file: e.file || null, assetKind: e.assetKind || "image", src: e.src || null, image: e.image || null });
      ev.summary ||= `${e.assetKind === "photo" ? "saved" : "made"} ${e.file ? path.basename(e.file) : "an image"}`;
    } else if (e.kind === "piece") {
      const key = slugOf(e.url || e.name);
      const image = e.image || pieceImages.get(key) || pieceImages.get(slugOf(e.name)) || null;
      if (e.image) [key, slugOf(e.name)].forEach((k) => k && pieceImages.set(k, e.image));
      Object.assign(ev, { name: e.name || key, url: e.url || null, image, ...(e.picked ? { picked: true } : {}) });
      ev.summary ||= `${e.picked ? "picked" : "previewed"} ${ev.name}`;
    }
    events.push(ev);
  }
  // events carry the agent's id only (the "ref" above is for filling in ids the matching found later)
  for (const ev of events)
    if (ev.ref) {
      ev.id = ev.ref.id;
      if (ev.kind === "stop") ev.agent = ev.ref.id;
      delete ev.ref;
    }
  const all = readFrames(d).map((f) => ({ ...f, ms: Date.parse(f.t) }));
  const startMs = Date.parse(agents[0].startedAt);
  const lastMs = Math.max(startMs, ...raw.map((e) => Date.parse(e.t) || 0), ...all.map((f) => f.ms || 0));
  const rounds = buildRounds(raw, all.map((f) => f.ms), startMs, task.endedAt ? Date.parse(task.endedAt) : lastMs);
  const frames = collapseFrames(all, rounds);
  for (const r of rounds) {
    const idx = frames.map((f, i) => (f.round === r.n ? i : -1)).filter((i) => i >= 0);
    r.frames = idx.length ? [idx[0], idx.at(-1)] : null;
  }
  // Who was working when each frame was taken.
  for (const f of frames) {
    f.agents = agents.filter((a) => a.startedAt <= f.t && (!a.endedAt || a.endedAt >= f.t)).map((a) => a.id);
    f.at = f.t;
    f.image = f.file;
    f.url ??= url || task.filmUrl || null;
    events.push({ t: f.t, at: f.t, agent: "main", kind: "frame", image: f.file, url: f.url, width: f.width, height: f.height, ...(f.scale ? { scale: f.scale } : {}), summary: "" });
    // the viewer needs the sections' places, not their hashes
    if (f.sections) f.sections = f.sections.map(({ id, y, h }) => ({ id, y, h }));
    delete f.areas;
    delete f.ms;
  }
  if (task.endedAt) events.push({ t: task.endedAt, at: task.endedAt, agent: "main", kind: "done", summary: "done" });
  events.sort((p, q) => (p.t < q.t ? -1 : p.t > q.t ? 1 : 0));
  const film = { version: 2, task: { id: task.id, title: task.title, startedAt: agents[0].startedAt, endedAt: task.endedAt || null, page: task.page?.dir || null, url: url || task.filmUrl || null }, agents, rounds, events, frames };
  const tmp = path.join(d, "film.json.tmp");
  fs.writeFileSync(tmp, JSON.stringify(film, null, 1));
  fs.renameSync(tmp, path.join(d, "film.json"));
  return film;
}

export function readFrames(d) {
  return readJsonIn(d, "frames.json", []);
}

/** Save a frame (a JPEG buffer) and index it. A frame is the whole page, top to bottom, at `scale` of its CSS pixels. */
export function addFrame(task, buf, { caption = "", width = 1440, height = 900, scale, pageHeight, url, dir, extra } = {}) {
  const d = filmDir(task.id, dir);
  fs.mkdirSync(path.join(d, "frames"), { recursive: true });
  const frames = readFrames(d);
  const file = `frames/${String(frames.length + 1).padStart(4, "0")}.jpg`;
  fs.writeFileSync(path.join(d, file), buf);
  frames.push({ t: new Date().toISOString(), file, width, height, caption, ...(scale ? { scale } : {}), ...(pageHeight ? { pageHeight } : {}), ...(url ? { url } : {}), ...(extra || {}) });
  fs.writeFileSync(path.join(d, "frames.json"), JSON.stringify(frames));
  return file;
}

/** The newest write/stitch event time (what a new frame would show), or null before the page has been written to. */
export function lastChangeAt(task, dir) {
  const ev = readEvents(filmDir(task.id, dir));
  // Only writes and stitches change what the page looks like (an install doesn't).
  for (let i = ev.length - 1; i >= 0; i--) if (["write", "stitch"].includes(ev[i].kind)) return ev[i].t;
  return null;
}
