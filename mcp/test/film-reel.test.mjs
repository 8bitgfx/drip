// Drip Reel: rounds, sections, settle and dedupe, section beats, the download. The two-round fixture is
// mcp/test/fixtures/film-rounds (node mcp/test/fixtures/film-rounds/make.mjs remakes it); the older fixture and the sample
// film are covered by film-viewer.test.mjs.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { Jimp } from "jimp";

const tmp = (p) => fs.mkdtempSync(path.join(os.tmpdir(), `drip-${p}-`));
process.env.DRIP_HOME = tmp("home");
process.env.DRIP_NO_INSTALL = "1";
process.env.DRIP_NO_OPEN = "1";
const project = tmp("reel");
process.env.CLAUDE_PROJECT_DIR = project;

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const fx = path.join(root, "mcp/test/fixtures/film-rounds");
const film = await import("../src/core/film.mjs");
const sections = await import("../src/modules/film/sections.mjs");
const { shouldShoot } = await import("../src/modules/film/index.mjs");
const { findFfmpeg, probeVideo, reelName } = await import("../src/modules/film/render.mjs");
const { serveFilm } = await import("../src/modules/film/server.mjs");
const { findChrome } = await import("../src/core/chrome.mjs");

const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(root, "content/film-viewer/model.js"), "utf8"), ctx);
const F = ctx.DripFilm;
const fixture = JSON.parse(fs.readFileSync(path.join(fx, "film.json"), "utf8"));
const plain = (x) => JSON.parse(JSON.stringify(x)); // arrays made inside the viewer's vm context
const measured = (n) => new Map(n.frames.map((f, i) => [f.src, { pageH: f.height, bad: false, band: i ? { y0: 0, y1: 100 } : null }]));
const story = (f = fixture) => {
  const n = F.normalize(f);
  return { n, s: F.buildStory(n, measured(n)) };
};
/** The fixture's recording copied into a fresh task folder, so buildFilm can be run on it. */
function recording(id, { keepRounds = true } = {}) {
  const task = { id, title: "Kiln", startedAt: "2026-11-25T10:00:00.000Z", endedAt: "2026-11-25T10:12:00.000Z", page: { dir: "kiln" } };
  const d = film.filmDir(id);
  fs.mkdirSync(d, { recursive: true });
  for (const f of ["frames.json", "targets.json"]) fs.copyFileSync(path.join(fx, f), path.join(d, f));
  fs.cpSync(path.join(fx, "frames"), path.join(d, "frames"), { recursive: true });
  const lines = fs.readFileSync(path.join(fx, "events.jsonl"), "utf8").split("\n").filter(Boolean).filter((l) => keepRounds || JSON.parse(l).kind !== "round");
  fs.writeFileSync(path.join(d, "events.jsonl"), `${lines.join("\n")}\n`);
  return { task, d };
}

test("rounds: the round events become rounds with their frames; round 1 is the initial build", () => {
  const { task } = recording("rounds-a");
  const f = film.buildFilm(task);
  assert.deepEqual(f.rounds.map((r) => [r.n, r.label]), [[1, "build the landing page"], [2, "make the hero bolder"]]);
  assert.equal(f.rounds[0].startMs, Date.parse(f.task.startedAt), "round 1 starts with the task");
  assert.equal(f.rounds[0].endMs, f.rounds[1].startMs);
  assert.deepEqual(f.rounds.map((r) => r.frames), [[0, 2], [3, 4]]);
  assert.deepEqual(f.events.filter((e) => e.kind === "round").map((e) => e.n), [1, 2]);
  // the committed film.json is what buildFilm makes of the recording
  assert.deepEqual(f.rounds, fixture.rounds);
});

test("rounds: without round events a new round starts after 3 minutes without writes, once a frame exists", () => {
  const { task } = recording("rounds-b", { keepRounds: false });
  const f = film.buildFilm(task);
  assert.equal(f.rounds.length, 2);
  assert.equal(f.rounds[1].label, "");
  const second = new Date(f.rounds[1].startMs).toISOString();
  assert.equal(second, "2026-11-25T10:10:10.000Z", "the first reference after the gap opens the revision");
  // a long pause before any frame exists is not a round
  const lone = film.buildRounds([{ kind: "write", t: "2026-11-25T10:00:00Z" }, { kind: "write", t: "2026-11-25T10:20:00Z" }], [], Date.parse("2026-11-25T10:00:00Z"), Date.parse("2026-11-25T10:30:00Z"));
  assert.equal(lone.length, 1);
});

