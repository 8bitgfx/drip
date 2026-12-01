// Drip Motion: motion-design films made in code (HTML + GSAP/CSS/canvas/three.js), rendered locally by seeking
// every frame. Tools: motion_refs (search motion references), motion_study (watch a film: sheet + measured
// rhythm and cuts), motion_storyboard (the plan, checked), motion_frames (look at the composition's real
// frames, the fit check of a film), motion_export (MP4/WebM). The director skill is drip-video.
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { fetchImage, imageBlock, textBlock } from "../../core/images.mjs";
import { describeRefs, refText } from "./refinfo.mjs";
import { sheetInBrowser } from "../../core/imaging.mjs";
import { projectDir, projectDripDir } from "../../core/paths.mjs";
import { rendersDir, stamp } from "../../core/render.mjs";
import { blocks, progress, safe, text } from "../../core/result.mjs";
import { loadState, reconcileWorkspace, updateState } from "../../core/state.mjs";
import { artifactRev } from "../../core/evidence.mjs";
import { fidelity, findFfmpeg, fmtT, judgeFrames, measureFrames, renderComposition, sampleVideo, sparkline } from "./capture.mjs";
import { compositionUrl, filmSheets, isVideo } from "./sheets.mjs";
import { ROLES, checkStoryboard, storyboardMd } from "./story.mjs";
import { analyzeTrace, dopesheet, judgeSpeed, onionSkin, stretches, traceComposition } from "./trace.mjs";
import { LAUNCHY, mastersWork, parseLikes, recommendFilms, search24fps, searchDribbbleMotion, searchKisto, searchLaunches, searchRelaxed } from "./refsources.mjs";
import { bookVerbs, loadMuses, readBook } from "../workflow/book.mjs";
import { listing, shot as dribbbleShot, thumbUrl } from "../refs/dribbble.mjs";
import { filmDir, registerAudio } from "./audio.mjs";
import { installPiece, searchPieces } from "./pieces.mjs";
import { freezeUi } from "./uifreeze.mjs";
import { openPage, withTab } from "../../core/browser.mjs";
import { registerVoice } from "./voice.mjs";
import { mixGraph, soundTracks } from "./sound.mjs";
import { distrustedFor, ensureRenderers, mux, noteDistrust, renderWith } from "./renderers.mjs";

const motionOf = (task) => task?.motion || { studied: [], renders: [] };
/** The whole film's speed curve was traced on this version and is smooth. */
export const speedOk = (mo, rev) => !!mo?.trace?.whole && mo.trace.rev === rev && !mo.trace.speed;

/** Drip's own capture as a renderer test: used by ensureRenderers to time it against the others. */
export function dripTestRender(config) {
  return async (entry, out) => {
    const ffmpeg = await findFfmpeg();
    if (!ffmpeg) throw new Error("no ffmpeg");
    const url = await compositionUrl(entry);
    await renderComposition(url, { out, fps: 30, width: 1280, height: 720, ffmpeg, config });
  };
}

/** Start the one-time renderer setup in the background (the first film task); never blocks. */
export function startRendererSetup(config) {
  if (process.env.NODE_TEST_CONTEXT || process.env.DRIP_NO_RENDERER_SETUP) return; // tests and CI never install
  ensureRenderers({ renderDrip: dripTestRender(config) }).catch(() => {});
}

/** Trace a composition and draw its dopesheet and onion skins (shared with critic_prepare). */
export async function traceTarget(target, { from, to, fps, storyboard, config, maxOnions = 6 } = {}) {
  const fmt = storyboard?.format || {};
  const W = fmt.width || 1920;
  const H = fmt.height || 1080;
  const url = await compositionUrl(target);
  const D0 = fmt.duration;
  const a0 = from ?? 0;
  const span = (to ?? D0 ?? 10) - a0;
  const rate = fps || Math.min(fmt.fps || 30, span > 30 ? 15 : 30);
  // The onion skins' ghost frames: 8 per stretch.
  const parts = (from != null || to != null) && D0 ? [[a0, to ?? D0]] : storyboard ? stretches(D0 || 10, storyboard.beats || [], maxOnions) : null;
  const ghostTimes = (parts || []).flatMap(([a, b]) => Array.from({ length: 8 }, (_, i) => a + ((b - a) * i) / 7));
  let tr = await traceComposition(url, { from: a0, to, fps: rate, width: W, height: H, ghostTimes, config });
  if (!tr.probe) throw new Error("No clock in the page (see motion_frames for the seek contract).");
  const D = tr.probe.duration;
  const stretchesNow = parts || stretches(D, [], maxOnions);
  if (!parts) {
    // No storyboard: the duration is known only now; shoot the ghosts in a second pass.
    const gt = stretchesNow.flatMap(([a, b]) => Array.from({ length: 8 }, (_, i) => a + ((b - a) * i) / 7));
    tr = await traceComposition(url, { from: a0, to, fps: rate, width: W, height: H, ghostTimes: gt, config });
  }
  const beats = (storyboard?.beats || []).slice(1).map((b) => b.at);
  // Pixel change between the tiny frames, so canvas visuals count as something happening.
  let pixels = [];
  if (tr.thumbs?.length > 1) {
    const m = await measureFrames(tr.thumbs.map((x) => x.buf), { config });
    pixels = tr.thumbs.map((x, i) => ({ t: x.t, diff: m[i]?.diff ?? 0 }));
  }
  const a = analyzeTrace({ labels: tr.labels, times: tr.times, samples: tr.samples, width: W, beats, pixels, cam: tr.cam ?? -1, inCam: tr.inCam || null });
  // The speed curve of the whole picture (DOM, canvas or WebGL alike): stop-starts, jumps, judder.
  const speed = judgeSpeed(pixels);
  const sheet = await dopesheet({ labels: tr.labels, times: tr.times, speeds: a.speeds, segments: a.segments, samples: tr.samples, beats, config });
  const onions = [];
  for (const [s, e] of stretchesNow) onions.push({ from: s, to: e, buf: await onionSkin({ ghosts: tr.ghosts, labels: tr.labels, times: tr.times, samples: tr.samples, from: s, to: e, width: W, height: H, config }) });
  return { labels: tr.labels, a, sheet, onions, duration: D, pixels, speed, whole: from == null && to == null };
}

// Reference sources live in refsources.mjs (masters first, then open search with a quality floor).
export { relaxQuery } from "./refsources.mjs";

/**
 * The stretches of a film where the most changes: [from, to] in whole seconds, best first, not overlapping, each clearly
 * busier than the film's average stretch. perSec is the change per second from the full study.
 */
export function busiestWindows(perSec, { len = 12, n = 2 } = {}) {
  if (perSec.length <= len) return [];
  const sums = [];
  for (let s = 0; s + len <= perSec.length; s++) sums.push(perSec.slice(s, s + len).reduce((a, b) => a + b, 0));
  const avg = sums.reduce((a, b) => a + b, 0) / sums.length;
  const out = [];
  const order = sums.map((v, s) => [v, s]).sort((a, b) => b[0] - a[0]);
  for (const [v, s] of order) {
    if (out.length >= n || v < avg * 1.4 || v <= 0) break;
    if (out.some(([a, b]) => s < b && s + len > a)) continue;
    out.push([s, s + len]);
  }
  return out;
}

/** The times a close-up samples: about 36 frames over the window (never sparser than 3 a second when it fits). */
export function closeUpTimes(from, to, every) {
  const a = Math.max(0, from ?? 0);
  const b = Math.min(to ?? a + 10, a + 30);
  const step = every || Math.max(1 / 12, (b - a) / 35);
  const ts = [];
  for (let t = a; t <= b + 1e-6 && ts.length < 36; t += step) ts.push(+t.toFixed(3));
  return ts;
}

