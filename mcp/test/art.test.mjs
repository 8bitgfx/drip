// /drip:art and /drip:icons: the art tools (lint, sheet, export), the art mode of drip_start, the drawn-icons skill with
// its Apache-2.0 attribution, and the worked example in the art skill (a seeded generator that must lint clean and render).
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..", "..");
const tmp = (p) => fs.mkdtempSync(path.join(os.tmpdir(), `drip-${p}-`));
process.env.DRIP_HOME = tmp("home");
const project = tmp("art");
process.env.CLAUDE_PROJECT_DIR = project;
process.env.DRIP_PROJECT_DIR = project;

const { findChrome } = await import("../src/core/chrome.mjs");
const { closeBrowser } = await import("../src/core/browser.mjs");
const { collectTools } = await import("../src/core/registry.mjs");
const { lintSvg, deltaE, FAMILIES } = await import("../src/modules/art/lint.mjs");
const { buildSheet, aspectOf, tileSizes } = await import("../src/modules/art/sheet.mjs");
const state = await import("../src/core/state.mjs");
const { listGuides, readGuide } = await import("../src/core/guides.mjs");

const tools = collectTools();
const call = async (name, args = {}) => {
  const r = await tools.get(name).handler(args);
  return { text: r.content.filter((c) => c.type === "text").map((c) => c.text).join("\n"), images: r.content.filter((c) => c.type === "image"), error: !!r.isError };
};
const hasChrome = !!findChrome({});
const fixture = (n) => fs.readFileSync(path.join(here, "fixtures", "art", n), "utf8");

/** Width and height of a JPEG from its first SOF marker. */
function jpegSize(buf) {
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const m = buf[i + 1];
    if (m >= 0xc0 && m <= 0xc3) return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    i += 2 + buf.readUInt16BE(i + 2);
  }
  throw new Error("no SOF marker");
}

test.after(async () => {
  await closeBrowser?.();
});

// ---- art_lint ----

test("art tools are registered (Code Mode reaches them: drip.art_sheet, drip.art_lint, drip.art_export)", () => {
  for (const n of ["art_sheet", "art_lint", "art_export"]) assert.ok(tools.has(n), n);
});

test("art_lint passes a clean flat SVG", () => {
  const r = lintSvg(fixture("flat.svg"), { family: "flat-geometric" });
  assert.deepEqual(r.errors, []);
  assert.equal(r.stats.colorCount, 4);
  assert.deepEqual(r.stats.layers, ["bg", "ground", "props"]);
});

test("art_lint catches text, a raster image, a missing viewBox and duplicate ids", () => {
  const bad = `<svg xmlns="http://www.w3.org/2000/svg"><text x="1" y="9">Hi</text><image href="a.png"/><g id="a"><rect id="a" width="5" height="5" fill="#fff"/></g></svg>`;
  const r = lintSvg(bad);
  assert.ok(r.errors.some((e) => /viewBox/.test(e)), r.errors.join("|"));
  assert.ok(r.errors.some((e) => /<text>/.test(e)));
  assert.ok(r.errors.some((e) => /<image>/.test(e)));
  assert.ok(r.errors.some((e) => /Duplicate ids: a/.test(e)));
});

