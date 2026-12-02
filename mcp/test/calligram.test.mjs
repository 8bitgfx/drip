// Calligrams (modules/logo/calligram.mjs), the SVG path geometry under them, the logo library, the one-command
// installer (core/selfinstall.mjs, hosts/claude-code.mjs) and skill_adopt's archive unpacker. No network.
import "./env.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import test from "node:test";

const { parsePath, flatten, bbox, spanAt, polyArea } = await import("../src/core/svgpath.mjs");
const { readSilhouette, splitBands, draftCalligram, inkFrom, boardHtml, STEP_FILES } = await import("../src/modules/logo/calligram.mjs");
const { searchLogos, libraryFacets, anchorBenchmark, logoLibrary } = await import("../src/modules/logo/library.mjs");
const { detectAgent, isEphemeral, receipt } = await import("../src/core/selfinstall.mjs");
const claudeCode = await import("../src/hosts/claude-code.mjs");
const { untar } = await import("../src/core/adopt.mjs");

const PEAR = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560">
<path id="body" d="M200 110 C170 110 160 140 158 175 C155 215 140 245 120 275 C95 312 80 340 80 395 C80 470 135 520 200 520 C265 520 320 470 320 395 C320 340 305 312 280 275 C260 245 245 215 242 175 C240 140 230 110 200 110 Z"/>
<path d="M194 114 C194 80 208 55 234 36 L246 48 C224 66 212 88 210 114 Z"/></svg>`;

test("svgpath: relative commands, arcs and spans", () => {
  const sq = flatten(parsePath("m10 10 h20 v20 h-20 z"));
  assert.deepEqual(bbox(sq), { x1: 10, y1: 10, x2: 30, y2: 30, w: 20, h: 20 });
  assert.equal(Math.abs(polyArea(sq[0])), 400);
  const circle = flatten(parsePath("M0 50 A50 50 0 1 0 100 50 A50 50 0 1 0 0 50 Z"), 24);
  assert.ok(Math.abs(Math.abs(polyArea(circle[0])) - Math.PI * 2500) < 60, "an arc circle has a circle's area");
  const s = spanAt(circle, 50);
  assert.ok(Math.abs(s[0]) < 1 && Math.abs(s[1] - 100) < 1);
});

test("the silhouette: the body is the marked shape, the rest is kept as drawn", () => {
  const s = readSilhouette(PEAR);
  assert.equal(s.keep.length, 1);
  assert.equal(Math.round(s.box.y1), 110);
  assert.throws(() => readSilhouette('<svg><g transform="scale(2)"><path d="M0 0h1v1z"/></g></svg>'), /transforms/);
});

test("bands split by area: the narrow neck gets the tallest band, gaps between them", () => {
  const body = readSilhouette(PEAR).body.polys;
  const b = splitBands(body, 4, { gap: 0.03 });
  const h = b.map((x) => x.y1 - x.y0);
  assert.ok(h[0] > h[1] && h[0] > h[2], "the top band (the neck) is the tallest");
  assert.ok(b[1].y0 > b[0].y1, "ground between bands");
  const cut = splitBands(body, 2, { cuts: [0.5], gap: 0 });
  assert.equal(Math.round(cut[0].y1), 315);
});

test("draft: six step files, letters warped inside the silhouette, an ink from the refined outline", () => {
  const rect = (t) => `M0 0H${40 * t.length}V60H0Z`; // a stand-in glyph row: a box per row
  const r = draftCalligram({ svg: PEAR, rows: ["P", "E", "A", "R"], outlineRow: rect });
  assert.deepEqual(Object.keys(r.files), STEP_FILES);
  const body = readSilhouette(PEAR).body.polys;
  const ink = r.files["6-ink.svg"];
  const pts = [...ink.matchAll(/(\d+(?:\.\d+)?) (\d+(?:\.\d+)?)/g)].map((m) => [+m[1], +m[2]]);
  const inside = pts.filter(([x, y]) => {
    const s = spanAt(body, y);
    return s && x >= s[0] - 1.5 && x <= s[1] + 1.5;
  });
  assert.ok(inside.length / pts.length > 0.95, "the warped letters stay inside the pear");
  assert.match(inkFrom(r.files["5-refine.svg"]), /fill="#111111"/);
  assert.doesNotMatch(inkFrom(r.files["5-refine.svg"]), /stroke=/);
  assert.match(boardHtml({ title: "PEAR", steps: STEP_FILES.map((n) => r.files[n]) }), /6\. Ink the final form/);
});

test("logo library: filters, facets and the anchor benchmark", () => {
  assert.equal(logoLibrary().logos.length, 1432);
  const hits = searchLogos({ technique: "negative-space", mark: "lettermark", limit: 5 });
  assert.ok(hits.length > 0 && hits.every((l) => l.m === "lettermark" && l.t.includes("negative-space")));
  assert.ok(searchLogos({ query: "infinity", limit: 3 }).some((l) => /infinity/.test(`${l.sub} ${l.note} ${(l.t || []).join(" ")}`)));
  assert.equal(libraryFacets().marks[0][0], "abstract");
  assert.match(anchorBenchmark(20), /leaner than 3\/4/);
  assert.match(anchorBenchmark(900), /busier than 9 in 10/);
});

test("the installer finds the agent from its environment, or the one app installed", () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "drip-detect-"));
  assert.equal(detectAgent({ CLAUDECODE: "1" }, home).agent, "claude-code");
  assert.equal(detectAgent({ CODEX_HOME: "x" }, home).agent, "codex");
  assert.equal(detectAgent({ GEMINI_CLI: "1" }, home).agent, "gemini");
  assert.equal(detectAgent({}, home).agent, null);
  fs.mkdirSync(path.join(home, ".cursor"));
  assert.equal(detectAgent({}, home).agent, "cursor");
  fs.mkdirSync(path.join(home, ".codex"));
  assert.deepEqual(detectAgent({}, home).found.sort(), ["codex", "cursor"]);
  assert.ok(isEphemeral(path.join("C:", "Users", "x", "AppData", "Local", "npm-cache", "_npx", "abc", "node_modules", "drip")));
  assert.ok(!isEphemeral(path.join(home, ".drip", "app")) || home.startsWith(os.tmpdir()));
});

test("the receipt line says INSTALLED only when it is", () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "drip-receipt-"));
  assert.match(receipt({ ok: true, viaCli: true }, { agent: "claude-code", version: "1.1.0", home }), /^DRIP INSTALLED for Claude Code 1\.1\.0/);
  assert.match(receipt({ ok: true, viaCli: false, installed: false }, { agent: "claude-code", version: "1.1.0", home }), /^DRIP ENABLED/);
  assert.match(receipt({ ok: false, error: "boom" }, { agent: "cursor", version: "1.1.0", home }), /^DRIP NOT INSTALLED for Cursor: boom/);
  assert.equal(JSON.parse(fs.readFileSync(path.join(home, ".drip", "installed.json"), "utf8")).cursor.ok, false);
});

test("claude-code host: the CLI when it is there, the plugin files written directly when it is not", async () => {
  const pluginRoot = path.resolve(import.meta.dirname, "..", "..");
  // With a CLI: the two commands, nothing copied.
  const home1 = fs.mkdtempSync(path.join(os.tmpdir(), "drip-cc-cli-"));
  const bin = fs.mkdtempSync(path.join(os.tmpdir(), "drip-cc-bin-"));
  fs.writeFileSync(path.join(bin, process.platform === "win32" ? "claude.exe" : "claude"), "");
  const calls = [];
  const r1 = await claudeCode.install({ pluginRoot, home: home1, env: { PATH: bin }, platform: process.platform, dryRun: false, run: (f, a) => (calls.push(a.join(" ")), { code: 0, stdout: "", stderr: "" }) });
  assert.deepEqual(calls, ["plugin marketplace add 8bitgfx/drip", "plugin install drip@drip-design"]);
  assert.ok(r1.viaCli && !r1.direct);
  assert.equal(JSON.parse(fs.readFileSync(path.join(home1, ".claude", "settings.json"), "utf8")).enabledPlugins["drip@drip-design"], true);
  // Without one (and no git): the marketplace copy, the cache and installed_plugins.json.
  const home2 = fs.mkdtempSync(path.join(os.tmpdir(), "drip-cc-direct-"));
  const r2 = await claudeCode.install({ pluginRoot, home: home2, env: { PATH: "" }, platform: process.platform, dryRun: false });
  assert.ok(r2.direct && r2.installed);
  const ip = JSON.parse(fs.readFileSync(path.join(home2, ".claude", "plugins", "installed_plugins.json"), "utf8"));
  const rec = ip.plugins["drip@drip-design"][0];
  assert.ok(fs.existsSync(path.join(rec.installPath, ".claude-plugin", "plugin.json")));
  assert.ok(fs.existsSync(path.join(rec.installPath, "mcp", "dist", "drip-mcp.mjs")));
  assert.ok(!fs.existsSync(path.join(rec.installPath, "mcp", "node_modules")), "no node_modules copied");
  assert.ok(fs.existsSync(path.join(home2, ".claude", "plugins", "marketplaces", "drip-design", ".claude-plugin", "marketplace.json")));
  assert.equal((await claudeCode.doctor({ home: home2, env: { PATH: "" }, platform: process.platform })).ok, true);
});

test("untar reads GitHub's archive layout (top folder stripped, pax long names)", () => {
  const block = (name, body, type = "0") => {
    const h = Buffer.alloc(512);
    h.write(name.slice(0, 99), 0);
    h.write(body.length.toString(8).padStart(11, "0"), 124);
    h.write(type, 156);
    const pad = Buffer.alloc(Math.ceil(body.length / 512) * 512);
    Buffer.from(body).copy(pad);
    return Buffer.concat([h, pad]);
  };
  const long = `repo-abc/${"deep/".repeat(30)}file.md`;
  const pax = `${long.length + 7 + String(long.length).length + 1} path=${long}\n`;
  const tar = Buffer.concat([block("pax_global_header", "52 comment=abc\n", "g"), block("repo-abc/SKILL.md", "hello"), block("PaxHeader", pax, "x"), block("ignored", "deep"), Buffer.alloc(1024)]);
  const files = untar(zlib.gzipSync(tar));
  assert.equal(files.get("SKILL.md").toString(), "hello");
  assert.equal(files.get(long.split("/").slice(1).join("/")).toString(), "deep");
});

test("logo audit (ported from svg_audit.py): clean marks pass, near-miss angles, tiny details, live text and off-centre are named", async () => {
  const { auditLogo } = await import("../src/modules/logo/audit.mjs");
  assert.deepEqual(auditLogo('<svg viewBox="0 0 256 256"><path d="M16 16H240V240H16Z"/></svg>'), []);
  const h = auditLogo('<svg viewBox="0 0 256 256"><path d="M10 20L200 22L210 120L20 125Z"/><circle cx="230" cy="230" r="4"/><text>x</text></svg>').join(" | ");
  for (const re of [/live <text>/, /off-centre/, /under 16 units/, /off a clean angle/]) assert.match(h, re);
});