/** motion_study's close-up: a dense run of frames over one stretch, to see how a transition is built. */
async function closeUp({ source, abs, role, every, from, to, config }) {
  if (from != null && to != null && to <= from) return text("to must be after from (seconds).", true);
  const times = closeUpTimes(from, to, every);
  const r = await sampleVideo(abs, { times, config });
  if (!r.frames.length) return text(`Nothing to show between ${fmtT(times[0])} and ${fmtT(times.at(-1))}${r.duration ? `: the film is ${r.duration.toFixed(1)}s long` : ""}.`, true);
  const ts = r.frames.map((f) => f.t);
  const m = await measureFrames(r.frames.map((f) => f.buf), { config });
  const diffs = m.map((x, i) => (i ? x?.diff ?? 0 : 0));
  const top = diffs
    .map((d, i) => [d, i])
    .filter(([d, i]) => i && d > 0)
    .sort((x, y) => y[0] - x[0])
    .slice(0, 3)
    .sort((x, y) => x[1] - y[1]);
  const shown = r.frames.slice(0, 36);
  const sheet = await sheetInBrowser(
    shown.map((f) => f.buf),
    { cols: 6, tileW: 300, tileH: Math.round(300 / (16 / 9)), labels: shown.map((f) => fmtT(f.t)), fit: "contain", config },
  );
  const dir = rendersDir(`study-${stamp()}`);
  const file = path.join(dir, "closeup.jpg");
  fs.writeFileSync(file, sheet);
  updateState((st) => {
    if (!st.task) return;
    const mo = (st.task.motion ||= { studied: [], renders: [] });
    const prev = (mo.studied || []).find((s) => s.source === source);
    const closeups = [...(prev?.closeups || []), [ts[0], ts.at(-1)]].slice(-6);
    const entry = { ...(prev || { source, duration: r.duration ? +r.duration.toFixed(2) : null, at: new Date().toISOString() }), role: role || prev?.role || null, closeups };
    mo.studied = [...(mo.studied || []).filter((s) => s.source !== source), entry].slice(-20);
  });
  const gap = ts.length > 1 ? (ts.at(-1) - ts[0]) / (ts.length - 1) : 0;
  return blocks([
    textBlock(
      `CLOSE-UP ${fmtT(ts[0])}-${fmtT(ts.at(-1))}: ${ts.length} frames, one every ${gap.toFixed(2)}s (read left to right, top to bottom).\n` +
        `Change frame to frame: ${sparkline(diffs.slice(1))}\n` +
        (top.length ? `Biggest changes land at: ${top.map(([, i]) => fmtT(ts[i])).join(", ")}.\n` : "") +
        `Sheet: ${file}\n\n` +
        "READ THE TRANSITION (inferred from the frames, say so): follow ONE element across the frames: what it was, what it becomes, when. What stays put and anchors the eye while the rest changes? Spacing between frames is the easing: big jumps then small ones = ease-out; small, big, small = ease-in-out; a step past the final position = overshoot. What leads and what follows, and by how many frames? Write it as a take you can build: \"the input box widens over ~0.5s with an ease-out, its border becomes the window frame, content fades in 0.2s after it lands\".",
    ),
    imageBlock(sheet),
  ]);
}