test("sections: diff says added, removed, changed, moved or same, and a half-written frame is dropped", () => {
  const h = (c) => c.repeat(64);
  const a = [{ id: "nav", y: 0, h: 40, textHash: "n", pxHash: h("a") }, { id: "hero", y: 40, h: 400, textHash: "h", pxHash: h("b") }, { id: "faq", y: 440, h: 200, textHash: "f", pxHash: h("c") }];
  const b = [{ id: "nav", y: 0, h: 40, textHash: "n", pxHash: h("a") }, { id: "hero", y: 40, h: 400, textHash: "h2", pxHash: h("b") }, { id: "pricing", y: 440, h: 300, textHash: "p", pxHash: h("d") }, { id: "faq2", y: 740, h: 200, textHash: "f", pxHash: h("c") }];
  const d = Object.fromEntries(film.diffSections(a, b, { hero: 0.4 }).map((x) => [x.id, x]));
  assert.equal(d.nav.status, "same");
  assert.equal(d.hero.status, "changed");
  assert.equal(d.hero.area, 0.4);
  assert.equal(d.pricing.status, "added");
  assert.equal(d.faq2.status, "moved", "the same text under another id, lower down");
  const gone = film.diffSections(a, a.slice(0, 2));
  assert.equal(gone.find((x) => x.id === "faq").status, "removed");
  // a pixel change of more than 6 of 256 bits counts as changed; 6 or fewer does not
  const flip = (hex, n) => hex.split("").map((c, i) => (i < n / 4 ? (parseInt(c, 16) ^ 15).toString(16) : c)).join("");
  assert.equal(film.diffSections([a[0]], [{ ...a[0], pxHash: flip(a[0].pxHash, 4) }])[0].status, "same");
  assert.equal(film.diffSections([a[0]], [{ ...a[0], pxHash: flip(a[0].pxHash, 8) }])[0].status, "changed");
  // collapse: the broken middle frame (fewer sections equal the final frame's than before it) is dropped
  const at = (s) => Date.parse(`2026-11-25T10:00:${String(s).padStart(2, "0")}Z`);
  const mk = (s, secs) => ({ ms: at(s), sections: secs });
  const full = (hero) => [a[0], { ...a[1], textHash: hero }, a[2]];
  const kept = film.collapseFrames([mk(1, full("h")), mk(2, full("broken").slice(0, 2)), mk(3, full("h"))], [{ n: 1, startMs: 0, endMs: Infinity }]);
  assert.equal(kept.length, 2);
  assert.ok(kept.at(-1) === kept[1] && kept[1].ms === at(3), "the round's final frame always stays");
});

test("settle: a frame is taken only 8 s after the last write, and 12 s after the last frame", () => {
  const changedAt = "2026-11-25T10:00:00.000Z";
  const now = Date.parse(changedAt);
  assert.equal(shouldShoot({ changedAt, now: now + 3000 }), false, "mid-edit: a write 3 s ago");
  assert.equal(shouldShoot({ changedAt, now: now + 7900 }), false);
  assert.equal(shouldShoot({ changedAt, now: now + 8100 }), true);
  assert.equal(shouldShoot({ changedAt, now: now + 9000, lastShotAt: now + 1000 }), false, "less than 12 s since the last shot");
  assert.equal(shouldShoot({ changedAt, now: now + 20000, lastShotAt: now + 1000 }), true);
  assert.equal(shouldShoot({ changedAt, lastFrameAt: "2026-11-25T10:00:05.000Z", now: now + 60000 }), false, "the last frame already shows it");
  assert.equal(shouldShoot({ changedAt: null, now }), false);
  assert.equal(shouldShoot({ changedAt, now: now + 60000, claimed: false }), false, "another server records it");
});

/** A 720-wide page: a header, a marquee band and a body, drawn as flat rectangles. `shift` moves the marquee's text. */
async function page({ shift = 0, body = 0x2a211bff, h = 600 } = {}) {
  const img = new Jimp({ width: 720, height: h, color: 0xf4efe6ff });
  const rect = (x, y, w, hh, c) => img.scan(x, y, w, hh, (xx, yy, i) => img.bitmap.data.writeUInt32BE(c >>> 0, i));
  rect(40, 20, 200, 20, 0x2a211bff);
  for (let i = 0; i < 6; i++) rect(((i * 130 + shift) % 720), 100, 70, 40, 0xb4532aff); // the marquee
  rect(40, 300, 500, 200, body);
  return img.getBuffer("image/png");
}

