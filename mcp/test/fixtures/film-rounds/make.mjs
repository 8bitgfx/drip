// Makes the two-round fixture film for Drip Reel: a recording (events.jsonl, frames.json, targets.json, frames/, thumbs/) and
// the film.json that buildFilm makes from it. Round 1 builds a landing page (nav, hero, features, pricing, footer) in three
// frames; round 2 ("make the hero bolder") is one full-file Write to App.tsx that changes only the hero, with a half-written
// frame in between (hero broken, footer missing) that the collapse drops. The pictures are drawn with Jimp: no browser needed.
// Run: node mcp/test/fixtures/film-rounds/make.mjs
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Jimp } from "jimp";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(here, "../../../src");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "drip-film-rounds-"));
process.env.CLAUDE_PROJECT_DIR = tmp;
process.env.DRIP_HOME = path.join(tmp, "home");
const { buildFilm, filmDir } = await import(pathToFileURL(path.join(src, "core/film.mjs")).href);
const { frameChange } = await import(pathToFileURL(path.join(src, "modules/film/sections.mjs")).href);

const T0 = Date.parse("2026-11-25T10:00:00Z");
const at = (s) => new Date(T0 + s * 1000).toISOString();
const W = 720;

// ---- the page, section by section (heights in frame pixels)
const BAR = (x, y, w, h, c) => ({ x, y, w, h, c });
const SECTIONS = {
  nav: (v) => ({ id: "nav", h: 40, bg: 0xf4efe6ff, v, bars: [BAR(40, 14, 60, 12, 0x2a211bff), BAR(520, 12, 120, 16, 0xb4532aff)] }),
  hero: (v) => ({ id: "hero", h: 410, bg: 0xefe6d8ff, v, bars: v === "bold" ? [BAR(60, 90, 460, 70, 0x1a1410ff), BAR(60, 180, 380, 70, 0x1a1410ff), BAR(60, 290, 160, 36, 0xb4532aff)] : v === "broken" ? [BAR(60, 90, 200, 20, 0x999999ff)] : [BAR(60, 110, 300, 30, 0x2a211bff), BAR(60, 160, 240, 30, 0x2a211bff), BAR(60, 240, 120, 24, 0xb4532aff)] }),
  features: () => ({ id: "features", h: 400, bg: 0xebe3d6ff, v: "a", bars: [BAR(60, 60, 200, 24, 0x2a211bff), BAR(60, 120, 400, 220, 0x8a5a3cff), BAR(480, 120, 180, 220, 0x2a211bff)] }),
  pricing: () => ({ id: "pricing", h: 400, bg: 0xfbf8f3ff, v: "a", bars: [BAR(60, 60, 220, 24, 0x2a211bff), BAR(60, 120, 180, 220, 0xd8c7aeff), BAR(270, 120, 180, 220, 0x2a211bff), BAR(480, 120, 180, 220, 0xd8c7aeff)] }),
  footer: () => ({ id: "footer", h: 100, bg: 0x2a211bff, v: "a", bars: [BAR(60, 36, 120, 24, 0xf4efe6ff)] }),
};
const PAGES = {
  f1: [SECTIONS.nav("a"), SECTIONS.hero("a")],
  f2: [SECTIONS.nav("a"), SECTIONS.hero("a"), SECTIONS.features()],
  f3: [SECTIONS.nav("a"), SECTIONS.hero("a"), SECTIONS.features(), SECTIONS.pricing(), SECTIONS.footer()],
  g1: [SECTIONS.nav("a"), SECTIONS.hero("bold"), SECTIONS.features(), SECTIONS.pricing(), SECTIONS.footer()],
  g2: [SECTIONS.nav("a"), SECTIONS.hero("broken"), SECTIONS.features(), SECTIONS.pricing()],
  g3: [SECTIONS.nav("a"), SECTIONS.hero("bold"), SECTIONS.features(), SECTIONS.pricing(), SECTIONS.footer()],
};
const FRAMES = [
  ["f1", 150],
  ["f2", 240],
  ["f3", 330],
  ["g1", 660],
  ["g2", 680],
  ["g3", 700],
];