export function register(server, ctx) {
  registerAudio(server, ctx);
  registerVoice(server, ctx);
  server.registerTool(
    "motion_refs",
    {
      title: "Find motion design references (launch films and masters first)",
      description:
        "References for a film, best first. LAUNCH FILMS (for a launch, product, AI, SaaS or app brief): official launch and brand films of AI, SaaS, developer-tool and tech brands, posted by the brands on YouTube, X or Vimeo and checked to play; picked by topic, a brand named in a query first. MASTERS: the studios and designers whose work is the bar (TimeFrame and others in Drip's vetted list), picked by the kind of film your queries describe (product launch, UI motion, brand film, explainer, kinetic type, 3D product, abstract, logo); their Dribbble video shots and Kisto pieces. " +
        "Then open search with a quality floor: Dribbble's animation category (video shots, no paid boosts, 40+ likes, best liked first) and Kisto (curated studio motion; AI-generated clips dropped). 24fps.dev (indie films made in code) only with source \"24fps\": for how something is built, never for taste. " +
        "Returns ONE numbered sheet (a frame of each film) and a numbered list: each film's title, what its maker says about it (from the post), facts (length, aspect, date, views, likes, palette, tags) and its playable video. Then motion_study the 1-3 that fit. Search the IDEA and the MOVES, not the product: \"product launch ui motion\", \"shape morph transition\", \"kinetic typography\". Name a designer to see their work: designers: [\"TimeFrame_motion\"]. " +
        "A brand this list doesn't have (a competitor, a brand the user names): find its official launch video with WebSearch (\"<brand> launch video\", its YouTube channel or X account) and motion_study the post URL: YouTube, X and Vimeo posts play. " +
        'recommend: true returns 6 films chosen from the Book\'s motion verbs and the kind of film, each with why and the move to study (the user picks 1-3). ' +
        'Example: motion_refs({ queries: ["saas product launch", "ui motion continuous"] }) · motion_refs({ recommend: true })',
      inputSchema: {
        queries: z.array(z.string()).min(1).max(4).optional().describe("1-4 searches, run at once (not needed with recommend)"),
        recommend: z.boolean().optional().describe("Recommend 6 films to choose from, from the Book's motion verbs and the kind of film (the muses' motion studios and the launch films), each with why and the move to study. The user picks 1-3; motion_study runs on them. No search, no images."),
        book: z.string().optional().describe("With recommend: the Book's path or its motion verbs as words (default: the task's BOOK.md)"),
        source: z.enum(["best", "launches", "masters", "dribbble", "kisto", "24fps"]).optional().describe("Default best: launch films (launch/product/AI/SaaS briefs), masters, then Dribbble and Kisto with the quality floor"),
        designers: z.array(z.string()).max(4).optional().describe("Dribbble usernames to pull video shots from (e.g. one the user named)"),
        per: z.number().int().min(2).max(12).optional().describe("Results per source and query (default 6)"),
        minLikes: z.number().int().min(0).optional().describe("Dribbble like floor (default 40)"),
      },
    },
    safe(async ({ queries, recommend, book, source = "best", designers = [], per = 6, minLikes = 40 }) => {
      const config = ctx.config();
      if (recommend) {
        const task = loadState().task;
        const bk = readBook(task, projectDir());
        let verbs = bookVerbs(bk?.text);
        if (!verbs.length && book) verbs = /[\\/]|\.md$/i.test(book) ? bookVerbs(fs.existsSync(path.resolve(projectDir(), book)) ? fs.readFileSync(path.resolve(projectDir(), book), "utf8") : "") : book.split(/[,;\s]+/).filter(Boolean);
        if (!verbs.length) verbs = task?.book?.verbs || [];
        const brief = [task?.title, task?.brief?.what, ...(queries || [])].filter(Boolean).join(" ");
        const recs = recommendFilms({ verbs, brief, muses: loadMuses() || [] });
        if (!recs.length) return text("Nothing to recommend yet (no launch films or motion studios on file). Ask the user for 1-3 films they love, or search with queries.", true);
        updateState((st) => {
          if (st.task) (st.task.motion ||= { studied: [], renders: [] }).recommended = recs.map((r) => r.url).filter(Boolean);
        });
        return text(
          `RECOMMENDED FILMS (${recs.length}; matched to ${verbs.length ? `the Book's motion verbs: ${verbs.join(", ")}` : "the kind of film (no Book verbs yet)"}). Show them to the user with AskUserQuestion (multiSelect, pick 1-3) and motion_study the ones they choose; a film they pick counts as theirs.\n` +
            recs.map((r, i) => `${i + 1}. ${r.title}${r.url ? ` · ${r.url}` : ""}\n   why: ${r.why}\n   study: ${r.move}${r.note ? `\n   (${r.note})` : ""}`).join("\n"),
        );
      }
      if (!queries?.length) return text("Pass queries (1-4 searches), or recommend: true for six films matched to the Book.", true);
      const errs = [];
      const tryIt = (label, p) => p.catch((e) => (errs.push(`${label}: ${e.message}`), []));
      const groups = [];
      if (designers.length)
        for (const u of designers)
          groups.push(
            await tryIt(
              `dribbble ${u}`,
              listing("designer", { username: u }, config).then((r) => r.cards.filter((c) => c.video).map((c) => ({ from: "dribbble", master: c.designer || u, title: c.title, creator: c.designer || u, url: c.url, poster: c.image ? thumbUrl(c.image, 400, 300) : null, video: c.video, likes: parseLikes(c.likes), tags: ["animation"] })).sort((x, y) => y.likes - x.likes).slice(0, per * 2)),
            ),
          );
      const launchBrief = queries.some((q) => LAUNCHY.test(q));
      if (source === "launches" || (source === "best" && launchBrief)) groups.push(searchLaunches(queries, { per: source === "launches" ? per * 2 : Math.max(6, per) }));
      if (["best", "masters"].includes(source)) groups.push(await tryIt("masters", mastersWork(queries, { config, per: Math.max(2, Math.ceil(per / 2)) })));
      if (["best", "dribbble"].includes(source)) for (const q of queries.slice(0, 2)) groups.push(await tryIt(`dribbble "${q}"`, searchDribbbleMotion(q, { per, minLikes, config })));
      if (["best", "kisto"].includes(source)) groups.push(...(await Promise.all(queries.map((q) => tryIt(`kisto "${q}"`, searchRelaxed(searchKisto, q, per))))));
      if (source === "24fps") groups.push(...(await Promise.all(queries.map((q) => tryIt(`24fps "${q}"`, searchRelaxed(search24fps, q, per))))));
      const seen = new Set();
      let items = groups.flat().filter((it) => it.url && it.video && !seen.has(it.url) && seen.add(it.url));
      // In the default mode masters lead; open search adds a few, to be judged before use.
      if (source === "best") {
        const top = items.filter((it) => it.master || it.launch);
        // At most two pieces per maker: one agency's portfolio is not a range of references.
        const perMaker = new Map();
        const open = items.filter((it) => !it.master && !it.launch).filter((it) => {
          const k = String(it.creator || it.url).toLowerCase();
          perMaker.set(k, (perMaker.get(k) || 0) + 1);
          return perMaker.get(k) <= 2;
        }).slice(0, top.length >= 6 ? 6 : 12);
        items = [...top, ...open.map((it) => ({ ...it, open: true }))];
      }
      if (!items.length) return text(`Nothing found.${errs.length ? ` ${errs.join("; ")}` : ""} Try broader words (the kind of film or a technique), or source "masters".`, true);
      const first = items.slice(0, 26);
      const got = await Promise.all(first.map((it) => (it.poster ? fetchImage(it.poster).catch(() => null) : null)));
      // A blank tile can't be judged: drop search results whose poster didn't load (vetted launch films stay).
      const keep = first.map((it, i) => ({ it, img: got[i] })).filter((x) => x.img?.buf?.length || x.it.launch).slice(0, 18);
      const list = keep.map((x) => x.it);
      // A poster alone says little: each reference comes with what its maker wrote and its facts, next to its frame.
      await describeRefs(list, { config });
      updateState((st) => {
        if (st.task) (st.task.motion ||= { studied: [], renders: [] }).searched = [...(st.task.motion.searched || []), ...queries].slice(-20);
      });
      const masters = [...new Set(list.filter((it) => it.master && it.style).map((it) => `${it.master}: ${it.style}`))];
      // One numbered sheet (a frame of each) and one list (what each is, in words): sheet numbers = list numbers.
      const sheet = await sheetInBrowser(
        keep.map((x) => x.img?.buf || null),
        { cols: 6, tileW: 300, tileH: 169, config },
      );
      const out = [
        textBlock(
          `${list.length} films, best first (sheet numbers = list numbers). Each: what it is, what its maker says, the facts.${errs.length ? ` Skipped: ${errs.join("; ")}.` : ""}` +
            (masters.length ? `\nMASTERS here and why they are the bar:\n${masters.map((m) => `- ${m}`).join("\n")}` : "") +
            `\n${list.map((it, i) => refText(it, i + 1)).join("\n")}\n\n` +
            "NEXT: motion_study the 1-3 that best fit (pass its video URL or the Dribbble shot URL, and a role: moves / look / story / sound). A frame and a description choose WHICH to watch; only motion_study shows how it moves. For a launch, study at least one LAUNCH FILM (how a real company announced a real product) and one master's piece (craft). Prefer those; an open-search result earns its place only if it is as good. Study the moves, never copy a film's frames, characters or copy; credit what you learned from in the hand-off.",
        ),
        imageBlock(sheet),
      ];
      return blocks(out);
    }),
  );

  server.registerTool(
    "motion_study",
    {
      title: "Watch a film and measure it",
      description:
        "Watch a reference film (a video URL from motion_refs; a YouTube, X, Vimeo, Instagram, TikTok or LinkedIn post (public, no account needed: fetched as a 720p MP4); a local .mp4/.webm; a web page with a <video>) or your own render: it seeks through the video and returns a timestamped contact sheet plus what it measured: duration, hard cuts and the average shot length, still stretches, and a rhythm line of how much changes per moment. " +
        "CLOSE-UP: from and to (seconds) watch one stretch densely (~36 frames, up to 30 s): the full study names the busiest stretches; a transition only shows its build there. Measured is measured; easing curves, layers and intent are your reading of the frames: say which is which. Studying a MOVES reference (how things enter, transform, connect) is required before motion_storyboard. " +
        'Example: motion_study({ source: "https://x.com/<brand>/status/<id>", role: "moves" }) for a brand launch film found with WebSearch · motion_study({ source: "film/out/launch.mp4" }) to check your render',
      inputSchema: {
        source: z.string().describe("Video URL; YouTube/X/Vimeo/Instagram/TikTok/LinkedIn post URL; local video file; or page URL with a video"),
        role: z.enum(ROLES).optional().describe("What you study it for: moves (choreography, transitions, timing), look (type, colour, composition), story (structure, hook), sound"),
        given: z.boolean().optional().describe("The user gave you this film (a link or file): it counts as a film they love, which the film task requires"),
        every: z.number().min(0.04).max(10).optional().describe("Seconds between samples (default: ~100 samples over the film; in a close-up, ~36 frames over the window)"),
        from: z.number().min(0).optional().describe("Close-up: start of a stretch to watch densely (seconds), e.g. a transition the full study found. Use with to"),
        to: z.number().min(0).optional().describe("Close-up: end of the stretch (at most 30 s after from)"),
      },
    },
    safe(async ({ source, role, every, from, to, given }) => {
      const config = ctx.config();
      let abs = /^https?:/i.test(source) ? source : path.resolve(projectDir(), source);
      // A Dribbble shot page: play its full video (the listing gives a small teaser).
      const shotId = String(source).match(/dribbble\.com\/shots\/(\d+)/)?.[1];
      if (shotId) {
        const sh = await dribbbleShot(shotId, config).catch(() => null);
        if (sh?.videos?.length) abs = sh.videos[0];
        else return text(`That Dribbble shot has no video I can reach (or Dribbble is rate-limiting). Use the video URL motion_refs listed for it.`, true);
      }
      // A file in the project is your own render; anything else is a reference.
      const own = !/^https?:/i.test(abs) && path.resolve(abs).toLowerCase().startsWith(path.resolve(projectDir()).toLowerCase());
      if (from != null || to != null) return closeUp({ source, abs, role, every, from, to, config });
      const r = await sampleVideo(abs, { every, max: 100, config });
      if (!r.frames.length) return text(`Could not play a video at ${source} (no duration). Pass the post itself (a YouTube, X or Vimeo URL), a direct video URL, or a file the user provides.`, true);
      const m = await measureFrames(r.frames.map((f) => f.buf), { config });
      const ts = r.frames.map((f) => f.t);
      const j = judgeFrames(ts, m);
      // A big change between two samples is a cut only if it happens between two adjacent frames; a fast camera push
      // or whip spreads it over several. Look inside each candidate at ~30 fps and keep only the real cuts.
      const moves = [];
      if (j.cuts.length) {
        const probe = [];
        for (const c of j.cuts.slice(0, 20)) {
          const k = ts.indexOf(c);
          const a = ts[k - 1] ?? c - 0.25;
          for (let q = 0; q <= 7; q++) probe.push(+(a + ((c - a) * q) / 7).toFixed(3));
        }
        const dense = await sampleVideo(abs, { times: probe, config }).catch(() => null);
        if (dense?.frames?.length === probe.length) {
          const dm = await measureFrames(dense.frames.map((f) => f.buf), { config });
          const real = [];
          j.cuts.slice(0, 20).forEach((c, g) => {
            const steps = dm.slice(g * 8 + 1, g * 8 + 8).map((x) => x?.diff ?? 0);
            const total = steps.reduce((x, y) => x + y, 0) || 1;
            if (Math.max(...steps) >= 0.55 * total && Math.max(...steps) > 18) real.push(c);
            else moves.push(c);
          });
          j.cuts = [...real, ...j.cuts.slice(20)];
        }
      }
      // The sheet: every shot's first frame, topped up with even samples, at most 24.
      const pick = new Set([0]);
      for (const c of j.cuts) pick.add(ts.indexOf(c));
      const step = Math.max(1, Math.floor(ts.length / 24));
      for (let i = 0; i < ts.length && pick.size < 24; i += step) pick.add(i);
      const idx = [...pick].filter((i) => i >= 0).sort((a, b) => a - b).slice(0, 24);
      const ar = 16 / 9;
      const sheet = await sheetInBrowser(idx.map((i) => r.frames[i].buf), { cols: 6, tileW: 300, tileH: Math.round(300 / ar), labels: idx.map((i) => `${fmtT(ts[i])}${j.cuts.includes(ts[i]) ? " ✂" : ""}`), fit: "contain", config });
      const dir = rendersDir(`study-${stamp()}`);
      const file = path.join(dir, "sheet.jpg");
      fs.writeFileSync(file, sheet);
      const shots = j.cuts.length + 1;
      const asl = r.duration / shots;
      const studied = { source, role: role || null, duration: +r.duration.toFixed(2), cuts: j.cuts.length, asl: +asl.toFixed(2), at: new Date().toISOString() };
      updateState((st) => {
        if (st.task) {
          const mo = (st.task.motion ||= { studied: [], renders: [] });
          const prev = (mo.studied || []).find((s) => s.source === source);
          // by: who chose it. A film the user gave, or one picked from motion_refs({ recommend: true }), opens the motion gate.
          const norm = (u) => String(u).replace(/^https?:\/\/(www\.)?/, "").replace(/[?#].*$/, "").replace(/\/+$/, "");
          const by = prev?.by || (given ? "user" : (mo.recommended || []).some((u) => norm(u) === norm(source)) ? "recommended" : undefined);
          mo.studied = [...(mo.studied || []).filter((s) => s.source !== source), { ...studied, ...(by ? { by } : {}), ...(prev?.closeups ? { closeups: prev.closeups } : {}) }].slice(-20);
        }
      });
      // Per-second energy for the rhythm line.
      const perSec = [];
      for (let s = 0; s < Math.ceil(r.duration); s++) {
        const vals = j.energy.filter((_, k) => ts[k + 1] >= s && ts[k + 1] < s + 1);
        perSec.push(vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0);
      }
      return blocks([
        textBlock(
          `MEASURED: ${r.duration.toFixed(1)}s, ${shots} shot${shots > 1 ? "s" : ""} (${j.cuts.length} hard cut${j.cuts.length === 1 ? "" : "s"}${j.cuts.length ? ` at ${j.cuts.slice(0, 12).map(fmtT).join(", ")}` : ""}), average shot ${asl.toFixed(1)}s.\n` +
            (moves.length ? `Fast moves, not cuts (the change spreads over several frames: a camera push, whip or morph): ${moves.slice(0, 10).map(fmtT).join(", ")}.\n` : "") +
            `Rhythm (change per second): ${sparkline(perSec)}\n` +
            (() => {
              // Where the film works hardest: the sheet's samples skip what happens between them, so point at a close-up.
              const w = busiestWindows(perSec, { len: Math.min(15, Math.max(4, Math.round(r.duration / 8))) });
              return w.length ? `Busiest stretches (watch these closely, the sheet skips between its frames): ${w.map(([a, b]) => `${fmtT(a)}-${fmtT(b)}`).join(", ")} → motion_study({ source: ${JSON.stringify(source)}, from: ${w[0][0]}, to: ${w[0][1]} })\n` : "";
            })() +
            (j.holds.length ? `Still stretches: ${j.holds.map(([a, b]) => `${fmtT(a)}-${fmtT(b)}`).join(", ")}\n` : "") +
            (j.issues.length
              ? own
                ? `Flags: ${j.issues.join("; ")}\n`
                : // Someone else's film: what it does, not advice to fix it (a sparse, white film may be the point).
                  `Observed: ${j.issues.map((s) => s.replace(/:\s[^:]*$/, "")).join("; ")}\n`
              : "") +
            `Sheet: ${file} (✂ = a hard cut lands on that frame).\n\n` +
            "Now READ it like a motion designer (inferred, say so): the one idea it communicates; what the eye follows; how things enter, transform and leave; what carries across each transition; where it rests; how the timing feels (snappy, floaty, weighty). Then name 1-3 techniques you take, and what would be wrong to take for this brief. Those go in motion_storyboard's references (take).",
        ),
        imageBlock(sheet),
      ]);
    }),
  );

  server.registerTool(
    "motion_storyboard",
    {
      title: "Record the film's storyboard",
      description:
        "The plan of the film, recorded before any composition is written (composition files are held until it exists). Checked: at least one studied reference with what you take from it, no AI-slop copy (errors); gaps, a late hook, no rest, all cuts/fades, too many words per beat, no motif (warnings). " +
        "Write actions as concrete verbs with a cause (\"the cursor drags the card; the grid closes the gap behind it\"), never adjectives (\"dynamic, engaging\"). Re-record it after the user changes the plan; the critic judges against it. " +
        'Example: motion_storyboard({ concept: "47 scattered tabs fold themselves into one calm window", hook: "a wall of tabs shudders and snaps into a single line", motif: "the tab shape", format: { width: 1920, height: 1080, fps: 30, duration: 20 }, look: "warm off-white ground, ink black, one coral accent; Inter Display tight", moves: "tabs are paper: light, slight overshoot, settle fast; camera pulls back to reveal scale", beats: [{ at: 0, len: 2.5, action: "tabs pile in from every edge and shudder", text: "You have 47 tabs open.", energy: 4 }, ...], references: [{ source: "<video url>", role: "moves", take: "the trailing edge of each shape springs later than the leading edge" }] })',
      inputSchema: {
        concept: z.string().describe("The one visual idea (a metaphor, not a feature list)"),
        hook: z.string().describe("What happens in the first ~2 seconds that makes someone keep watching"),
        motif: z.string().optional().describe("The object or shape that persists and changes meaning through the film"),
        format: z.object({ width: z.number().int(), height: z.number().int(), fps: z.number().int().min(12).max(120), duration: z.number().positive() }),
        look: z.string().describe("Palette, type, materials, ground"),
        moves: z.string().describe("The motion language: physics and weight, easing character per material, how compositions connect, camera"),
        layers: z.string().optional().describe("What keeps every frame alive behind the action: a light field, grain, a slow camera drift, background blur (never a dead flat ground)"),
        sound: z.string().optional().describe("Music feel and tempo, where the accents land; 'silent' is a choice"),
        beats: z.array(
          z.object({
            at: z.number().min(0),
            len: z.number().positive(),
            action: z.string().describe("Concrete verbs: what moves, what it causes"),
            visual: z.string().optional().describe("What is cool to look at in this beat: the eye candy (a glow behind the product, UI on a tilted 3D plane with a light sweep, particles forming the word, a number rolling, a dot globe)"),
            moments: z.array(z.string()).optional().describe("The smaller things that start inside the beat, in order (a chip pops, the camera eases in, a second card slides behind): something new every ~0.8-1.5 s"),
            text: z.string().optional().describe("On-screen copy, if any"),
            transition: z.string().optional().describe("How this beat arrives from the last one (morph, match cut, push, mask wipe...)"),
            energy: z.number().int().min(1).max(5).optional(),
            sound: z.string().optional(),
          }),
        ).min(1),
        references: z.array(z.object({ source: z.string(), role: z.enum(ROLES), take: z.string(), given: z.boolean().optional().describe("The user supplied it") })),
        file: z.string().optional().describe("Where the composition will live (e.g. film/launch/index.html)"),
      },
    },
    safe(async (sb) => {
      const { task } = loadState();
      // UI on screen follows Drip's UI bar: read it before planning UI beats (the guide is how the rules arrive).
      const uiBeats = (sb.beats || []).filter((b) => /\b(ui|screen|dashboard|app|cursor|click|button|card|modal|menu|sidebar|chip|toggle|form|interface|window|panel)\b/i.test(`${b.action} ${b.visual || ""} ${(b.moments || []).join(" ")}`));
      if (uiBeats.length && task && !(task.guidesRead || []).includes("video/ui"))
        return text(`Beats ${uiBeats.map((b) => (sb.beats || []).indexOf(b) + 1).join(", ")} show UI. Read drip_guide video/ui first (Drip's UI bar inside a film: real content, one system, states, video sizes, UI timings vs film timings), then record the storyboard.`, true);
      const r = checkStoryboard(sb, { studied: motionOf(task).studied || [] });
      if (r.errors.length) {
        const studiedList = motionOf(task).studied || [];
        const where = !task
          ? `\n(No Drip task is open in ${projectDir()}: studies are kept with the task. Is this the folder drip_start used? drip_status shows it.)`
          : studiedList.length && r.errors.some((e) => e.startsWith("no studied reference"))
            ? `\nStudied in this task: ${studiedList.map((s) => s.source).join(", ")}. Name one of these in references.`
            : "";
        return text(`Storyboard not recorded:\n${r.errors.map((e) => `- ${e}`).join("\n")}${where}`, true);
      }
      const dir = path.join(projectDripDir(), "motion", task?.id || "draft");
      fs.mkdirSync(dir, { recursive: true });
      const file = path.join(dir, "storyboard.md");
      fs.writeFileSync(file, storyboardMd(sb));
      updateState((st) => {
        if (st.task) {
          const mo = (st.task.motion ||= { studied: [], renders: [] });
          mo.storyboard = { ...sb, at: new Date().toISOString(), version: (mo.storyboard?.version || 0) + 1 };
        }
      });
      const bounds = r.beats.slice(1).map((b) => b.at);
      // Proven pieces before hand-building: SnapCN pieces that may fit each beat (from what the beat does and shows).
      const fits = [];
      try {
        for (const [i, b] of r.beats.entries()) {
          const found = await searchPieces(`${b.visual || ""} ${b.action}`, 2);
          if (found.length) fits.push(`- beat ${i + 1}: ${found.map((p) => `${p.name} (${(p.description || p.title || "").split(/[.:]/)[0].slice(0, 70)})`).join("; ")}`);
        }
      } catch {
        /* the registry is a help, never a blocker */
      }
      return text(
        `Storyboard recorded (${r.beats.length} beats, ${r.duration}s): ${path.relative(projectDir(), file)}.\n` +
          (r.warnings.length ? `Consider:\n${r.warnings.map((w) => `- ${w}`).join("\n")}\n` : "") +
          (fits.length
            ? `\nSnapCN pieces that may fit (ready-made, MIT; motion_piece add installs one, restyled through its props). Use one when it is as good as what you'd build; the visuals library (drip_guide video/visuals) covers light, depth and particles:\n${fits.join("\n")}\n`
            : "") +
          `\nNEXT: style frames first: build the 2-3 hardest frames (the hook, the biggest transformation, the end card) as still states of the composition and motion_frames({ target, times: [...] }) them. Then the whole timeline, then motion_frames (the full sweep) and motion_frames({ target, around: [${bounds.slice(0, 8).join(", ")}] }) for the transitions.`,
      );
    }),
  );

  server.registerTool(
    "motion_frames",
    {
      title: "Look at a composition's real frames",
      description:
        "The fit check of a film. Opens the composition (a local .html or URL with a seekable clock: window.__drip.seek(t), window.seek(t), a paused GSAP timeline as window.__tl, HyperFrames' __timelines, or CSS animations), seeks to each time and returns a timestamped sheet, plus automatic checks: page errors and missing files, blank frames, text clipped at the frame edge, flicker (dense ranges), hard changes and still stretches. " +
        "With no times it sweeps the whole film (16 frames): a clean sweep on the current files is what lets the turn end and the task close. around: [t...] shoots each transition at -0.25/-0.1/0/+0.1/+0.25s (inspect the whole morph, not its ends); from/to/step shoots a fast stretch frame by frame. Also works on a rendered .mp4. " +
        'Examples: motion_frames({ target: "film/launch/index.html" }) · motion_frames({ target: "film/launch/index.html", around: [2.5, 7] }) · motion_frames({ target: "film/launch/index.html", from: 6.8, to: 7.4, step: 0.0333 })',
      inputSchema: {
        target: z.string(),
        times: z.array(z.number()).optional(),
        around: z.array(z.number()).optional(),
        from: z.number().optional(),
        to: z.number().optional(),
        step: z.number().positive().optional(),
        count: z.number().int().min(4).max(48).optional().describe("Frames in a sweep (default 16)"),
      },
    },
    safe(async ({ target, times, around, from, to, step, count }) => {
      const config = ctx.config();
      reconcileWorkspace(); // edits no hook saw (drip_kit, a shell) belong to the version being checked
      const { task } = loadState();
      const fmt = motionOf(task).storyboard?.format;
      const sweep = !times?.length && !around?.length && from == null && to == null;
      const r = await filmSheets(target, { times: { times, around, from, to, step, count: count || 16 }, width: fmt?.width, height: fmt?.height, dense: !!step && step <= 0.05, config });
      const dir = rendersDir(`frames-${stamp()}`);
      const files = r.sheets.map((b, i) => {
        const f = path.join(dir, `sheet-${i + 1}.jpg`);
        fs.writeFileSync(f, b);
        return f;
      });
      const issues = [...r.errors.map((e) => `page: ${e}`), ...r.judge.issues, ...(r.clipped.length ? [`text cut by the frame edge at ${r.clipped.slice(0, 4).join("; ")}`] : [])];
      const D = r.probe?.duration;
      const notes = [...r.judge.notes];
      if (fmt?.duration && D && Math.abs(fmt.duration - D) > 0.25 && !isVideo(target)) issues.push(`the composition says ${D.toFixed(2)}s, the storyboard ${fmt.duration}s`);
      const clean = !issues.length;
      updateState((st) => {
        if (!st.task) return;
        const now = new Date().toISOString();
        const rev = artifactRev(st.task);
        st.task.fitcheck.shots = (st.task.fitcheck.shots || 0) + 1;
        st.task.fitcheck.lastShotAt = now;
        st.task.fitcheck.shotRev = rev;
        const mo = (st.task.motion ||= { studied: [], renders: [] });
        // A clean sweep is half the check: the speed curve (motion_trace over the whole film) is the other half. A
        // jittery draft once passed on clean stills alone.
        if (sweep && clean && !isVideo(target) && speedOk(mo, rev)) {
          st.task.fitcheck.doneAt = now;
          st.task.fitcheck.doneRev = rev;
        }
        mo.frames = { at: now, rev, sweep, clean, target };
      });
      const after = loadState().task?.motion;
      const needTrace = sweep && clean && !isVideo(target) && after && !speedOk(after, after.frames?.rev);
      const head = issues.length
        ? `PROBLEMS (fix, then sweep again):\n${issues.map((x) => `- ${x}`).join("\n")}`
        : sweep
          ? needTrace
            ? `No problems in the stills. NOW (required): motion_trace({ target: "${target}" }) over the whole film: stills can't show jitter, and the film isn't checked until its speed curve is smooth.`
            : "No measured problems, and this version's speed curve is smooth: the check is recorded."
          : "No measured problems in these frames (a range or transition check; the full sweep is what records the check).";
      return blocks([
        textBlock(
          `${head}\nClock: ${r.probe?.via}${D ? `, ${D.toFixed(2)}s` : ""}. ${notes.join(". ")}${notes.length ? "." : ""}\nRhythm: ${sparkline(r.judge.energy)}\nSheets: ${files.join(", ")}\n\n` +
            "LOOK at every tile as a frame someone pauses on: is there one clear focal point, is the type set well at this size, does each transition carry something across, is anything half-drawn or colliding mid-move? Then fix and look again.",
        ),
        ...r.sheets.map((b) => imageBlock(b)),
      ]);
    }),
  );

  server.registerTool(
    "motion_ui_freeze",
    {
      title: "Freeze a real UI to animate it",
      description:
        "A product film shows the real UI moving, not a screenshot on a tilted plane. This opens the live page (a URL or a local dev server), scrolls it so lazy images and reveals load, then freezes it: animations baked where they are and stopped, scripts and handlers removed, canvases and videos kept as stills, every stylesheet inlined, fonts and images saved locally. " +
        "It writes <film>/ui/<name>/index.html with its assets and elements.json, and names the elements a film animates (headings, copy, buttons, cards, images, inputs, nav) with data-ui. In the composition: " +
        'const ui = DripVisuals.uiFrame(stage, { src: "ui/<name>/index.html", width, height, x, y, scale }); ui.ready.then(() => { tl.from(ui.$("h1-ship-faster"), { y: 40, opacity: 0, duration: 0.8 }, 1.2); ... }). ' +
        "Animate its parts (a card lifting, a value counting, a button pressed, the cursor, the camera through the page); never treat the whole page as one flat picture. " +
        'Example: motion_ui_freeze({ url: "http://localhost:3000/dashboard", name: "dashboard", width: 1440, height: 900 })',
      inputSchema: {
        url: z.string().describe("The page: an http(s) URL (a dev server works) or a local .html file"),
        name: z.string().describe("A short name for this screen: 'dashboard', 'editor', 'pricing'"),
        width: z.number().int().min(320).max(3840).optional().describe("Viewport width the page is frozen at (default 1440: its desktop layout)"),
        height: z.number().int().min(320).max(4000).optional().describe("Viewport height (default 900)"),
      },
    },
    safe(async ({ url, name, width = 1440, height = 900 }, extra) => {
      const config = ctx.config();
      const prog = progress(extra);
      const { task } = loadState();
      const src = /^https?:/i.test(url) ? url : await compositionUrl(url);
      const slug = String(name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "screen";
      const film = filmDir(task);
      const dir = path.join(film, "ui", slug);
      prog.tick(`freezing ${url}`);
      const r = await freezeUi(src, { dir, width, height, config });
      prog.tick("checking the frozen copy");
      // The frozen copy as it renders, so a broken stylesheet or a missing font shows now, not in the film.
      const shot = await withTab(config, async (tab) => {
        await openPage(tab, await compositionUrl(r.file), { width, height, settleMs: 600 });
        const { data } = await tab.s("Page.captureScreenshot", { format: "jpeg", quality: 80, clip: { x: 0, y: 0, width, height, scale: Math.min(1, 1200 / width) } });
        return Buffer.from(data, "base64");
      });
      const rel = (f) => path.relative(film, f).replace(/\\/g, "/");
      const list = r.elements.filter((e) => e.y < height * 3).slice(0, 60);
      return blocks([
        textBlock(
          `Frozen ${url} → ${path.relative(projectDir(), r.file)} (${width}x${height} viewport, page ${r.height}px tall, ${r.assets} assets saved${r.missing.length ? `; NOT saved: ${r.missing.slice(0, 5).join(", ")}` : ""}).\n` +
            `Mount it: DripVisuals.uiFrame(stage, { src: "${rel(r.file)}", width: ${width}, height: ${height} }) (src relative to the composition in ${path.relative(projectDir(), film) || "."}).\n` +
            `${r.elements.length} named elements (all in ${rel(path.join(dir, "elements.json"))}); the first screens:\n` +
            list.map((e) => `- ${e.name} (${e.tag}, ${e.x},${e.y} ${e.w}x${e.h})${e.text && !e.name.includes(e.text.toLowerCase().slice(0, 6)) ? ` "${e.text}"` : ""}`).join("\n") +
            "\n\nLOOK at the picture: it is the frozen copy. If it differs from the live page (a missing font, an empty panel), say so and fix the source or freeze again before building on it.",
        ),
        imageBlock(shot),
      ]);
    }),
  );

  server.registerTool(
    "motion_trace",
    {
      title: "Measure how things move",
      description:
        "Stills can't show motion; this measures it. Samples the composition every frame and reads each element's position, size and opacity from the page (elements with an id or data-track). Returns: a DOPESHEET (a lane per element: when it moves, its speed curve, its opacity, against the storyboard's beats: stagger, overlap, rest and simultaneity at a glance), ONION SKINS per beat (frames ghosted over each other plus each element's measured path, one dot per frame: even dots = linear, bunching = easing, a dot past the end = overshoot, straight where an arc was meant = mechanical), and measured flags: stops dead, linear moves, hitches, 4+ things starting on one frame, one duration for every move, mostly fades, overshoot %, how much of the film is still, beats where nothing starts. " +
        "Use it on every beat you build or change, before the critic. Give important elements data-track=\"name\" for readable lanes, and mark the camera group data-camera: its moves are reported as camera moves and taken out of everything inside it (a camera push is not 24 things starting at once). " +
        'Examples: motion_trace({ target: "film/index.html" }) · motion_trace({ target: "film/index.html", from: 2, to: 4.6 })',
      inputSchema: {
        target: z.string().describe("The composition (.html or URL). Not a rendered video: it reads the page"),
        from: z.number().optional(),
        to: z.number().optional(),
        fps: z.number().int().min(10).max(60).optional().describe("Samples per second (default the film's fps, max 30 over long spans)"),
      },
    },
    safe(async ({ target, from, to, fps }) => {
      if (isVideo(target)) return text("motion_trace reads the composition's page (element positions), not a video. Pass the .html; for a video use motion_study.", true);
      const config = ctx.config();
      const { task } = loadState();
      const r = await traceTarget(target, { from, to, fps, storyboard: motionOf(task).storyboard, config });
      const dir = rendersDir(`trace-${stamp()}`);
      const files = [];
      const save = (name, buf) => {
        const f = path.join(dir, name);
        fs.writeFileSync(f, buf);
        files.push(f);
        return buf;
      };
      save("dopesheet.png", r.sheet);
      r.onions.forEach((o, i) => save(`onion-${i + 1}.png`, o.buf));
      updateState((st) => {
        if (st.task) {
          const mo = (st.task.motion ||= { studied: [], renders: [] });
          const rev = artifactRev(st.task);
          mo.trace = { at: new Date().toISOString(), rev, flags: r.a.flags.length, whole: r.whole, speed: r.speed.length };
          // The other half of the check: a clean sweep of this same version earlier counts now.
          if (r.whole && !r.speed.length && mo.frames?.sweep && mo.frames.clean && mo.frames.rev === rev) {
            st.task.fitcheck.doneAt = mo.trace.at;
            st.task.fitcheck.doneRev = rev;
          }
        }
        if (st.task) st.task.motion.traceMoves = r.a.segments.filter((x) => x.travel > 20).map((x) => [x.from, x.to]).slice(0, 300);
        // Pixel change counts as movement too: an SVG path changing shape, a canvas, a light sweep.
        if (st.task) st.task.motion.traceActive = (r.pixels || []).filter((p) => p.diff > 3).map((p) => [+(p.t - 0.2).toFixed(2), +(p.t + 0.2).toFixed(2)]).slice(0, 600);
      });
      return blocks([
        textBlock(
          (r.speed.length
            ? `SPEED CURVE PROBLEMS (they read as jitter; fix, then trace again):\n${r.speed.map((x) => `- ${x.text}`).join("\n")}\n\n`
            : r.whole
              ? "Speed curve: smooth (no stop-starts, jumps or judder).\n"
              : "Speed curve: smooth in this range (the whole film's trace is what records the check).\n") +
            `${r.a.flags.length ? `FLAGS (measured):\n${r.a.flags.map((f) => `- ${f}`).join("\n")}` : "No measured motion flags."}\n${r.a.notes.join(". ")}.\n` +
            `${r.a.segments.length} moves on ${new Set(r.a.segments.map((s) => s.k)).size} of ${r.labels.length} tracked elements, sampled at ${Math.round(1 / r.a.dt)} fps.\nFiles: ${files.join(", ")}\n\n` +
            "Read the dopesheet for choreography (who leads, who follows, where it rests) and each onion skin for spacing and arcs. Measured is measured; whether a move feels right is your call, and the flags are contextual (a linear move can be a deliberate mechanical feel).",
        ),
        imageBlock(r.sheet, "image/png"),
        ...r.onions.map((o) => imageBlock(o.buf, "image/png")),
      ]);
    }),
  );

  server.registerTool(
    "motion_piece",
    {
      title: "SnapCN pieces for a beat",
      description:
        "SnapCN (snapcn.dev, MIT) is a library of ~145 ready-made video pieces: text reveals and swaps, captions, logo assembles, phone and laptop frames, terminals, cursor tracks, count grids, galleries, prompt and agent UIs, dot blooms. " +
        "action search: pieces that fit a beat (words from what the beat needs: \"headline reveal\", \"logo assemble\", \"phone ui\", \"counter\"). action add: installs one into the film: fetches its source (and SnapCN's shared helpers) into <film>/pieces/src, and bundles it into <film>/pieces/<name>.js with Drip's Remotion stand-in, so it seeks on the film's clock like everything else and any renderer can play it. Then in the composition: <script src=\"pieces/<name>.js\"></script> and " +
        "const p = DripPieces.mount(\"<name>\", stage, { start: <s>, duration: <s>, props: { ... } }); DripVisuals.drive(tl, [p]). Check a proven piece before building one by hand; restyle it through its props (text, colours, theme, mode, fonts) to the film's look. " +
        'Examples: motion_piece({ action: "search", query: "headline word reveal" }) · motion_piece({ action: "add", name: "text-reveal" })',
      inputSchema: {
        action: z.enum(["search", "add"]),
        query: z.string().optional(),
        name: z.string().optional().describe("add: the piece's registry name (from search)"),
        component: z.string().optional().describe("add: which export to mount, when the piece exports several"),
      },
    },
    safe(async ({ action, query, name, component }) => {
      const { task } = loadState();
      if (action === "search") {
        const r = await searchPieces(query || "", 12);
        if (!r.length) return text(`No SnapCN piece matches "${query}". Try what it does ("reveal", "counter", "frame", "cursor", "logo", "captions"), or build it with the visuals library (drip_guide video/visuals).`, true);
        return text(
          `${r.length} SnapCN pieces (MIT):\n${r.map((p, i) => `${i + 1}. ${p.name}${p.title ? ` · ${p.title}` : ""}${p.description ? `: ${p.description.slice(0, 140)}` : ""}`).join("\n")}\n\n` +
            "Previews: https://snapcn.dev (each piece's page). NEXT: motion_piece({ action: \"add\", name }) for the one that fits the beat; restyle it through its props to the film's look.",
        );
      }
      if (!name) return text("Pass name (a SnapCN piece from action search).", true);
      const r = await installPiece(name, { filmDir: filmDir(task), component });
      const rel = path.relative(projectDir(), r.file).replace(/\\/g, "/");
      const lic = path.join(path.dirname(r.file), "LICENCES.md");
      const prev = fs.existsSync(lic) ? fs.readFileSync(lic, "utf8") : "# Piece licences\n\n";
      if (!prev.includes(`- ${name}:`)) fs.writeFileSync(lic, `${prev}- ${name}: ${r.licence}, from snapcn.dev (source in pieces/src/${name})\n`);
      return text(
        `Added ${name} (${r.title}): ${rel}, component ${r.component || "(default export)"}.\n` +
          `In the composition: <script src="${path.basename(path.dirname(r.file))}/${path.basename(r.file)}"></script>, then\n` +
          `  const ${name.replace(/-([a-z])/g, (_, c) => c.toUpperCase())} = DripPieces.mount("${name}", stage, { start: <seconds>, duration: <seconds>, props: { /* below */ } });\n` +
          `  DripVisuals.drive(tl, [${name.replace(/-([a-z])/g, (_, c) => c.toUpperCase())}]);\n` +
          (r.props ? `Its props:\n${r.props}\n` : "") +
          "Then motion_frames the beat it lives in. A piece made for 1 s plays once and holds its last frame for the rest of its duration; give it the length it was designed for.",
      );
    }),
  );

  server.registerTool(
    "motion_export",
    {
      title: "Render the film to video",
      description:
        "Renders a composition frame by frame (each frame a seek, never real-time playback, so it is exact and repeatable) and encodes it with ffmpeg: MP4 (H.264), or WebM with transparency (alpha: true). draft: true renders half size at the film's full frame rate (smooth motion, a quarter of the pixels) for a quick look at the movement. " +
        "engine auto (default): on the first film Drip installs the renderers itself into ~/.drip/vendor (Kinetograph >=0.4.0-rc.1: GPU, no browser, carries FFmpeg; FrameVelo; HyperFrames), test-renders a 1s clip with each and keeps the fastest that works; never asks the user. Fallbacks run in measured order, Drip's own Chrome capture last. Drafts, ranges and alpha always use Drip's capture. The film's music, effects and narration are mixed on afterwards. " +
        "After rendering, motion_study the file: the final check is on the video itself. " +
        'Example: motion_export({ target: "film/launch/index.html", out: "film/launch/out/launch.mp4", audio: "film/launch/assets/music.mp3" })',
      inputSchema: {
        target: z.string(),
        out: z.string().optional().describe("Default <composition folder>/out/<name>.mp4 (.webm with alpha)"),
        fps: z.number().int().min(12).max(120).optional(),
        width: z.number().int().optional(),
        height: z.number().int().optional(),
        from: z.number().optional(),
        to: z.number().optional(),
        audio: z.string().optional().describe("A music/sound file mixed under the picture"),
        alpha: z.boolean().optional(),
        draft: z.boolean().optional(),
        engine: z.enum(["auto", "kinetograph", "framevelo", "hyperframes", "drip"]).optional().describe("Default auto: the renderer this machine picked on its first film (fastest that worked), falling back through the rest"),
      },
    },
    safe(async ({ target, out, fps, width, height, from = 0, to, audio, alpha, draft, engine = "auto" }, extra) => {
      const prog = progress(extra);
      const config = ctx.config();
      const { task } = loadState();
      const fmt = motionOf(task).storyboard?.format || {};
      const abs = /^https?:/i.test(target) ? null : path.resolve(projectDir(), target);
      const base = abs ? path.basename(abs).replace(/\.[^.]+$/, "") : "film";
      const name = base === "index" && abs ? path.basename(path.dirname(abs)) : base;
      const outFile = path.resolve(projectDir(), out || path.join(abs ? path.dirname(abs) : projectDir(), "out", `${name}${draft ? "-draft" : ""}.${alpha ? "webm" : "mp4"}`));
      fs.mkdirSync(path.dirname(outFile), { recursive: true });
      // Partial, draft and transparent renders need per-frame control: Drip's own capture does those.
      const special = alpha || draft || from > 0 || to != null || /^https?:/i.test(target);
      let fellBack = [];
      if (engine !== "drip" && !special) {
        if (!abs) return text("The external renderers render a local composition file: pass its path.", true);
        let order = [engine];
        if (engine === "auto") {
          const choice = await ensureRenderers({ renderDrip: dripTestRender(config) });
          order = choice.order?.length ? choice.order : ["drip"];
        }
        const fails = [];
        const distrust = distrustedFor(abs);
        const compUrl = await compositionUrl(target);
        for (const eng of order) {
          if (eng === "drip") break;
          if (engine === "auto" && distrust.has(eng)) {
            fails.push(`${eng}: skipped (its last render of this film didn't match Chrome)`);
            continue;
          }
          const tmp = outFile.replace(/(\.[^.]+)$/, `.${eng}-video$1`);
          prog.tick(`rendering with ${eng}`);
          const beat = setInterval(() => prog.tick(`still rendering with ${eng}`), 15e3);
          const r = await renderWith(eng, abs, tmp).finally(() => clearInterval(beat));
          if (!r.ok) {
            fails.push(`${eng}: ${r.why}`);
            continue;
          }
          // The video must be the film that was reviewed: compare a few frames with Chrome's (renderers differ on SVG
          // filters, fonts and some CSS). A mismatch discards this render and tries the next renderer.
          const fid = await fidelity(tmp, compUrl, { width: fmt.width || 1920, height: fmt.height || 1080, config }).catch((e) => ({ ok: false, why: e.message }));
          if (!fid.ok) {
            fs.rmSync(tmp, { force: true });
            noteDistrust(eng, abs);
            fails.push(`${eng}: its video doesn't match Chrome's frames${fid.at != null ? ` (worst at ${fmtT(fid.at)}, difference ${fid.worst.toFixed(1)})` : fid.why ? ` (${fid.why})` : ""}`);
            continue;
          }
          const tracks = audio ? [{ file: audio, kind: "music", start: 0 }] : soundTracks(motionOf(task).sound).filter((tr) => fs.existsSync(path.resolve(projectDir(), tr.file)));
          if (tracks.length) {
            const ff = await findFfmpeg();
            if (!ff) {
              fs.renameSync(tmp, outFile);
              return text(`Rendered ${path.relative(projectDir(), outFile)} with ${eng} in ${(r.ms / 1000).toFixed(0)}s, WITHOUT sound: no ffmpeg found to mix it.`);
            }
            const D = fmt.duration || 600;
            await mux(ff, tmp, { files: tracks.map((tr) => path.resolve(projectDir(), tr.file)), graph: mixGraph(tracks, { duration: D }) }, outFile);
            fs.rmSync(tmp, { force: true });
          } else fs.renameSync(tmp, outFile);
          updateState((st) => {
            if (st.task) {
              const mo = (st.task.motion ||= { studied: [], renders: [] });
              mo.renders = [...(mo.renders || []), { file: path.relative(projectDir(), outFile), engine: eng, draft: false, at: new Date().toISOString(), rev: artifactRev(st.task) }].slice(-10);
            }
          });
          return text(
            `Rendered ${path.relative(projectDir(), outFile)} with ${eng} in ${(r.ms / 1000).toFixed(0)}s${tracks.length ? `, ${tracks.length} sound track(s) mixed` : ""}.${fails.length ? `\n(${fails.join("; ")})` : ""}\n` +
              `NEXT: motion_study({ source: "${path.relative(projectDir(), outFile).replace(/\\/g, "/")}" }) to check the video itself, then show the user the file.`,
          );
        }
        if (fails.length && engine !== "auto") return text(`${engine} failed:\n${fails.join("\n")}\nengine "auto" falls back through the other renderers.`, true);
        // Everything external failed (or Drip's capture won the test): render with Drip's own capture below.
        fellBack = fails;
      }
      const ffmpeg = await findFfmpeg();
      if (!ffmpeg) return text("ffmpeg isn't installed. Ask the user to install it (winget install ffmpeg / brew install ffmpeg), or run `drip doctor --install ffmpeg` (a static build, ~70 MB, in ~/.drip/vendor). Meanwhile motion_frames shows the frames.", true);
      const W = width || fmt.width || 1920;
      const H = height || fmt.height || 1080;
      const F = fps || fmt.fps || 30;
      const url = await compositionUrl(target);
      // The film's own sound (music ducked under narration, cues), unless one plain audio file was passed.
      let mixFor = null;
      const tracks = audio ? [] : soundTracks(motionOf(task).sound).filter((tr) => fs.existsSync(path.resolve(projectDir(), tr.file)));
      if (tracks.length && !alpha) {
        const filmLen = Math.min(to ?? fmt.duration ?? 600, fmt.duration ?? 600) - from;
        mixFor = { files: tracks.map((tr) => path.resolve(projectDir(), tr.file)), graph: mixGraph(tracks.map((tr) => ({ ...tr, start: Math.max(0, tr.start - from) })), { duration: filmLen }) };
      }
      const r = await renderComposition(url, {
        out: outFile,
        fps: F,
        width: draft ? Math.round(W / 2) : W,
        height: draft ? Math.round(H / 2) : H,
        from,
        to,
        duration: fmt.duration,
        audio: audio ? path.resolve(projectDir(), audio) : undefined,
        mix: mixFor,
        alpha,
        ffmpeg,
        config,
        onProgress: (i, n) => prog.report(i, n, `frame ${i} of ${n}`),
      });
      updateState((st) => {
        if (st.task) {
          const mo = (st.task.motion ||= { studied: [], renders: [] });
          mo.renders = [...(mo.renders || []), { file: path.relative(projectDir(), outFile), draft: !!draft, at: new Date().toISOString(), rev: artifactRev(st.task) }].slice(-10);
        }
      });
      return text(
        `Rendered ${path.relative(projectDir(), r.file)} with Drip's Chrome capture: ${r.frames} frames in ${r.seconds.toFixed(0)}s${draft ? ` (draft: half size, full ${F} fps so the motion reads as it will)` : ""}${mixFor ? `, with ${tracks.length} sound track(s) mixed (music ducked under the voice)` : ""}.\n` +
          (fellBack.length ? `(the faster renderers were not used: ${fellBack.join("; ")})\n` : "") +
          `NEXT: motion_study({ source: "${path.relative(projectDir(), r.file).replace(/\\/g, "/")}" }) to check the video itself (cuts where you meant them, no blank or held frames), then show the user the file.`,
      );
    }),
  );
}