test("dedupe: an animated marquee is not a change; a real change is", async () => {
  const a = await page();
  const b = await page({ shift: 60 });
  const base = { sections: [], frameH: 600 };
  // the marquee moved between the two shots 400 ms apart: its rows are masked, and nothing else changed
  const marquee = await sections.frameChange({ ...base, buf: b, buf2: await page({ shift: 120 }), prevBuf: a });
  assert.equal(marquee.keep, false, `share ${marquee.share}`);
  assert.ok(marquee.mask.length >= 1 && marquee.mask[0][0] <= 120 && marquee.mask[0][1] >= 130, JSON.stringify(marquee.mask));
  // without the second shot there is no mask: the same two pictures differ in the marquee band (about 8% of the page)
  assert.equal((await sections.frameChange({ ...base, buf: b, buf2: null, prevBuf: a })).keep, true);
  // the body block changing colour (a third of the page) is kept, with the marquee still masked
  const real = await sections.frameChange({ ...base, buf: await page({ shift: 60, body: 0x336699ff }), buf2: await page({ shift: 120, body: 0x336699ff }), prevBuf: a });
  assert.equal(real.keep, true);
  assert.ok(real.share > 0.02);
  // the first frame is always kept
  assert.equal((await sections.frameChange({ ...base, buf: a, buf2: a, prevBuf: null })).keep, true);
  // and the viewer's changeBand ignores the masked rows too
  const rows = Array.from({ length: 100 }, (_, i) => (i >= 15 && i < 25 ? 90 : 200));
  const still = Array.from({ length: 100 }, () => 200);
  assert.ok(F.changeBand(still, 600, rows, 600));
  assert.equal(F.changeBand(still, 600, rows, 600, [[80, 160]]), null);
});

test("story: each round is a chapter; later rounds' references and pieces never join the opening walls", () => {
  const { n, s } = story();
  assert.equal(n.rounds.length, 2);
  assert.deepEqual([...s.chapters.map((c) => c.id)], ["refs", "pieces", "build", "rev2", "rev2-build"]);
  const wall = (g) => s.cards.filter((c) => c.group === g).map((c) => c.title);
  assert.equal(wall("refs").length, 4, "the opening wall holds round 1's four references only");
  assert.ok(!wall("refs").some((t) => /Bold serif|Poster/.test(t)));
  assert.equal(wall("pieces").length, 3, "two pieces and an asset: not the revision's marquee");
  assert.ok(!wall("pieces").includes("marquee"));
  assert.deepEqual(plain(wall("rev2")).sort(), ["Bold serif hero, tight crop", "Poster type on clay"]);
  const title = s.titles[0];
  assert.equal(title.text, "Revision 2: make the hero bolder");
  assert.ok(Math.abs(title.end - title.start - 1.2) < 1e-9, "a 1.2 s title card");
  assert.equal(F.titleAt(s, title.start + 0.6).text, title.text);
  assert.equal(F.titleAt(s, title.end + 1), null);
  // the revision's cards come after the title, never before; the window dims behind them
  for (const c of s.cards.filter((x) => x.group === "rev2")) assert.ok(c.tin >= title.end);
  assert.ok(F.dimAt(s, title.start + 0.6) < 0.3 && F.dimAt(s, 1) === 1);
  for (let i = 1; i < s.chapters.length; i++) assert.ok(s.chapters[i].start >= s.chapters[i - 1].end - 1e-9);
  assert.equal(s.rounds.length, 2);
});

test("beats: a full-file Write to App.tsx that changes only the hero is exactly one beat, on the hero", () => {
  const { s } = story();
  const rev = s.frames.filter((f) => f.round === 2);
  assert.equal(rev.length, 1, "the half-written frame is dropped and the unchanged last one shows nothing new");
  const beats = s.beats.filter((b) => b.mode === "full" && rev.some((f) => f.beats.includes(b)));
  assert.deepEqual(plain(beats.map((b) => [b.id, b.kind])), [["hero", "changed"]]);
  assert.ok(beats[0].rebuilt, "a rewrite is one rebuilt beat, not typing");
  // no cursor for a rewrite, and the writes that show nothing (utils.ts) are only a line in the side log
  assert.equal(s.writes.filter((w) => w.t >= beats[0].start - 1 && w.t <= beats[0].end + 1).length, 0);
  assert.ok(s.notes.some((x) => x.file === "utils.ts"));
  assert.ok(s.notes.some((x) => x.verb === "rebuilt" && x.file === "hero"));
  // the camera visits the hero once and the reveal is only in the hero's band
  assert.equal(F.camKeys, undefined);
  assert.equal(s.camKeys.filter((k) => k.t >= beats[0].start - 0.01 && k.t <= beats[0].end).length, 1);
  const at = F.beatsAt(s, beats[0].start + 0.2);
  assert.equal(at.length, 1);
  assert.equal(at[0].b.id, "hero");
  assert.ok(beats[0].y0 >= 40 && beats[0].y1 <= 450, "the band is the hero's, not the page's");
  // the wipe goes through pending, wipe and done
  assert.equal(F.beatsAt(s, beats[0].start - 0.1)[0].state, "pending");
  assert.equal(F.beatsAt(s, beats[0].end + 0.1)[0].state, "done");
});