async function draw(sections) {
  const H = sections.reduce((a, s) => a + s.h, 0);
  const img = new Jimp({ width: W, height: H, color: 0xffffffff });
  let y = 0;
  const places = [];
  for (const s of sections) {
    img.scan(0, y, W, s.h, (x, yy, i) => img.bitmap.data.writeUInt32BE(s.bg >>> 0, i));
    for (const b of s.bars) img.scan(b.x, y + b.y, b.w, b.h, (x, yy, i) => img.bitmap.data.writeUInt32BE(b.c >>> 0, i));
    places.push({ id: s.id, y, h: s.h, textHash: `${s.id}:${s.v}` });
    y += s.h;
  }
  return { buf: await img.getBuffer("image/jpeg", { quality: 85 }), H, places };
}

fs.rmSync(path.join(here, "frames"), { recursive: true, force: true });
fs.rmSync(path.join(here, "thumbs"), { recursive: true, force: true });
fs.mkdirSync(path.join(here, "frames"), { recursive: true });
fs.mkdirSync(path.join(here, "thumbs"), { recursive: true });

const frames = [];
let prev = null;
for (const [i, [key, s]] of FRAMES.entries()) {
  const d = await draw(PAGES[key]);
  const file = `frames/${String(i + 1).padStart(4, "0")}.jpg`;
  fs.writeFileSync(path.join(here, file), d.buf);
  const ch = await frameChange({ buf: d.buf, buf2: d.buf, prevBuf: prev, prevMask: [], prevH: frames.at(-1)?.height, sections: d.places, frameH: d.H });
  frames.push({ t: at(s), file, width: W, height: d.H, caption: "", scale: 0.5, pageHeight: d.H * 2, url: "http://127.0.0.1:5173/", hash: key, sections: ch.sections, areas: ch.areas, mask: ch.mask });
  prev = d.buf;
}
fs.writeFileSync(path.join(here, "frames.json"), JSON.stringify(frames));

// thumbnails for the references, pieces and the asset
const thumb = async (name, color) => {
  const img = new Jimp({ width: 320, height: 200, color });
  img.scan(30, 40, 160, 24, (x, y, i) => img.bitmap.data.writeUInt32BE(0xffffffff, i));
  fs.writeFileSync(path.join(here, "thumbs", name), await img.getBuffer("image/jpeg", { quality: 80 }));
};
const colors = [0x3b2a20ff, 0x1f2a24ff, 0x7a3e22ff, 0x2b1d16ff, 0x2d3250ff, 0x5a6a52ff, 0xb4532aff, 0x445577ff, 0x665544ff];
for (const [i, n] of ["ref-1", "ref-2", "ref-3", "ref-4", "piece-1", "piece-2", "asset-1", "ref-5", "ref-6", "piece-3"].entries()) await thumb(`${n}.jpg`, colors[i % colors.length]);