test("art_lint catches too many colours, colours off the palette, and merges near-identical ones", () => {
  const colors = ["#ff0000", "#00ff00", "#0000ff", "#ffff00", "#ff00ff", "#00ffff", "#800000", "#008000", "#000080", "#808000"];
  const many = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${colors.map((c, i) => `<rect x="${i * 9}" width="8" height="8" fill="${c}"/>`).join("")}</svg>`;
  const r = lintSvg(many, { family: "flat-geometric" });
  assert.ok(r.errors.some((e) => /10 colours; the flat-geometric family allows 9/.test(e)), r.errors.join("|"));
  const tight = lintSvg(many, { family: "editorial" });
  assert.ok(tight.errors.some((e) => /allows 3/.test(e)));
  // near-identical colours (dE < 3) are one colour
  assert.ok(deltaE("#2848c8", "#2949c8") < 3);
  const twins = lintSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="5" height="5" fill="#2848c8"/><rect x="5" width="5" height="5" fill="#2949c8"/></svg>`);
  assert.equal(twins.stats.colorCount, 1);
  // a palette: every colour must be within dE 3 of a palette colour
  const pal = lintSvg(fixture("flat.svg"), { palette: ["#ffffff", "#f6c431", "#2848c8"] });
  assert.ok(pal.errors.some((e) => /outside the palette.*#17171c/.test(e)), pal.errors.join("|"));
  assert.deepEqual(lintSvg(fixture("flat.svg"), { palette: ["#ffffff", "#f6c431", "#2848c8", "#17171c"] }).errors, []);
});

test("art_lint catches stroke-width in CSS and more than 3 stroke widths", () => {
  const css = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><style>.l{stroke-width:3}</style><path class="l" d="M0 0L9 9" stroke="#000"/></svg>`;
  assert.ok(lintSvg(css).errors.some((e) => /stroke-width is set in CSS/.test(e)));
  const inline = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path d="M0 0L9 9" stroke="#000" style="stroke-width:3"/></svg>`;
  assert.ok(lintSvg(inline).errors.some((e) => /stroke-width is set in CSS/.test(e)));
  const widths = [1, 2, 3, 4].map((w, i) => `<path d="M0 ${i}H9" stroke="#000" stroke-width="${w}" fill="none"/>`).join("");
  const r = lintSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10">${widths}</svg>`);
  assert.ok(r.errors.some((e) => /4 different values/.test(e)), r.errors.join("|"));
});

test("art_lint: filters only for risograph, gradients only when allowed, path and size limits", () => {
  const filt = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><filter id="g"><feTurbulence/></filter><rect width="9" height="9" fill="#123456" filter="url(#g)"/></svg>`;
  assert.ok(lintSvg(filt, { family: "flat-geometric" }).errors.some((e) => /<filter>/.test(e)));
  assert.deepEqual(lintSvg(filt, { family: "risograph" }).errors, []);
  const grad = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><defs><linearGradient id="g"><stop stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><rect width="9" height="9" fill="url(#g)"/></svg>`;
  assert.ok(lintSvg(grad).errors.some((e) => /gradient/.test(e)));
  assert.deepEqual(lintSvg(grad, { gradients: true }).errors, []);
  const paths = Array.from({ length: 401 }, (_, i) => `<path d="M${i} 0h1v1z" fill="#000"/>`).join("");
  assert.ok(lintSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 10">${paths}</svg>`).errors.some((e) => /401 paths/.test(e)));
  assert.ok(lintSvg(fixture("flat.svg"), { bytes: 160 * 1024 }).errors.some((e) => /150 KB/.test(e)));
  assert.ok(Object.keys(FAMILIES).length >= 9);
});

test("art_lint warns about slivers between shapes at 25% scale", () => {
  const sliver = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800"><rect width="200" height="200" fill="#2848c8"/><rect x="204" width="200" height="200" fill="#f2653d"/></svg>`;
  assert.ok(lintSvg(sliver).warnings.some((w) => /apart/.test(w)));
  const touching = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800"><rect width="200" height="200" fill="#2848c8"/><rect x="200" width="200" height="200" fill="#f2653d"/></svg>`;
  assert.ok(!lintSvg(touching).warnings.some((w) => /apart/.test(w)));
});

test("Code Mode runs the art tools: drip_execute with drip.art_lint", async () => {
  fs.mkdirSync(path.join(project, "art", "out"), { recursive: true });
  fs.writeFileSync(path.join(project, "art", "out", "flat.svg"), fixture("flat.svg"));
  const r = await call("drip_execute", { code: "const r = await drip.art_lint({ file: 'art/out/flat.svg' }); return r;" });
  assert.ok(!r.error, r.text);
  assert.match(r.text, /Clean./);
});

test("art_lint tool returns the JSON for a project file", async () => {
  fs.mkdirSync(path.join(project, "art", "out"), { recursive: true });
  fs.writeFileSync(path.join(project, "art", "out", "flat.svg"), fixture("flat.svg"));
  const r = await call("art_lint", { file: "art/out/flat.svg" });
  const json = JSON.parse(r.text.slice(r.text.indexOf("{")));
  assert.deepEqual(json.errors, []);
  assert.ok(json.stats.bytes > 100);
});

// ---- art_sheet ----

test("the sheet layout is computed from the art's aspect and the sizes", () => {
  assert.equal(aspectOf(fixture("flat.svg")), 1.5);
  assert.equal(aspectOf(fixture("square.svg")), 1);
  assert.deepEqual(tileSizes(1.5, [1, 0.25]).map((t) => [t.w, t.h]), [[420, 280], [105, 70]]);
  assert.deepEqual(tileSizes(1, [16, 24]).map((t) => [t.w, t.h]), [[16, 16], [24, 24]]);
  const sheet = buildSheet([{ name: "a", svg: fixture("flat.svg") }, { name: "b", svg: fixture("paper.svg") }, { name: "c", svg: fixture("square.svg") }]);
  // label 180 + 2 panels of (24 + 420 + 16 + 105 + 24) = 180 + 2 * 589
  assert.equal(sheet.width, 180 + 2 * 589);
  // rows: 24 + 18 + 280 + 24 = 346 twice, then 24 + 18 + 420 + 24 = 486 for the square, plus 2 gaps of 2px
  assert.equal(sheet.height, 346 + 346 + 486 + 4);
});

test("art_sheet renders 3 fixture SVGs into one image of the expected size", { skip: !hasChrome && "no Chrome/Edge", timeout: 120000 }, async () => {
  const files = ["flat.svg", "paper.svg", "square.svg"].map((n) => {
    fs.writeFileSync(path.join(project, "art", "out", n), fixture(n));
    return `art/out/${n}`;
  });
  const r = await call("art_sheet", { files, out: "art/sheet.jpg" });
  assert.ok(!r.error, r.text);
  assert.equal(r.images.length, 1);
  const buf = Buffer.from(r.images[0].data, "base64");
  const { width, height } = jpegSize(buf);
  const expected = buildSheet(files.map((f) => ({ name: f, svg: fixture(path.basename(f)) })));
  assert.deepEqual({ width, height }, { width: expected.width, height: expected.height });
  assert.match(r.text, new RegExp(`${width}x${height}, 3 rows`));
  assert.ok(fs.existsSync(path.join(project, "art", "sheet.jpg")));
});

test("art_sheet doubles as the icon sheet: pixel sizes and the fill flag", { skip: !hasChrome && "no Chrome/Edge", timeout: 120000 }, async () => {
  const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><path d="M4 11L12 4L20 11V20H4Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
  const r = await call("art_sheet", { files: [icon, icon], sizes: [16, 24, 32], fill: true, grounds: ["light"] });
  assert.ok(!r.error, r.text);
  const { width, height } = jpegSize(Buffer.from(r.images[0].data, "base64"));
  const expected = buildSheet([{ name: "a", svg: icon }, { name: "b", svg: icon }], { sizes: [16, 24, 32], grounds: ["light"], fill: true });
  assert.deepEqual({ width, height }, { width: expected.width, height: expected.height });
  assert.match(expected.html, /\.tile svg\{fill:currentColor\}/);
});

test("art_export writes the SVG and rasters at 1x and 2x", { skip: !hasChrome && "no Chrome/Edge", timeout: 120000 }, async () => {
  fs.writeFileSync(path.join(project, "art", "out", "flat.svg"), fixture("flat.svg"));
  const r = await call("art_export", { file: "art/out/flat.svg", sizes: [1, 2], formats: ["png", "webp"] });
  assert.ok(!r.error, r.text);
  const dir = path.join(project, "art", "out", "export");
  for (const f of ["flat.svg", "flat@1x.png", "flat@1x.webp", "flat@2x.png", "flat@2x.webp"]) assert.ok(fs.existsSync(path.join(dir, f)), f);
  const png = fs.readFileSync(path.join(dir, "flat@2x.png"));
  assert.equal(png.readUInt32BE(16), 600); // 300 * 2
  assert.equal(png.readUInt32BE(20), 400);
});

// ---- mode art ----

test('mode "art" is guessed from "make a vector illustration of our team" and starts the art loop', async () => {
  const dir = tmp("start");
  process.env.CLAUDE_PROJECT_DIR = dir;
  process.env.DRIP_PROJECT_DIR = dir;
  const r = await call("drip_start", { task: "make a vector illustration of our team" });
  assert.match(r.text, /Drip Art task started/);
  assert.match(r.text, /GUIDE: art/);
  const t = state.loadState(dir).task;
  assert.equal(t.mode, "art");
  assert.equal(t.size, "quick");
  assert.deepEqual(t.requiredGuides.filter((g) => !t.guidesRead.includes(g)), [], "no guide is left to read: the art guide came inline");
  assert.deepEqual(state.missingBeforeUi(t, { gates: { enforce: true } }).map((m) => m.need), ["book"], "an art task holds only the Book gate (the sheet, the lint and the critic are its other checks)");
  assert.deepEqual(state.missingBeforeUi({ ...t, book: { path: "BOOK.md", muse: "x", signature: "x", at: "x" } }, { gates: { enforce: true } }), []);
  // the words the plan names
  for (const task of ["a spot illustration for the empty state", "corporate art for the annual report", "vector art of a city", "a flat scene for the about page"]) {
    const x = await call("drip_start", { task });
    assert.equal(state.loadState(dir).task.mode, "art", task);
    assert.match(x.text, /Drip Art task started/);
  }
  // page and logo requests stay what they were
  for (const [task, mode] of [["landing page with an illustration of a fox", "design"], ["logo for a bakery", "logo"]]) {
    await call("drip_start", { task });
    assert.equal(state.loadState(dir).task.mode, mode, task);
  }
  // an icon set asks for the draw-icons guide
  const icons = await call("drip_start", { task: "a Jelly icon set for the dashboard", mode: "art" });
  assert.match(icons.text, /Drip Icons task started/);
  assert.match(icons.text, /GUIDE: icons\/draw-icons/);
  assert.match(icons.text, /ICONS\.md/);
  process.env.CLAUDE_PROJECT_DIR = project;
  process.env.DRIP_PROJECT_DIR = project;
});

// ---- skills: art and icons ----

test("the art skill has its guide, its five references and the commands exist", () => {
  const topics = listGuides().map((g) => g.topic);
  for (const t of ["art", "art/styles", "art/figures", "art/swirls", "art/composition", "art/worked-example", "icons/draw-icons", "icons/icon-styles"]) assert.ok(topics.includes(t), t);
  for (const c of ["art.md", "icons.md"]) {
    const body = fs.readFileSync(path.join(root, "commands", c), "utf8");
    assert.match(body, /^model: opus$/m, c);
    assert.match(body, /mode "art"/, c);
  }
  const styles = readGuide("art/styles");
  for (const fam of ["Flat geometric", "Cut paper", "Swirl line-art", "Risograph", "Matisse", "Isometric", "Mid-century", "Editorial portrait"]) assert.match(styles, new RegExp(fam), fam);
  assert.equal((styles.match(/^- \*\*Never\.\*\*/gm) || []).length, 8, "each family has a never-list");
});

test("the icons skill carries the Apache-2.0 attribution, the licence and a CREDITS entry", () => {
  const ref = path.join(root, "skills", "drip-icons", "reference");
  for (const f of ["draw-icons.md", "icon-styles.md"]) {
    const body = fs.readFileSync(path.join(ref, f), "utf8");
    assert.match(body.split("\n").slice(0, 4).join("\n"), /Adapted from ronykax\/skills .*\(Apache-2\.0.*Changes:/s, f);
  }
  const lic = fs.readFileSync(path.join(ref, "LICENSE-draw-icons"), "utf8");
  assert.match(lic, /Apache License\s+Version 2\.0, January 2004/);
  assert.match(lic, /TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION/);
  const credits = fs.readFileSync(path.join(root, "CREDITS.md"), "utf8");
  assert.match(credits, /\| \[draw-icons\]\(https:\/\/github\.com\/ronykax\/skills\) \| ronykax \| Apache-2\.0 \|/);
  const skill = fs.readFileSync(path.join(root, "skills", "drip-icons", "SKILL.md"), "utf8");
  assert.match(skill, /Library icons \(`icons_search`\)/);
  assert.match(skill, /drip_guide icons\/draw-icons/);
  // the ten styles and the weight fractions survive the adaptation
  const styles = fs.readFileSync(path.join(ref, "icon-styles.md"), "utf8");
  for (const s of ["Classic", "Jelly", "Slab", "Notdog", "Chisel", "Etch", "Vellum", "Thumbprint", "Whiteboard", "Pixel"]) assert.match(styles, new RegExp(`^### \\d+\\. ${s}$`, "m"), s);
  for (const w of ["0.025W", "0.05W", "0.075W", "0.1W"]) assert.ok(styles.includes(w), w);
});

// ---- the worked example ----

test("the worked example is a seeded generator whose scene lints clean and renders through art_sheet", { skip: !hasChrome && "no Chrome/Edge", timeout: 120000 }, async () => {
  const md = fs.readFileSync(path.join(root, "skills", "drip-art", "reference", "worked-example.md"), "utf8");
  const code = (md.match(/```js\n([\s\S]*?)\n```/) || [])[1];
  assert.ok(code && /export function scene/.test(code), "the reference holds the script");
  const dir = tmp("example");
  const file = path.join(dir, "flat-scene.mjs");
  fs.writeFileSync(file, code);
  const mod = await import(new URL(`file:///${file.replace(/\\/g, "/")}`).href);
  const a = mod.scene(7);
  assert.equal(a, mod.scene(7), "the same seed gives the same file");
  assert.notEqual(a, mod.scene(8), "another seed gives a sibling");
  for (const seed of [1, 7, 42]) {
    const r = lintSvg(mod.scene(seed), { family: "flat-geometric", palette: Object.values(mod.PALETTE) });
    assert.deepEqual(r.errors, [], `seed ${seed}`);
    assert.deepEqual(r.warnings, [], `seed ${seed}`);
    assert.deepEqual(r.stats.layers, ["bg", "rhythm", "ground", "figures", "props", "fg"]);
    assert.deepEqual(r.stats.strokeWidths, [2, 16]);
  }
  const out = path.join(project, "art", "out", "team.svg");
  fs.writeFileSync(out, a);
  const sheet = await call("art_sheet", { files: ["art/out/team.svg"], sizes: [1, 0.25], out: "art/team-sheet.jpg" });
  assert.ok(!sheet.error, sheet.text);
  assert.ok(jpegSize(Buffer.from(sheet.images[0].data, "base64")).width > 700);
  // run as a CLI too
  const { spawnSync } = await import("node:child_process");
  const cli = spawnSync(process.execPath, [file, "--seed", "7", "--out", path.join(dir, "cli.svg")], { encoding: "utf8" });
  assert.equal(cli.status, 0, cli.stderr);
  assert.equal(fs.readFileSync(path.join(dir, "cli.svg"), "utf8"), a);
});