test("beats: round 1 reveals each added section in turn; cursors only for an added section its agent wrote", () => {
  const { s } = story();
  const r1 = s.frames.filter((f) => f.round === 1);
  assert.equal(r1.length, 3);
  assert.equal(r1[0].fade > 0 && r1[1].fade === 0 && r1[2].fade === 0, true, "only a round's first frame fades in whole");
  assert.deepEqual(plain(r1[1].beats.map((b) => [b.id, b.kind])), [["features", "added"]]);
  assert.deepEqual(plain(r1[2].beats.map((b) => [b.id, b.kind])), [["pricing", "added"], ["footer", "added"]]);
  assert.ok(r1[2].beats[0].start < r1[2].beats[1].start, "top to bottom");
  // Builder 1 wrote features (box on frame 2): its cursor comes to the features band at its beat
  const cur = F.cursorsAt(s, r1[1].beats[0].start + 0.4).find((c) => c.id === "b1");
  assert.ok(cur, "a cursor for the added section");
  assert.ok(cur.y >= r1[1].beats[0].y0 && cur.y <= r1[1].beats[0].y1);
  assert.ok(r1[2].beats.every((b) => b.dur >= 0.8 && b.dur <= 1.8));
});

test("writes belong to the frame they produce, and a box from another frame is refused", () => {
  const { n, s } = story();
  // the Nav and Hero writes (115 s, 125 s) came before frame 1 (150 s): they are shown on frame 1
  const first = s.frames[0];
  const stops = s.writes.filter((w) => w.t >= first.start && w.t < first.end);
  assert.deepEqual(plain(stops.map((w) => w.file)), ["Nav.tsx", "Hero.tsx"]);
  assert.equal(s.writes.some((w) => w.file === "Features.tsx" && w.t < s.frames[1].start), false, "never a frame early");
  // the pricing write's box was measured on frame 3; asked about frame 2 it is refused (no cursor stop from it)
  const wrong = JSON.parse(JSON.stringify(n));
  wrong.writes.find((w) => w.file === "Pricing.tsx").target.frame = "frames/0001.jpg";
  const t2 = F.buildStory(wrong, measured(wrong));
  const beat = t2.beats.find((b) => b.id === "pricing");
  assert.ok(beat, "the hint still places the write on the pricing section");
  assert.ok(t2.writes.some((w) => w.file === "Pricing.tsx" && w.target.h >= 300 && w.target.y >= 850), "the section's own band, not the foreign box");
});

test("length: round 1 stays within 45 s and a revision within 15 s; beats shrink to 0.8 s first", () => {
  // a revision that changes ten sections at once
  const ten = JSON.parse(JSON.stringify(fixture));
  const f2 = ten.frames[4];
  f2.diff = Array.from({ length: 10 }, (_, i) => ({ id: `s${i}`, status: i % 2 ? "changed" : "added", area: 0.1 + i * 0.05, y: 40 + i * 120, h: 100 }));
  f2.sections = f2.diff.map(({ id, y, h }) => ({ id, y, h }));
  ten.frames = ten.frames.filter((f) => f.image !== "frames/0004.jpg" || true);
  const n = F.normalize(ten);
  const s = F.buildStory(n, measured(n));
  assert.ok(s.rounds[1].length <= 15 + 1e-6, String(s.rounds[1].length));
  assert.ok(s.rounds[0].length <= 45 + 1e-6, String(s.rounds[0].length));
  const full = s.frames.filter((f) => f.round === 2).flatMap((f) => f.beats).filter((b) => b.mode === "full");
  assert.ok(full.every((b) => b.dur >= 0.8 - 1e-9));
  // and an even bigger one: the smallest changed beats go outline-only
  f2.diff = Array.from({ length: 40 }, (_, i) => ({ id: `t${i}`, status: "changed", area: i / 100, y: i * 60, h: 50 }));
  f2.sections = f2.diff.map(({ id, y, h }) => ({ id, y, h }));
  const big = F.normalize(ten);
  const bs = F.buildStory(big, measured(big));
  const beats = bs.frames.filter((f) => f.round === 2).flatMap((f) => f.beats);
  assert.ok(beats.some((b) => b.mode === "outline"));
  assert.ok(bs.rounds[1].length <= 15 + 1e-6, String(bs.rounds[1].length));
  const outlined = beats.filter((b) => b.mode === "outline").map((b) => b.area);
  const kept = beats.filter((b) => b.mode === "full").map((b) => b.area);
  assert.ok(Math.max(...outlined) <= Math.min(...kept) + 1e-9, "the smallest go first");
});