// ---- events (what the hooks and the server append)
const events = [];
const ev = (s, e) => events.push({ t: at(s), ...e });
ev(0, { kind: "round", n: 1, label: "build the landing page", ms: T0 });
ev(1, { agent: "main", kind: "tool", tool: "drip_start", summary: "drip start" });
[["Ceramic studio, warm editorial", "https://www.ceramicstudio.example/"], ["Workshop booking, calm grid", "https://www.workshops.example/"], ["Craft shop, product first", "https://www.craftshop.example/"], ["Pottery school, dark hero", "https://www.potteryschool.example/"]].forEach(([title, url], i) => ev(20 + i * 10, { kind: "ref", tool: "refs_site", title, url, from: "refs_site", image: `thumbs/ref-${i + 1}.jpg` }));
ev(70, { kind: "piece", tool: "pieces_preview", name: "bento-grid", url: "https://magicui.design/r/bento-grid.json", image: "thumbs/piece-1.jpg" });
ev(75, { kind: "piece", tool: "pieces_install", name: "pricing-cards", url: "https://ui.example/r/pricing-cards.json", picked: true, image: "thumbs/piece-2.jpg" });
ev(80, { kind: "asset", tool: "images_save", file: "public/img/hero.webp", assetKind: "photo", src: "https://unsplash.com/x", image: "thumbs/asset-1.jpg" });
ev(100, { kind: "start", type: "builder", label: "Build the page", job: "section nav, hero, features, pricing, footer", piece: null });
const wr = (s, file, hints, changes, extra = {}) => ev(s, { agent: "b1", type: "drip:builder", kind: "write", tool: "Write", file, hints, changes, summary: `wrote ${path.basename(file)}`, ...extra });
wr(115, "src/components/Nav.tsx", ["nav"], { added: 20, removed: 0, rewrite: true });
wr(125, "src/components/Hero.tsx", ["hero"], { added: 40, removed: 0, rewrite: true });
wr(200, "src/components/Features.tsx", ["features"], { added: 60, removed: 0, rewrite: true });
wr(290, "src/components/Pricing.tsx", ["pricing"], { added: 70, removed: 0, rewrite: true });
wr(300, "src/components/Footer.tsx", ["footer"], { added: 14, removed: 0, rewrite: true });
ev(340, { kind: "end", agent: "b1", type: "drip:builder" });
ev(600, { kind: "round", n: 2, label: "make the hero bolder", ms: T0 + 600000 });
ev(610, { kind: "ref", tool: "refs_site", title: "Bold serif hero, tight crop", url: "https://www.boldhero.example/", from: "refs_site", image: "thumbs/ref-5.jpg" });
ev(620, { kind: "ref", tool: "refs_site", title: "Poster type on clay", url: "https://www.posterclay.example/", from: "refs_site", image: "thumbs/ref-6.jpg" });
ev(630, { kind: "piece", tool: "pieces_preview", name: "marquee", url: "https://magicui.design/r/marquee.json", image: "thumbs/piece-3.jpg" });
// a full-file Write to App.tsx that changes only the hero: its hints come from the changed lines only
ev(650, { agent: "main", kind: "write", tool: "Write", file: "src/App.tsx", hints: ["hero"], changes: { added: 31, removed: 29, rewrite: true }, summary: "wrote App.tsx (240 lines)" });
ev(655, { agent: "main", kind: "write", tool: "Edit", file: "src/lib/utils.ts", hints: [], changes: { added: 1, removed: 0, rewrite: false }, summary: "edited utils.ts" });
for (const [i, [, s]] of FRAMES.entries()) ev(s, { agent: "main", kind: "frame", image: frames[i].file, url: "http://127.0.0.1:5173/", width: W, height: frames[i].height });
ev(720, { kind: "done", agent: "main", at: at(720) });
events.sort((a, b) => a.t.localeCompare(b.t));
fs.writeFileSync(path.join(here, "events.jsonl"), `${events.map((e) => JSON.stringify(e)).join("\n")}\n`);

// where the writes landed: each box measured on the frame the write produced
const key = (s, file) => `${at(s)}|${file}`;
const targets = {
  [key(115, "src/components/Nav.tsx")]: { selector: "header", x: 0, y: 0, w: 720, h: 40, frame: "frames/0001.jpg" },
  [key(125, "src/components/Hero.tsx")]: { selector: "#hero", x: 0, y: 40, w: 720, h: 410, frame: "frames/0001.jpg" },
  [key(200, "src/components/Features.tsx")]: { selector: "#features", x: 0, y: 450, w: 720, h: 400, frame: "frames/0002.jpg" },
  [key(290, "src/components/Pricing.tsx")]: { selector: "#pricing", x: 0, y: 850, w: 720, h: 400, frame: "frames/0003.jpg" },
};
fs.writeFileSync(path.join(here, "targets.json"), JSON.stringify(targets));

// film.json: what buildFilm makes of it
const task = { id: "rounds", title: "Landing page for Kiln, a ceramics studio", startedAt: at(0), endedAt: at(720), page: { dir: "kiln" }, filmUrl: "http://127.0.0.1:5173/" };
const d = filmDir(task.id);
fs.mkdirSync(d, { recursive: true });
for (const f of ["events.jsonl", "frames.json", "targets.json"]) fs.copyFileSync(path.join(here, f), path.join(d, f));
fs.cpSync(path.join(here, "frames"), path.join(d, "frames"), { recursive: true });
const film = buildFilm(task);
fs.writeFileSync(path.join(here, "film.json"), `${JSON.stringify(film, null, 1)}\n`);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`two-round fixture: ${film.events.length} events, ${film.frames.length} frames kept of ${FRAMES.length}, rounds ${JSON.stringify(film.rounds.map((r) => [r.n, r.frames]))}`);
