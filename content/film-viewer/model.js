/* Drip Film: the story model. Pure functions, no DOM: turns film.json into a timed story (chapters, frames, cursors,
   camera) that the page renders at any time t, so seeking is exact and cursors stay in sync with frames.
   Loaded by index.html as a plain script (window.DripFilm) and by the tests through node:vm. */
(function (root) {
  'use strict';

  // Agent colours: Director first, then builders, then everyone else, in start order.
  const COLORS = ['#93A2FF', '#C8F031', '#FF9EC7', '#6FE3D2', '#F4EFE4', '#B9A3FF', '#FFD36E'];
  const KIND_NAME = { director: 'Director', builder: 'Builder', helper: 'Helper', scout: 'Scout', checker: 'Checker', critic: 'Critic' };
  const IMG = /\.(png|jpe?g|webp|avif|gif|svg)(\?|$)/i;

  const ms = (v) => { const n = typeof v === 'number' ? v : Date.parse(v); return Number.isFinite(n) ? n : null; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (x) => { x = clamp(x, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const easeOut = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 4);
  const fmt = (s) => { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60); return String(m).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const fmtLong = (s) => { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60), r = s % 60; return m ? m + ' min' + (r ? ' ' + r + ' s' : '') : r + ' s'; };
  const base = (f) => String(f || '').split(/[\\/]/).pop();
  const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };

  /** film.json (old v1 or new) -> one normalised shape. Unknown kinds are ignored; missing parts are empty. */
  function normalize(film) {
    film = film || {};
    const task = film.task || {};
    const evs = (film.events || []).map((e) => Object.assign({}, e, { ms: ms(e.t != null ? e.t : e.at) })).filter((e) => e.ms != null).sort((a, b) => a.ms - b.ms);
    const start = ms(task.startedAt) || (evs[0] && evs[0].ms) || 0;
    const doneEv = evs.find((e) => e.kind === 'done');
    const end = ms(task.endedAt) || (doneEv ? ms(doneEv.at) || doneEv.ms : null);

    // Agents: from agents[] and start events; named Director / Builder 1 / Builder 2 ... in start order.
    const byId = new Map();
    const add = (a) => {
      const id = String(a.id || a.agent || '');
      if (!id || byId.has(id)) return;
      byId.set(id, { id, type: id === 'main' ? 'director' : String(a.type || 'agent').replace(/^drip:/, '').toLowerCase(), job: a.label || a.job || '', start: ms(a.startedAt) || ms(a.t) || start, end: ms(a.endedAt) });
    };
    if (!(film.agents || []).some((a) => a.id === 'main')) add({ id: 'main', type: 'director', startedAt: start });
    (film.agents || []).forEach(add);
    evs.filter((e) => e.kind === 'start' && e.id).forEach((e) => add({ id: e.id, type: e.type, label: e.label, t: e.ms }));
    evs.filter((e) => (e.kind === 'stop' || e.kind === 'end') && byId.has(String(e.id || e.agent || ''))).forEach((e) => { const a = byId.get(String(e.id || e.agent)); if (!a.end && a.id !== 'main') a.end = e.ms; });
    const agents = [...byId.values()].sort((a, b) => (a.id === 'main' ? -1 : b.id === 'main' ? 1 : a.start - b.start));
    const count = {};
    agents.forEach((a, i) => {
      const k = KIND_NAME[a.type] || 'Agent';
      count[k] = (count[k] || 0) + 1;
      a.color = COLORS[i % COLORS.length];
    });
    const seen = {};
    agents.forEach((a) => { const k = KIND_NAME[a.type] || 'Agent'; seen[k] = (seen[k] || 0) + 1; a.name = k === 'Director' || count[k] === 1 && k !== 'Builder' ? k : k + ' ' + seen[k]; });
    if (end) agents.forEach((a) => { if (!a.end) a.end = end; });

    // Rounds: round 1 is the initial build; each later one is a revision (the user's next request). Old films have one.
    let rounds = (film.rounds || []).map((r, i) => ({ n: +r.n || i + 1, label: String(r.label || ''), startMs: ms(r.startMs) != null ? +r.startMs : start, endMs: r.endMs != null ? +r.endMs : Infinity })).sort((a, b) => a.startMs - b.startMs);
    if (!rounds.length) rounds = [{ n: 1, label: '', startMs: start, endMs: Infinity }];
    rounds[0].startMs = Math.min(rounds[0].startMs, start);
    const roundOf = (m) => { let k = 0; rounds.forEach((r, i) => { if (m >= r.startMs) k = i; }); return k; };

    const list = (kind, top) => (film[top] || []).map((x) => Object.assign({ ms: ms(x.t || x.at) || start }, x)).concat(evs.filter((e) => e.kind === kind));
    const refs = list('ref', 'refs').filter((r) => r.image || r.title).map((r) => ({ round: roundOf(r.ms), ms: r.ms, title: r.title || host(r.url), site: host(r.url), url: r.url || null, image: r.image || null }));
    const pieces = list('piece', 'pieces').filter((p) => p.name || p.image).map((p) => ({ round: roundOf(p.ms), ms: p.ms, title: p.name || base(p.url).replace(/\.json$/, ''), site: host(p.url), url: p.url || null, image: p.image || null }));
    const assets = list('asset', 'assets').map((a) => {
      // The recording's thumbnail (next to the film) first; a project file path is not reachable from the film folder.
      const src = a.image || (IMG.test(a.src || '') ? a.src : null);
      return { round: roundOf(a.ms), ms: a.ms, title: base(a.file || a.src), site: a.assetKind || (a.kind !== 'asset' ? a.kind : '') || '', image: src || null };
    }).filter((a) => a.title);

    const writes = evs.filter((e) => e.kind === 'write').map((e) => {
      const t = e.target && Number.isFinite(+e.target.x) && Number.isFinite(+e.target.y) ? { x: +e.target.x, y: +e.target.y, w: Math.max(1, +e.target.w || 1), h: Math.max(1, +e.target.h || 1), selector: e.target.selector || '', frame: e.target.frame || null } : null;
      const hints = (e.hints || []).map((h) => String(h).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')).filter(Boolean);
      return { ms: e.ms, agent: byId.has(String(e.agent)) ? String(e.agent) : 'main', file: base(e.file), target: t, hints, rewrite: !!(e.changes && e.changes.rewrite) };
    });

    // Frames: new frame events and old frames[] (file or image), deduplicated by image, in time order.
    const fr = [];
    const seenImg = new Set();
    const pushFrame = (f, t) => {
      const src = f.image || f.file;
      if (!src || seenImg.has(src) || t == null) return;
      seenImg.add(src);
      fr.push({ ms: t, src, width: +f.width || 1440, height: +f.height || 0, url: f.url || task.url || null, bad: f.bad === true || f.caption === 'error', sections: Array.isArray(f.sections) ? f.sections : null, diff: Array.isArray(f.diff) ? f.diff : null, mask: Array.isArray(f.mask) ? f.mask : [], seq: fr.length });
    };
    (film.frames || []).forEach((f) => pushFrame(f, ms(f.t || f.at)));
    evs.filter((e) => e.kind === 'frame').forEach((e) => pushFrame(e, ms(e.at) || e.ms));
    fr.sort((a, b) => a.ms - b.ms);
    fr.forEach((f, i) => { f.idx = i; f.round = roundOf(f.ms); });

    return { rounds, title: task.title || 'Drip Film', url: task.url || (fr.length ? fr[fr.length - 1].url : null), start, end, live: !end, agents, refs, pieces, assets, writes, frames: fr };
  }

  /* ---- frame quality (the page measures pixels, these judge them) ---- */

  /** stats: {std, mean, redRows: [{y, frac}], rows} from a small canvas copy. Blank pages and dev-server error overlays are bad. */
  function judgeFrame(st) {
    if (!st) return { bad: false };
    if (st.std < 4) return { bad: true, why: 'blank' };
    // An error overlay: a dark page crossed by a thin, wide red bar near the top (Vite, Next and webpack all draw one).
    const thin = (st.redRows || []).filter((r) => r.frac >= 0.45 && r.y < 0.4);
    if (st.mean < 100 && thin.length && thin.length <= 3) return { bad: true, why: 'error' };
    return { bad: false };
  }

  /** Where the page changed between two frames, in page px: rows are [lum] per row over the page height; mask / prevMask
   *  are the animated row ranges ([[y0, y1], ...] in page px) of each frame, which never count. */
  function changeBand(prevRows, prevH, rows, h, mask, prevMask) {
    if (!rows || !rows.length) return null;
    if (!prevRows || !prevRows.length) return { y0: 0, y1: h };
    const inMask = (ranges, y) => (ranges || []).some((r) => y >= r[0] && y <= r[1]);
    let y0 = null, y1 = null;
    for (let i = 0; i < rows.length; i++) {
      const y = (i + 0.5) * (h / rows.length);
      // rows that move on their own (a marquee, a ticker) are not changes; the recorder found them
      if (inMask(mask, y) || (y <= prevH && inMask(prevMask, y))) continue;
      let d;
      if (y > prevH) d = 255;
      else d = Math.abs(rows[i] - prevRows[clamp(Math.floor((y / prevH) * prevRows.length), 0, prevRows.length - 1)]);
      if (d > 2.5) { if (y0 == null) y0 = y; y1 = y; }
    }
    return y0 == null ? null : { y0: Math.max(0, y0 - h / rows.length), y1: Math.min(h, y1 + h / rows.length) };
  }

  /* ---- the story ----
     Round 1: references wall, pieces wall, then the page built in one window. Every later round is a chapter: a title card
     ("Revision 2: make the hero bolder"), that round's own new references (up to 4), then its beats.
     A beat is one section that was added, changed or removed between two frames: the camera goes to it once, top to bottom,
     and the new frame is revealed only in that section's band. A write belongs to the frame it produced. */

  const T = {
    intro: 1.4, cardGap: 0.32, cardIn: 0.9, wallHold: 1.8, converge: 1.1, blank: 2.2, hold: 2.4, fade: 0.7, travel: 0.85, maxCards: 8,
    title: 1.2, revCards: 4, beatMin: 1.2, beatMax: 1.8, beatFloor: 0.8, outline: 0.6, tail: 0.5, lead: 0.2,
    budget1: 45, budgetRev: 15, bigChange: 0.15, tourMax: 7,
  };

  const kebab = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  /** The section a write landed in: its box measured on this very frame (a box from another frame is refused), else a
   *  hint (a data-section, an id, a file name) that names the section. Returns a section of `secs` or null. */
  function sectionOf(w, f, secs) {
    if (w.target && (!w.target.frame || w.target.frame === f.src)) {
      const cy = w.target.y + w.target.h / 2;
      const hit = secs.filter((s) => cy >= s.y && cy <= s.y + s.h).sort((a, b) => a.h - b.h)[0];
      if (hit) return hit;
    }
    for (const h of w.hints || []) {
      const hit = secs.find((s) => kebab(s.id) === h) || secs.find((s) => kebab(s.id).startsWith(h + '-') || h.startsWith(kebab(s.id) + '-'));
      if (hit) return hit;
    }
    return null;
  }

  /** What to show for a frame: one beat per changed section, top to bottom. Returns { beats, stops } where `stops` are
   *  cursor visits (legacy and first frames, which have no sections to reveal) and `notes` the writes no section shows. */
  function planFrame(f, prev, info, writes, first) {
    const inf = info.get(f.src) || {};
    const pageW = f.width || 1440;
    const entries = [];
    const consecutive = prev && prev.idx != null && f.idx === prev.idx + 1;
    const diff = !first && prev && consecutive && f.diff ? f.diff : null;
    const secs = (diff ? diff.filter((d) => d.status !== 'removed') : f.sections || []).map((d) => ({ id: d.id, y: d.y, h: d.h }));
    let beats = [];
    if (diff) {
      diff.filter((d) => d.status !== 'same').forEach((d) => {
        const moved = d.status === 'moved';
        beats.push({ id: d.id, kind: d.status, mode: moved ? 'outline' : 'full', y0: d.y, y1: d.y + Math.max(8, d.h), area: d.area || 0, agent: null, rebuilt: false, writes: [] });
      });
    } else if (!first && prev && inf.band) {
      // no sections recorded (an old film): the band of rows that changed is the one beat
      const b = inf.band;
      beats.push({ id: 'page', kind: 'changed', mode: 'full', y0: b.y0, y1: b.y1, area: Math.min(1, (b.y1 - b.y0) / Math.max(1, inf.pageH || f.height || 900)), agent: null, rebuilt: false, writes: [] });
    }
    beats.sort((a, b) => a.y0 - b.y0);
    const stops = [];
    const notes = [];
    const merged = new Map(); // agent|section -> { agent, sec, file, rewrite }: writes are merged per agent and section
    writes.forEach((w) => {
      const okBox = w.target && (!w.target.frame || w.target.frame === f.src);
      if (diff) {
        const sec = sectionOf(w, f, secs);
        const beat = sec && beats.find((b) => b.id === sec.id && b.kind !== 'removed');
        if (!beat) { notes.push(w); return; } // changes no visible section: a line in the side log, no camera move
        const k = w.agent + '|' + sec.id;
        const m = merged.get(k) || { agent: w.agent, beat, sec, file: w.file, rewrite: false, target: null };
        m.file = w.file;
        m.rewrite = m.rewrite || w.rewrite;
        if (okBox && w.target.y >= sec.y - 2 && w.target.y + w.target.h <= sec.y + sec.h + 2) m.target = w.target;
        merged.set(k, m);
        beat.writes.push(w);
      } else if (okBox) stops.push(w); // the first frame and old films: the cursor visits the write's box
      else notes.push(w);
    });
    merged.forEach((m) => {
      const b = m.beat;
      b.agent = b.agent || m.agent;
      if (m.rewrite && b.mode === 'full' && b.kind === 'changed') b.rebuilt = true;
      entries.push(m);
    });
    // cursors: only for a section that was added, or changed by 15% or more, and written by that agent; never while typing a rewrite
    beats.forEach((b) => {
      b.cursors = [];
      if (b.rebuilt || b.mode !== 'full') return;
      if (!(b.kind === 'added' || (b.kind === 'changed' && b.area >= T.bigChange))) return;
      entries.filter((m) => m.beat === b).forEach((m) => b.cursors.push({ agent: m.agent, file: m.file, target: m.target }));
    });
    beats.forEach((b) => { b.dur = b.mode === 'outline' ? T.outline : b.rebuilt ? 1.4 : Math.min(T.beatMax, Math.max(T.beatMin, T.beatMin + 0.6 * b.area)); });
    void pageW;
    return { beats, stops, notes, entries };
  }

  /** n: normalize() output. info: Map src -> {pageH, bad, band} (measured frames; frames not measured yet are left out, so
   *  a newest frame still loading never reorders what is already there). Returns everything the page needs, in story
   *  seconds at 1x. */
  function buildStory(n, info, opts) {
    opts = opts || {};
    info = info || new Map();
    const live = !!opts.live;
    const chapters = [];
    const titles = [];
    const dims = [];
    const cards = [];
    const frames = [];
    const beatsOut = [];
    const writesAt = []; // cursor stops: { t, agent, target, file }
    const pulses = []; // the selection box on what changed: { t, agent, target }
    const notes = []; // writes that show nowhere, and rebuilt sections: { t, until, agent, file }
    const camKeys = [];
    let t = T.intro;

    const good = n.frames.filter((f) => !f.bad && info.has(f.src) && !info.get(f.src).bad && !info.get(f.src).dup);
    // the rounds that have something to show: round 1 always, the others when they have a frame
    const roundIdx = [];
    n.rounds.forEach((r, i) => { if (i === 0 || good.some((f) => f.round === i)) roundIdx.push(i); });
    const storyRound = (i) => { let k = 0; roundIdx.forEach((r, j) => { if (i >= r) k = j; }); return k; };
    const roundInfo = roundIdx.map((i) => Object.assign({}, n.rounds[i], { story: roundIdx.indexOf(i), t0: 0, t1: 0 }));
    const inRound = (items, j) => items.filter((it) => storyRound(it.round || 0) === j);
    const wallTo = (items, label, chapter, line, opts2) => {
      if (!items.length) return;
      opts2 = opts2 || {};
      const shown = items.slice(0, opts2.max || T.maxCards);
      const s = t;
      shown.forEach((it, i) => cards.push(Object.assign({ group: chapter, i, of: shown.length, tin: s + 0.2 + i * T.cardGap }, it)));
      t = s + 0.2 + shown.length * T.cardGap + T.cardIn + T.wallHold;
      chapters.push({ id: chapter, label, start: s, end: t, line, cut: opts2.cut !== false });
    };

    let windowIn = null;
    let prevStory = null;
    const roundOut = [];
    let tourSecs = 0;
    roundIdx.forEach((ri, j) => {
      const r = n.rounds[ri];
      const mine = good.filter((f) => storyRound(f.round) === j);
      const t0 = t;
      let chapterAt = chapters.length;
      if (j === 0) {
        wallTo(inRound(n.refs, j), 'References', 'refs', 'Looked at ' + inRound(n.refs, j).length + (inRound(n.refs, j).length === 1 ? ' reference' : ' references'));
        const pc = inRound(n.pieces, j).concat(inRound(n.assets, j));
        wallTo(pc, 'Pieces', 'pieces', pickLine({ pieces: inRound(n.pieces, j), assets: inRound(n.assets, j) }));
        cards.forEach((c) => { const ch = chapters.find((x) => x.id === c.group); c.tout = ch.end - 0.15; c.last = ch.id === chapters[chapters.length - 1].id; });
        chapterAt = chapters.length;
        if (mine.length || (n.writes.length && !live)) { windowIn = t; if (chapters.length) t += T.converge * 0.6; }
      } else {
        const label = 'Revision ' + r.n;
        const text = r.label ? label + ': ' + r.label : label;
        titles.push({ start: t, end: t + T.title, text, n: r.n });
        const dimFrom = t;
        t += T.title;
        const refs = inRound(n.refs, j);
        const before = cards.length;
        wallTo(refs, label, 'rev' + r.n, 'Looked at ' + Math.min(refs.length, T.revCards) + ' new ' + (Math.min(refs.length, T.revCards) === 1 ? 'reference' : 'references'), { max: T.revCards, cut: false });
        for (let i = before; i < cards.length; i++) { const c = cards[i]; c.tout = t - 0.15; c.last = false; }
        dims.push({ start: dimFrom, end: t });
        const rc = chapters.find((c) => c.id === 'rev' + r.n);
        if (rc) { rc.start = dimFrom; rc.cut = true; } else chapters.push({ id: 'rev' + r.n, label, start: dimFrom, end: t, line: '', cut: true });
        chapterAt = chapters.length;
      }

      // ---- plan this round's frames, then fit them in the round's length
      const plans = [];
      mine.forEach((f) => {
        const k = good.indexOf(f);
        const prev = good[k - 1] || null;
        const ws = n.writes.filter((w) => (!prev || w.ms >= prev.ms) && w.ms < f.ms);
        const first = !prevStory && !plans.length;
        const plan = planFrame(f, prev, info, ws, first);
        if (!first && !plan.beats.length && !plan.stops.length) {
          plan.notes.forEach((w, i) => notes.push({ t: t + i * 0.6, until: t + i * 0.6 + 1.8, agent: w.agent, file: w.file })); // shows nothing new: no frame
          return;
        }
        plans.push({ f, plan, first, prev });
      });
      const budget = j === 0 ? T.budget1 : T.budgetRev;
      const frameLen = (p) => {
        const inf = info.get(p.f.src);
        const pageH = inf.pageH || p.f.height || 900;
        if (p.first) return T.fade + 0.9 + Math.min(4, p.plan.stops.filter((w) => w.target).length * 0.55 + Math.min(2.4, Math.max(0, pageH / ((p.f.width || 1440) * 0.625) - 1) * 0.5));
        const stopsLen = p.plan.stops.length ? 0.6 + p.plan.stops.length * 0.55 : 0;
        return T.lead + p.plan.beats.reduce((a, b) => a + b.dur, 0) + stopsLen + T.tail;
      };
      const roundLen = () => (t - (j === 0 ? 0 : t0)) + plans.reduce((a, p) => a + frameLen(p), 0);
      if (roundLen() > budget) {
        const all = plans.flatMap((p) => p.plan.beats).filter((b) => b.mode === 'full');
        const sum = () => all.reduce((a, b) => a + b.dur, 0);
        const room = Math.max(0, sum() - (roundLen() - budget));
        const k = sum() ? room / sum() : 1;
        all.forEach((b) => { b.dur = Math.max(T.beatFloor, b.dur * Math.min(1, k)); });
        const small = all.filter((b) => b.kind === 'changed').sort((a, b) => a.area - b.area);
        while (roundLen() > budget && small.length) { const b = small.shift(); b.mode = 'outline'; b.dur = T.outline; b.cursors = []; b.rebuilt = false; }
        // a revision that touches dozens of sections: the outline pulses themselves shorten (never below 0.2 s)
        if (roundLen() > budget) {
          const outl = plans.flatMap((p) => p.plan.beats).filter((b) => b.mode === 'outline');
          const sum2 = outl.reduce((x, b) => x + b.dur, 0);
          const k2 = sum2 ? Math.max(0, sum2 - (roundLen() - budget)) / sum2 : 1;
          outl.forEach((b) => { b.dur = Math.max(0.2, b.dur * k2); });
        }
      }

      // ---- lay the frames out in time
      if (windowIn == null && plans.length) windowIn = t;
      plans.forEach((p, pi) => {
        const f = p.f, inf = info.get(f.src), plan = p.plan;
        const pageW = f.width || 1440;
        const pageH = inf.pageH || f.height || 900;
        const lastOne = j === roundIdx.length - 1 && pi === plans.length - 1 && !live;
        const fr = { src: f.src, ms: f.ms, start: t, end: t, pageW, pageH, url: f.url, last: lastOne, band: !p.first && !f.diff ? inf.band || null : null, fade: p.first ? T.fade : 0, prevSrc: prevStory ? prevStory.src : null, round: r.n, beats: plan.beats, first: p.first };
        frames.push(fr);
        const fi = frames.length - 1;
        if (p.first) camKeys.push({ t, y: 0, top: 0, frame: fi });
        let cur = t + (p.first ? T.fade + 0.2 : T.lead);
        // beats, top to bottom
        let lastY = -1;
        plan.beats.forEach((b) => {
          b.start = cur;
          b.end = cur + b.dur;
          b.frame = fi;
          b.dir = b.y0 >= lastY ? 'down' : 'up';
          lastY = b.y0;
          b.wipe = Math.min(1.0, b.dur * 0.7);
          const box = { x: 0, y: b.y0, w: pageW, h: Math.max(8, b.y1 - b.y0) };
          pulses.push({ t: b.start + (b.kind === 'removed' ? 0 : 0.05), agent: b.agent, target: { x: 6, y: box.y, w: pageW - 12, h: box.h }, kind: b.kind, moved: b.kind === 'moved' });
          if (b.mode === 'full') camKeys.push({ t: b.start, y: (b.y0 + b.y1) / 2, top: b.y0, frame: fi });
          b.cursors.forEach((c) => writesAt.push({ t: b.start + 0.2, agent: c.agent, target: c.target || box, file: c.file }));
          if (b.rebuilt) { const m = (b.writes[0] || {}); notes.push({ t: b.start, until: b.end + 0.4, agent: m.agent || b.agent, file: b.id, verb: 'rebuilt' }); }
          beatsOut.push(b);
          cur = b.end;
        });
        // cursor visits (first frame and old films): spread along the hold
        if (plan.stops.length) {
          const a = p.first ? t + T.fade + 0.3 : cur + 0.2;
          const step = 0.55;
          plan.stops.forEach((w, i) => {
            const at = a + i * step;
            writesAt.push({ t: at, agent: w.agent, target: w.target, file: w.file });
            pulses.push({ t: at, agent: w.agent, target: { x: w.target.x, y: w.target.y, w: w.target.w, h: w.target.h }, kind: 'write' });
            camKeys.push({ t: at - 0.25, y: w.target.y + w.target.h / 2, top: w.target.y, frame: fi });
          });
          cur = Math.max(cur, a + plan.stops.length * step + 0.4);
        }
        plan.notes.forEach((w, i) => notes.push({ t: t + (p.first ? T.fade : T.lead) + i * 0.6, until: t + (p.first ? T.fade : T.lead) + i * 0.6 + 1.8, agent: w.agent, file: w.file }));
        if (p.first) cur = Math.max(cur, t + frameLen(p) - 0.1);
        cur += p.first ? 0 : T.tail;
        // the finished page is toured top to bottom at the very end
        if (lastOne) {
          const tall = Math.max(0, pageH / (pageW * 0.625) - 1);
          const tour = Math.min(T.tourMax, 2.2 + (tall + 1) * 1.5);
          camKeys.push({ t: cur + 0.9, y: 0, top: 0, frame: fi, slow: true });
          camKeys.push({ t: cur + tour - 0.6, y: pageH, top: pageH, frame: fi, slow: true });
          cur += tour;
          tourSecs = tour;
        }
        fr.end = cur;
        t = cur;
        prevStory = fr;
      });
      if (j === 0 && !plans.length && n.writes.length && !live && windowIn != null) {
        // writes but no usable frame: cursors on a blank page
        const ws = n.writes.filter((w) => w.target);
        ws.forEach((w, i) => { writesAt.push({ t: t + 0.3 + i * 0.4, agent: w.agent, target: w.target, file: w.file }); camKeys.push({ t: t + 0.05 + i * 0.4, y: w.target.y + w.target.h / 2, top: w.target.y, frame: -1 }); });
        t += T.blank + 0.6;
      }
      if (j === 0) { if (plans.length || windowIn != null) chapters.push({ id: 'build', label: 'Build', start: chapters.length ? chapters[chapters.length - 1].end : t0, end: t }); }
      else chapters.push({ id: 'rev' + r.n + '-build', label: 'Revision ' + r.n, start: chapters.find((c) => c.id === 'rev' + r.n).end, end: t, line: '', cut: false });
      roundInfo[j].t0 = t0;
      roundInfo[j].t1 = t;
      // a round's length leaves out the closing tour of the finished page
      roundOut.push({ n: r.n, label: r.label, start: j === 0 ? 0 : t0, end: t, length: t - (j === 0 ? 0 : t0) - tourSecs, budget });
      void chapterAt;
    });
    // chapters never overlap: a chapter that ends where the next starts
    for (let i = 1; i < chapters.length; i++) if (chapters[i].start < chapters[i - 1].end) chapters[i - 1].end = chapters[i].start;

    const total = Math.max(t, T.intro + 0.4);
    camKeys.sort((a, b) => a.t - b.t);

    // Map real time to story time through anchors (frames and round starts), for agent presence and the live head.
    const anchors = [{ ms: n.start, t: 0 }];
    frames.forEach((f) => anchors.push({ ms: f.ms, t: f.start }));
    const lastMs = n.end || Math.max(n.start, ...n.frames.map((f) => f.ms), ...n.writes.map((w) => w.ms));
    anchors.push({ ms: lastMs, t: total });
    anchors.sort((a, b) => a.ms - b.ms || a.t - b.t);
    for (let i = 1; i < anchors.length; i++) if (anchors[i].t < anchors[i - 1].t) anchors[i].t = anchors[i - 1].t;
    const realToStory = (m) => {
      if (m <= anchors[0].ms) return 0;
      for (let i = 1; i < anchors.length; i++) if (m <= anchors[i].ms) { const a = anchors[i - 1], b = anchors[i]; return a.t + (b.t - a.t) * ((m - a.ms) / Math.max(1, b.ms - a.ms)); }
      return total;
    };
    const storyToReal = (s) => {
      if (s <= 0) return n.start;
      for (let i = 1; i < anchors.length; i++) if (s <= anchors[i].t) { const a = anchors[i - 1], b = anchors[i]; return a.ms + (b.ms - a.ms) * ((s - a.t) / Math.max(1e-6, b.t - a.t)); }
      return lastMs;
    };

    const agents = n.agents.map((a) => ({ id: a.id, name: a.name, color: a.color, type: a.type, from: a.id === 'main' ? 0 : realToStory(a.start), to: a.end ? realToStory(a.end) : Infinity }));
    const stops = [0].concat(chapters.map((c) => c.start), frames.map((f) => f.start), beatsOut.filter((b) => b.mode === 'full').map((b) => b.start)).filter((v, i, arr) => arr.indexOf(v) === i).sort((a, b) => a - b);

    return { total, chapters, cards, frames, beats: beatsOut, writes: writesAt.sort((a, b) => a.t - b.t), pulses: pulses.sort((a, b) => a.t - b.t), notes: notes.sort((a, b) => a.t - b.t), titles, dims, rounds: roundOut, camKeys, windowIn, agents, stops, realToStory, storyToReal, title: n.title, url: n.url, live, runSeconds: ((n.end || lastMs) - n.start) / 1000 };
  }

  function pickLine(n) {
    const p = n.pieces.length, a = n.assets.length;
    if (p && a) return 'Picked ' + p + (p === 1 ? ' piece' : ' pieces') + ' and ' + a + (a === 1 ? ' asset' : ' assets');
    if (p) return 'Picked ' + p + (p === 1 ? ' piece' : ' pieces');
    return 'Gathered ' + a + (a === 1 ? ' asset' : ' assets');
  }

  /* ---- sampling the story at time t ---- */

  /** Which frames show at t: {cur, prev, mix} (mix 0..1 = how far cur has faded in). */
  function frameAt(s, t) {
    const fs = s.frames;
    if (!fs.length || t < fs[0].start) return { cur: -1, prev: -1, mix: 0 };
    let k = fs.length - 1;
    while (k > 0 && fs[k].start > t) k--;
    // only a round's very first frame fades in whole; every other change is revealed in its section's band (beatsAt)
    const mix = fs[k].fade > 0 ? ease((t - fs[k].start) / fs[k].fade) : 1;
    return { cur: k, prev: k - 1, mix };
  }

  /** Camera: the page y (page px) at the centre of the view, eased between keys. */
  function cameraAt(s, t, vh) {
    const ks = s.camKeys;
    if (!ks.length) return 0;
    // a tall change is shown from its top, not its middle
    const y = (k) => (vh && !k.slow ? Math.min(k.y, k.top + vh * 0.42) : k.y);
    if (t <= ks[0].t) return y(ks[0]);
    let i = 0;
    while (i < ks.length - 1 && ks[i + 1].t <= t) i++;
    const a = ks[i], b = ks[i + 1];
    if (!b) return y(a);
    const span = b.slow ? b.t - a.t : Math.min(1.1, b.t - a.t);
    return y(a) + (y(b) - y(a)) * ease((t - (b.t - span)) / span);
  }

  /** Cursors at t: one per agent with targeted writes, gliding to each target and arriving at the write. */
  function cursorsAt(s, t) {
    const out = [];
    s.agents.forEach((a) => {
      const ws = s.writes.filter((w) => w.agent === a.id && w.target);
      if (!ws.length) return;
      const first = ws[0].t - T.travel - 0.3;
      if (t < first || t > Math.max(a.to, ws[ws.length - 1].t + 1.5) + 0.6) return;
      const point = (w) => ({ x: w.target.x + Math.min(w.target.w * 0.35, 160), y: w.target.y + Math.min(w.target.h * 0.45, 70) });
      // i: the last write the cursor reached; it leaves for the next one just in time to arrive at it
      let i = -1;
      while (i < ws.length - 1 && ws[i + 1].t <= t) i++;
      const next = ws[i + 1];
      const here = i >= 0 ? point(ws[i]) : null;
      let p = here, writing = null, moving = false;
      if (next) {
        const tr = i >= 0 ? Math.min(T.travel, (next.t - ws[i].t) * 0.7) : T.travel;
        const to = point(next);
        const from = here || { x: to.x - 180, y: to.y + 120 };
        if (t > next.t - tr) {
          moving = true;
          const k = ease((t - (next.t - tr)) / tr);
          p = { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k };
        } else if (!here) p = from;
      }
      if (!moving && i >= 0 && t - ws[i].t < 1.6) writing = ws[i];
      const end = Math.max(a.to, ws[ws.length - 1].t + 1.5);
      const alpha = Math.min(clamp((t - first) / 0.35, 0, 1), clamp((end + 0.6 - t) / 0.6, 0, 1));
      out.push({ id: a.id, name: a.name, color: a.color, x: p.x, y: p.y, alpha, writing });
    });
    return out;
  }

  /** The selection box on what changed (a hairline outline in the writer's colour, 1.6 s): one per beat. */
  function marksAt(s, t) {
    return s.pulses.filter((w) => w.target && t >= w.t && t < w.t + 1.6).map((w) => ({ w, k: (t - w.t) / 1.6 }));
  }

  /** The side log: a write that changes no visible section, or a section rebuilt in place (one line, no camera move). */
  function noteAt(s, t) {
    let last = null;
    for (const w of s.notes) { if (w.t > t) break; if (t < w.until) last = w; }
    return last;
  }

  /** The beats of the frame showing at t with their state: pending (old picture still shows in the band), wipe (p 0..1:
   *  the new picture is revealed in the band, in the direction of the cursor) or done. A removed section is a ghost of the
   *  old band fading out; a rebuilt one dissolves the old band into the new. */
  function beatsAt(s, t) {
    const fa = frameAt(s, t);
    const fr = s.frames[fa.cur];
    if (!fr) return [];
    return fr.beats.filter((b) => b.mode === 'full').map((b) => {
      const p = clamp((t - b.start) / Math.max(0.01, b.wipe), 0, 1);
      return { b, p: ease(p), state: t < b.start ? 'pending' : p >= 1 ? 'done' : 'wipe' };
    });
  }

  /** The revision title card at t: { text, o } (o = opacity 0..1) or null. */
  function titleAt(s, t) {
    for (const c of s.titles) if (t >= c.start - 0.01 && t <= c.end + 0.01) return { text: c.text, o: Math.min(easeOut((t - c.start) / 0.35), 1 - ease((t - (c.end - 0.3)) / 0.3)), n: c.n };
    return null;
  }

  /** How much of the window shows at t: 1, or less while a revision's title card and new references are on screen. */
  function dimAt(s, t) {
    let d = 0;
    for (const c of s.dims) d = Math.max(d, clamp((t - c.start) / 0.35, 0, 1) * clamp((c.end - t) / 0.35, 0, 1));
    return 1 - 0.88 * d;
  }

  function agentsAt(s, t) { return s.agents.filter((a) => t >= a.from && t <= a.to); }
  function chapterAt(s, t) { return s.chapters.find((c) => t >= c.start && t < c.end) || null; }

  /** Card placement on the wall: a loose grid, slightly turned, inside a box of w x h px. */
  function wallSlot(i, of, w, h) {
    const cols = of <= 3 ? of : of <= 4 ? 2 : of <= 6 ? 3 : 4;
    const rows = Math.ceil(of / cols);
    const narrow = w < 640;
    const c2 = narrow ? Math.min(2, cols) : cols;
    const r2 = Math.ceil(of / c2);
    const gap = narrow ? 12 : 28;
    const cw = Math.min(narrow ? 999 : 340, (w - gap * (c2 - 1)) / c2, ((h - gap * (r2 - 1)) / r2 - 34) * 1.6);
    const ch = cw / 1.6 + 34;
    const col = i % c2, row = Math.floor(i / c2);
    const inRow = Math.min(c2, of - row * c2);
    const x0 = (w - (inRow * cw + (inRow - 1) * gap)) / 2;
    const y0 = (h - (r2 * ch + (r2 - 1) * gap)) / 2;
    const tilt = narrow ? 0 : ((i * 37) % 5 - 2) * 0.9;
    const lift = narrow ? 0 : ((i * 53) % 3 - 1) * 10;
    void rows;
    return { x: x0 + col * (cw + gap), y: y0 + row * (ch + gap) + lift, w: cw, h: ch, r: tilt };
  }

  const api = { normalize, buildStory, judgeFrame, changeBand, frameAt, cameraAt, cursorsAt, marksAt, noteAt, beatsAt, titleAt, dimAt, agentsAt, chapterAt, wallSlot, fmt, fmtLong, ease, easeOut, clamp, T, COLORS };
  root.DripFilm = api;
})(typeof window !== 'undefined' ? window : globalThis);