test("the viewer: no Live button, a live dot, Download MP4 in the header", () => {
  const html = fs.readFileSync(path.join(root, "content/film-viewer/index.html"), "utf8");
  const js = fs.readFileSync(path.join(root, "content/film-viewer/viewer.js"), "utf8");
  const css = fs.readFileSync(path.join(root, "content/film-viewer/viewer.css"), "utf8");
  const design = fs.readFileSync(path.join(root, "content/film-viewer/DESIGN.md"), "utf8");
  assert.ok(!/liveBtn/.test(html + js + css), "no #liveBtn anywhere");
  assert.ok(!/setFollow|\bfollow\b|key === ['"]l['"]|'L'/.test(js), "no follow mode and no L key");
  assert.ok(!/\.live\b|\.live\[/.test(css));
  assert.ok(!/Live \(only|Live button|Live view/.test(design));
  assert.match(html, /id="liveDot"[^>]*hidden/);
  assert.match(html, /<button class="dl" id="dlBtn"[^>]*disabled/);
  assert.match(html, /Download MP4/);
  // the story is rebuilt when frames or rounds change, not on every event
  assert.ok(!/\(next\.events \|\| \[\]\)\.length/.test(js));
  assert.match(js, /next\.rounds/);
});

test("the download: file name, Downloads fallback and the token on /render", async () => {
  assert.match(reelName({ task: { page: "C:/work/kiln-site" } }, new Date(2026, 10, 25, 9, 5)), /^drip-reel-kiln-site-20261125-0905\.mp4$/);
  assert.match(reelName({ task: { title: "A Landing Page" } }, new Date(2026, 0, 2, 13, 40)), /^drip-reel-a-landing-page-20260102-1340\.mp4$/);
  const d = tmp("served");
  fs.writeFileSync(path.join(d, "index.html"), "<p>x</p>");
  const srv = await serveFilm(d);
  assert.match(srv.url, /index\.html\?k=[0-9a-f]{32}$/);
  assert.equal((await fetch(`${srv.base}/index.html`)).status, 200);
  assert.equal((await fetch(`${srv.base}/render`, { method: "POST" })).status, 403, "no token, no render");
  assert.equal((await fetch(`${srv.base}/render`, { method: "POST", headers: { "x-drip-token": srv.token, origin: "http://evil.example" } })).status, 403, "another page's request is refused");
  assert.equal((await fetch(`${srv.base}/render?k=${srv.token}`)).status, 200, "progress, with the token");
  assert.equal((await fetch(`${srv.base}/../secret`)).status === 200, false);
});

const ffmpeg = findFfmpeg();
const skipRender = (!ffmpeg && "no ffmpeg found (ffmpeg-static or PATH): the MP4 render is not exercised") || (!findChrome({}) && "no Chrome/Edge on this machine");
test("/render makes a 1920x1080 MP4 of the story's length", { skip: skipRender, timeout: 280000 }, async () => {
  const d = tmp("render");
  fs.cpSync(fx, d, { recursive: true });
  fs.rmSync(path.join(d, "make.mjs"));
  for (const f of ["index.html", "model.js", "viewer.js", "viewer.css", "mark-dark.svg", "wordmark-dark.svg", "icon.svg"]) fs.copyFileSync(path.join(root, "content/film-viewer", f), path.join(d, f));
  const srv = await serveFilm(d, { prepare: () => {}, saveToDownloads: () => false });
  const FPS = 3; // the real default is 30; the test keeps it short
  const job = await srv.render({ fps: FPS });
  assert.equal(job.state, "done", job.error);
  assert.ok(fs.existsSync(path.join(d, "render.log")), "ffmpeg's log is kept");
  const v = await probeVideo(job.file);
  assert.deepEqual([v.width, v.height], [1920, 1080]);
  const { s } = story();
  const expected = s.total + 2.5; // the story, then the finished card
  assert.ok(Math.abs(v.seconds - expected) < 0.6, `${v.seconds} s, expected ${expected.toFixed(2)} s`);
  assert.equal(job.downloaded, false);
  assert.ok(!fs.existsSync(path.join(d, "render-frames")), "the PNGs are cleaned up");
  assert.equal(job.pct, 1, "progress ends at 100%");
  assert.ok(fs.statSync(job.file).size > 1000);
});

const skipChrome = !findChrome({}) && "no Chrome/Edge on this machine";
test("the page probe: sections with ids and hashes, an animated ticker masked, a real edit kept", { skip: skipChrome, timeout: 120000 }, async () => {
  const { serveDir } = await import("../src/core/serve.mjs");
  const { shootPage } = await import("../src/modules/film/index.mjs");
  const { loadConfig } = await import("../src/core/config.mjs");
  const d = tmp("page");
  const html = (hero) => `<!doctype html><meta charset="utf-8"><style>body{margin:0;font:20px sans-serif}header{height:80px;background:#eee;padding:20px}section{padding:40px;height:300px}
.mq{height:60px;overflow:hidden;white-space:nowrap;background:#222;color:#fff}.mq span{display:inline-block;padding-left:100%;animation:m 6s linear infinite}@keyframes m{to{transform:translateX(-100%)}}footer{height:100px;background:#333;color:#fff;padding:20px}</style>
<header>Brand</header><main><section data-section="hero" style="background:${hero}">Clay, slowly</section><div class="mq" id="ticker"><span>BRAND · CLAY · KILN · BRAND · CLAY · KILN · BRAND · CLAY · KILN</span></div>
<section id="pricing" style="background:#dfd">Pricing</section><section style="background:#ddf">Anonymous <div><section>nested</section></div></section></main><footer>Footer</footer>`;
  fs.writeFileSync(path.join(d, "index.html"), html("#fdf"));
  const base = await serveDir(d);
  const config = loadConfig();
  const a = await shootPage(`${base}/index.html`, [], config);
  assert.deepEqual(plain(a.sections.map((s) => s.id)), ["header-1", "hero", "ticker", "pricing", "section-3", "footer-1"], "data-section, then id, then <tag>-<nth>; nested sections are not top-level");
  assert.ok(a.sections.every((s) => s.textHash && s.h > 0) && a.sections.every((s, i) => i === 0 || s.y >= a.sections[i - 1].y));
  assert.ok(a.buf2, "a second shot, 400 ms later");
  const first = await sections.frameChange({ buf: a.buf, buf2: a.buf2, prevBuf: null, sections: a.sections, frameH: a.height });
  assert.equal(first.keep, true);
  assert.ok(first.sections.every((s) => /^[0-9a-f]{64}$/.test(s.pxHash)));
  // the same page again: the ticker moved, nothing else did
  const b = await shootPage(`${base}/index.html`, [], config);
  const again = await sections.frameChange({ buf: b.buf, buf2: b.buf2, prevBuf: a.buf, prevMask: first.mask, prevH: a.height, sections: b.sections, frameH: b.height });
  assert.equal(again.keep, false, `share ${again.share}`);
  assert.ok(again.mask.some(([y0, y1]) => y0 <= 270 && y1 >= 260), "the ticker's rows (frame pixels 250 to 280) are masked");
  // the hero changes colour: kept, and only the hero is `changed`
  fs.writeFileSync(path.join(d, "index.html"), html("#335577"));
  const c = await shootPage(`${base}/index.html`, [], config);
  const real = await sections.frameChange({ buf: c.buf, buf2: c.buf2, prevBuf: a.buf, prevMask: first.mask, prevH: a.height, sections: c.sections, frameH: c.height });
  assert.equal(real.keep, true);
  const diff = film.diffSections(first.sections, real.sections, real.areas);
  assert.deepEqual(plain(diff.filter((x) => x.status !== "same").map((x) => [x.id, x.status])), [["hero", "changed"]]);
  assert.ok(diff.find((x) => x.id === "hero").area > 0.5);
});
