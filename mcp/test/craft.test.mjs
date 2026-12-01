// Craft checks (core/craftaudit.mjs): the page probe in a real browser on static fixtures (offline, local Chrome),
// the decisions on synthetic numbers, the colour split, the rule data, the new slop rules, and fitcheck_shot / fitcheck_done.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { findChrome } from "../src/core/chrome.mjs";
import { closeBrowser } from "../src/core/browser.mjs";
import { loadConfig } from "../src/core/config.mjs";
import { CRAFT_DEFAULTS, CRAFT_PROBE, colorSplit, craftCapture, craftIssues, craftRules, splitLine } from "../src/core/craftaudit.mjs";
import { toUrl } from "../src/core/serve.mjs";
import { lintText, loadRules } from "../src/modules/fitcheck/lint.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const fixtures = path.join(here, "fixtures", "craft");
const skip = !findChrome({}) && "no Chrome/Edge on this machine";

const RULE_IDS = ["padding-mismatch", "off-scale", "lopsided", "rhythm", "concentric", "accent-overuse", "no-dominant", "too-many-hues", "icon-size", "icon-baseline", "icon-optical", "icon-weight", "icon-family", "measure", "leading", "display-tracking", "target"].map((r) => `craft/${r}`);

test("craft-rules.json: every rule has an id, a severity and a one-line fix", () => {
  const rules = craftRules();
  assert.deepEqual(Object.keys(rules).sort(), [...RULE_IDS].sort());
  for (const r of Object.values(rules)) {
    assert.ok(["error", "warn", "info"].includes(r.severity), r.id);
    assert.ok(r.fix && !r.fix.includes("\n") && r.fix.length < 220, r.id);
  }
  assert.equal(rules["craft/padding-mismatch"].severity, "error");
  assert.equal(Object.values(rules).filter((r) => r.severity === "error").length, 1, "only padding-mismatch stops fitcheck_done");
});

test("CRAFT_PROBE is a self-contained page expression (no template placeholders, balanced)", () => {
  assert.ok(CRAFT_PROBE.startsWith("(") && CRAFT_PROBE.endsWith(")()"));
  assert.ok(!CRAFT_PROBE.includes("${"));
  assert.doesNotThrow(() => new Function(`return ${CRAFT_PROBE}`));
});

// ---- the probe in a real browser ----
const config = loadConfig();
const run = async (file, width = 1440) => craftIssues(await craftCapture(await toUrl(path.join(fixtures, file)), { width, height: 900, config }), config);
const rulesOf = (issues) => [...new Set(issues.map((i) => i.rule))].sort();

test("fixtures in a real browser: each raises exactly its rule, the clean page none", { skip, timeout: 240000 }, async (t) => {
  try {
    await t.test("clean page, desktop and phone: no findings", async () => {
      assert.deepEqual(await run("clean.html"), []);
      assert.deepEqual(await run("clean.html", 375), []);
    });
    await t.test("one card with 24px padding among 20px siblings: craft/padding-mismatch (error)", async () => {
      const issues = await run("padding-mismatch.html");
      assert.deepEqual(rulesOf(issues), ["craft/padding-mismatch"]);
      assert.equal(issues[0].severity, "error");
      assert.match(issues[0].message, /24px.*20px/);
      assert.ok(issues[0].fix);
    });
    await t.test("radius 16 inside 16 with 8px padding: craft/concentric wants 8", async () => {
      const issues = await run("concentric.html");
      assert.deepEqual(rulesOf(issues), ["craft/concentric"]);
      assert.match(issues[0].message, /want 8px/);
      assert.equal(issues[0].css, "border-radius: 8px");
    });
    await t.test("a 25% accent block: craft/accent-overuse, and the split is measured", async () => {
      const raw = await craftCapture(await toUrl(path.join(fixtures, "accent.html")), { width: 1440, height: 900, config });
      assert.deepEqual(rulesOf(craftIssues(raw, config)), ["craft/accent-overuse"]);
      assert.ok(raw.color.accent > 20 && raw.color.accent < 30, `accent ${raw.color.accent}`);
      assert.ok(raw.color.dominant > 65 && raw.color.dominant < 80, `dominant ${raw.color.dominant}`);
      assert.match(splitLine(raw.color), /^dominant [\d.]+% · secondary [\d.]+% · accent [\d.]+%$/);
    });
    await t.test("a play triangle centred by its box: craft/icon-optical with a translate", async () => {
      const issues = await run("icon-optical.html");
      assert.deepEqual(rulesOf(issues), ["craft/icon-optical"]);
      assert.match(issues[0].css, /^transform: translate\(\d/, "shift right, toward the mass");
    });
    await t.test("1.5px and 2px strokes in one row: craft/icon-weight", async () => {
      assert.deepEqual(rulesOf(await run("icon-weight.html")), ["craft/icon-weight"]);
    });
  } finally {
    await closeBrowser();
  }
});

// ---- the decisions, on numbers ----
const probe = (over = {}) => ({ width: 1440, pageW: 1440, pageH: 3000, groups: [], spacing: [], tokens: [], lopsided: [], rhythm: [], radii: [], icons: [], measure: [], leading: [], tracking: [], targets: [], media: [], ...over });
const issues = (p, extra = {}) => craftIssues({ width: p.width, probe: p, optical: [], ...extra }, {});
const member = (sel, v) => ({ sel, pt: v, pr: v, pb: v, pl: v, rg: 0, cg: 0 });

test("craftIssues: sibling padding and the spacing scale", () => {
  const same = { sig: "DIV|card", parent: "div.grid", n: 4, members: [20, 20, 20, 21].map((v, i) => member(`c${i}`, v)) };
  assert.deepEqual(issues(probe({ groups: [same] })), [], "1px is inside the 2px tolerance");
  const bad = { ...same, members: [20, 20, 20, 24].map((v, i) => member(`c${i}`, v)) };
  assert.deepEqual(rulesOf(issues(probe({ groups: [bad] }))), ["craft/padding-mismatch"]);
  const half = { ...same, n: 4, members: [20, 20, 24, 24].map((v, i) => member(`c${i}`, v)) };
  assert.deepEqual(issues(probe({ groups: [half] })), [], "a 50/50 split has no odd one out");
  const gap = { ...same, members: [0, 1, 2, 3].map((i) => ({ ...member(`c${i}`, 20), cg: i === 3 ? 30 : 16 })) };
  assert.match(issues(probe({ groups: [gap] }))[0].message, /column-gap 30px/);
  // spacing: 20% of the values off the 4px scale flags it; a --space token puts a value back on the scale
  const spacing = [[16, 60, "a"], [24, 20, "b"], [13, 10, "c"], [10, 10, "d"]];
  assert.deepEqual(rulesOf(issues(probe({ spacing }))), ["craft/off-scale"]);
  assert.deepEqual(issues(probe({ spacing, tokens: [13, 10] })), []);
  assert.deepEqual(issues(probe({ spacing: [[16, 95, "a"], [13, 5, "c"]] })), [], "5% off the scale is fine");
});

test("craftIssues: lopsided, rhythm, concentric", () => {
  assert.deepEqual(rulesOf(issues(probe({ lopsided: [{ sel: "div.box", pl: 24, pr: 16, icon: false, control: false }] }))), ["craft/lopsided"]);
  assert.deepEqual(issues(probe({ lopsided: [{ sel: "button.b", pl: 16, pr: 20, icon: true, control: true }] })), [], "optical padding on an icon button");
  assert.deepEqual(rulesOf(issues(probe({ rhythm: [{ sel: "section", pt: 96, pb: 48, media: false }] }))), ["craft/rhythm"]);
  assert.deepEqual(issues(probe({ rhythm: [{ sel: "section", pt: 96, pb: 48, media: true }] })), [], "an image bleeding off is a visual reason");
  assert.deepEqual(issues(probe({ rhythm: [{ sel: "section", pt: 96, pb: 80, media: false }] })), [], "17% is inside 25%");
  const c = (r) => probe({ radii: [{ sel: "i", parent: "o", r, R: 20, p: 8 }] });
  assert.deepEqual(issues(c(12)), []);
  assert.deepEqual(issues(c(15)), []);
  assert.deepEqual(rulesOf(issues(c(20))), ["craft/concentric"]);
  assert.deepEqual(rulesOf(issues(c(4))), ["craft/concentric"]);
});

test("craftIssues: icons", () => {
  const icon = (o) => ({ sel: "svg", w: 12, h: 12, cy: 100, labelled: true, iconOnly: false, cap: 11.5, delta: 0, stroke: 0, family: "", sig: "v|f|", rect: {}, ...o });
  assert.deepEqual(issues(probe({ icons: [icon({})] })), []);
  assert.deepEqual(rulesOf(issues(probe({ icons: [icon({ h: 24, w: 24 })] }))), ["craft/icon-size"]);
  assert.deepEqual(rulesOf(issues(probe({ icons: [icon({ h: 8, w: 8 })] }))), ["craft/icon-size"]);
  assert.deepEqual(rulesOf(issues(probe({ icons: [icon({ delta: -2.5 })] }))), ["craft/icon-baseline"]);
  assert.deepEqual(issues(probe({ icons: [icon({ delta: 1.2 })] })), []);
  assert.deepEqual(rulesOf(issues(probe({ icons: [icon({ stroke: 1.5 }), icon({ stroke: 2, sel: "svg2" })] }))), ["craft/icon-weight"]);
  assert.deepEqual(issues(probe({ icons: [icon({ stroke: 1.5 }), icon({ stroke: 1.5 })] })), []);
  assert.deepEqual(issues(probe({ icons: [icon({ stroke: 1.5, cy: 100 }), icon({ stroke: 2, cy: 300 })] })), [], "different rows are not compared");
  assert.deepEqual(rulesOf(issues(probe({ icons: [icon({ family: "lucide" }), icon({ family: "fa" })] }))), ["craft/icon-family"]);
  const sigs = ["a|s|", "a|s|", "b|f|", "b|f|"].map((sig, i) => icon({ sig, cy: i * 50, h: 12 }));
  assert.deepEqual(rulesOf(issues(probe({ icons: sigs }))), ["craft/icon-family"]);
  const optical = issues(probe(), { optical: [{ sel: "svg.play", w: 24, h: 24, dx: -0.1, dy: 0 }] });
  assert.deepEqual(rulesOf(optical), ["craft/icon-optical"]);
  assert.equal(optical[0].css, "transform: translate(2.4px, 0px)");
  assert.deepEqual(issues(probe(), { optical: [{ sel: "x", w: 24, h: 24, dx: 0.05, dy: -0.02 }] }), []);
});

test("craftIssues: measure, leading, display tracking, targets", () => {
  assert.deepEqual(issues(probe({ measure: [{ sel: "p", chars: 60, lines: 4, fs: 17 }] })), []);
  assert.deepEqual(rulesOf(issues(probe({ measure: [{ sel: "p", chars: 110, lines: 4, fs: 17 }] }))), ["craft/measure"]);
  assert.deepEqual(rulesOf(issues(probe({ measure: [{ sel: "p", chars: 30, lines: 5, fs: 17 }] }))), ["craft/measure"]);
  assert.deepEqual(issues(probe({ width: 375, measure: [{ sel: "p", chars: 30, lines: 5, fs: 17 }] })), [], "a phone column is narrow by nature");
  assert.deepEqual(issues(probe({ leading: [{ sel: "p", fs: 16, lh: 1.5, kind: "body" }, { sel: "h1", fs: 64, lh: 1.05, kind: "display" }] })), []);
  assert.deepEqual(rulesOf(issues(probe({ leading: [{ sel: "p", fs: 16, lh: 1.2, kind: "body" }] }))), ["craft/leading"]);
  assert.deepEqual(rulesOf(issues(probe({ leading: [{ sel: "h1", fs: 64, lh: 1.4, kind: "display" }] }))), ["craft/leading"]);
  const tr = issues(probe({ tracking: [{ sel: "h1", fs: 72, ls: 2 }] }));
  assert.deepEqual(rulesOf(tr), ["craft/display-tracking"]);
  assert.equal(tr[0].severity, "info");
  assert.deepEqual(rulesOf(issues(probe({ width: 375, targets: [{ sel: "a.icon", w: 32, h: 32 }] }))), ["craft/target"]);
  assert.deepEqual(issues(probe({ width: 375, targets: [] })), []);
});

// ---- colour proportion ----
const key = (r, g, b) => ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
const hist = (parts) => ({ total: 1000, used: 1000, bins: parts.map(([rgb, n]) => [key(...rgb), n]) });
const WHITE = [250, 250, 250];
const GREY = [120, 120, 124];
const RED = [214, 40, 40];
const BLUE = [40, 90, 220];
const GREEN = [40, 170, 80];
const AMBER = [230, 160, 20];
const PINK = [220, 60, 170];

test("colorSplit: dominant / secondary / accent as a number line", () => {
  const c = colorSplit(hist([[WHITE, 640], [GREY, 270], [RED, 90]]));
  assert.equal(splitLine(c), "dominant 64% · secondary 27% · accent 9%");
  assert.deepEqual(craftIssues({ width: 1440, probe: probe(), optical: [], color: c }, {}), []);
});

test("colorSplit: accent over 12%, no dominant colour, too many hues", () => {
  const over = colorSplit(hist([[WHITE, 700], [GREY, 130], [RED, 170]]));
  assert.deepEqual(rulesOf(craftIssues({ width: 1440, color: over }, {})), ["craft/accent-overuse"]);
  const none = colorSplit(hist([[WHITE, 400], [GREY, 330], [BLUE, 40], [RED, 230]]));
  const found = rulesOf(craftIssues({ width: 1440, color: none }, {}));
  assert.ok(found.includes("craft/no-dominant"), found.join());
  const hues = colorSplit(hist([[WHITE, 700], [RED, 50], [BLUE, 50], [GREEN, 50], [AMBER, 50], [PINK, 50], [GREY, 50]]));
  assert.ok(hues.hues > CRAFT_DEFAULTS.maxHues, `${hues.hues} hue families`);
  assert.ok(rulesOf(craftIssues({ width: 1440, color: hues }, {})).includes("craft/too-many-hues"));
  const two = colorSplit(hist([[WHITE, 800], [BLUE, 60], [[40, 110, 230], 60], [GREY, 80]]));
  assert.equal(two.hues, 1, "two blues are one family");
  assert.deepEqual(craftIssues({ width: 1440, color: { skipped: "photo-led" } }, {}), [], "photo-led pages skip the colour check");
});

test("thresholds come from config.craft", () => {
  const p = probe({ groups: [{ sig: "s", parent: "p", n: 4, members: [20, 20, 20, 24].map((v, i) => member(`c${i}`, v)) }] });
  assert.deepEqual(craftIssues({ width: 1440, probe: p }, { craft: { paddingTol: 6 } }), []);
  assert.equal(craftIssues({ width: 1440, probe: p }, { craft: { paddingTol: 2 } }).length, 1);
});

// ---- the new slop rules ----
test("slop.json: the new rules fire, and skipWhen quiets the ones shadcn/lint covers", () => {
  const rules = loadRules(os.tmpdir());
  const ids = (src, opts) => lintText(src, rules, opts).map((i) => i.id);
  assert.ok(ids('<span class="rounded-full border px-3">New: v2 is here</span>\n<h1>Ship faster</h1>').includes("pill-above-h1"));
  assert.ok(!ids("<h1>Ship faster</h1>").includes("pill-above-h1"));
  const eyebrows = ['<p class="eyebrow">A</p>', '<p class="eyebrow">B</p>', '<p className="eyebrow">C</p>'].join("\n");
  assert.ok(ids(eyebrows).includes("eyebrow-everywhere"));
  assert.ok(!ids('<p class="eyebrow">A</p>').includes("eyebrow-everywhere"), "needs a min count");
  assert.ok(ids('<div class="grid grid-cols-3 gap-6">').includes("three-equal-cards"));
  assert.ok(ids('body { font-family: "Inter", sans-serif; }').includes("inter-only"));
  assert.ok(!ids('body { font-family: "Inter", sans-serif; } h1 { font-family: "Fraunces", serif; }').includes("inter-only"));
  assert.ok(ids('<div class="bg-zinc-900 text-zinc-100 border-zinc-800">').includes("demo-colors-left"));
  assert.ok(ids('<i class="rounded-md"></i><i class="rounded-lg"></i><i class="rounded-2xl"></i>').includes("default-radius-mix"));
  assert.ok(!ids('<i class="rounded-md"></i><i class="rounded-md"></i><i class="rounded-lg"></i>').includes("default-radius-mix"), "two distinct steps are fine");
  const arbitrary = Array(4).fill('<div class="p-[13px]">').join("\n");
  assert.ok(ids(arbitrary).includes("arbitrary-spacing"));
  assert.ok(!ids(arbitrary, { skip: new Set(["shadcn"]) }).includes("arbitrary-spacing"), "shadcn/no-arbitrary-values covers it");
  assert.ok(ids(arbitrary, { skip: new Set(["other"]) }).includes("arbitrary-spacing"));
});

// ---- fitcheck_shot and fitcheck_done through the bundled server ----
test("fitcheck_shot carries the craft numbers; fitcheck_done refuses a craft error until an exception is recorded", { skip, timeout: 240000 }, async () => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), "drip-craft-"));
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "drip-craft-home-"));
  for (const f of fs.readdirSync(fixtures)) fs.copyFileSync(path.join(fixtures, f), path.join(project, f));
  const client = new Client({ name: "craft-test", version: "0" });
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [path.join(here, "..", "dist", "drip-mcp.mjs")], cwd: project, env: { ...process.env, CLAUDE_PROJECT_DIR: project, DRIP_HOME: home } }));
  const call = async (name, args = {}) => {
    const r = await client.callTool({ name, arguments: args }, undefined, { timeout: 150000 });
    return { r, t: r.content.filter((c) => c.type === "text").map((c) => c.text).join("\n") };
  };
  const scores = { hierarchy: 4, layout: 4, type: 4, color: 4, imagery: 4, polish: 4, copy: 4, fidelity: 4 };
  try {
    await call("drip_start", { task: "a small test page" });
    const clean = await call("fitcheck_shot", { url: "clean.html", app: true, numbersOnly: true });
    assert.match(clean.t, /Colour split \(60\/30\/10\): desktop 1440px: dominant [\d.]+% · secondary [\d.]+% · accent [\d.]+%/, "the split is in numbersOnly output");
    assert.doesNotMatch(clean.t, /craft\//);
    const bad = await call("fitcheck_shot", { url: "padding-mismatch.html", app: true, images: "small" });
    assert.match(bad.t, /MEASURED BLOCKERS[\s\S]*craft\/padding-mismatch/);
    const refused = await call("fitcheck_done", { scores, verdict: "pass", fixes: [] });
    assert.equal(refused.r.isError, true);
    assert.match(refused.t, /craft\/padding-mismatch/);
    const kept = await call("fitcheck_done", { scores, verdict: "pass", fixes: [], exceptions: [{ rule: "craft/padding-mismatch", why: "the featured card is meant to be roomier" }] });
    assert.notEqual(kept.r.isError, true, kept.t);
    assert.match(kept.t, /Fit check passed/);
  } finally {
    await client.close();
  }
});

test("slop.json: motion and material rules (transition-layout-props, no-press-feedback, blur-without-reduced-transparency)", () => {
  const rules = loadRules(os.tmpdir());
  const ids = (src) => lintText(src, rules).map((i) => i.id);
  assert.ok(ids(".card { transition: width 0.3s ease; }").includes("transition-layout-props"));
  assert.ok(ids(".a { transition-property: margin-left, opacity; }").includes("transition-layout-props"));
  assert.ok(ids(".a { animation: grow 1s; width: 10px; }").includes("transition-layout-props") === false, "a width elsewhere in the rule is not an animation of it");
  assert.ok(!ids(".card { transition: transform 0.3s, opacity 0.3s; }").includes("transition-layout-props"));
  const hover = ".btn-primary { background: #123; }\n.btn-primary:hover { background: #234; }\n";
  assert.ok(ids(hover).includes("no-press-feedback"));
  assert.ok(!ids(`${hover}.btn-primary:active { transform: scale(0.97); }`).includes("no-press-feedback"), "an :active anywhere in the file satisfies it");
  assert.ok(!ids("p { color: #111; }").includes("no-press-feedback"));
  const blur = ".bar { backdrop-filter: blur(12px); }";
  const found = lintText(blur, rules).find((i) => i.id === "blur-without-reduced-transparency");
  assert.ok(found && /per file/.test(found.message));
  assert.ok(!ids(`${blur}\n@media (prefers-reduced-transparency: reduce) { .bar { backdrop-filter: none; } }`).includes("blur-without-reduced-transparency"));
  assert.ok(!ids(".bar { backdrop-filter: none; }").includes("blur-without-reduced-transparency"));
  for (const id of ["transition-layout-props", "no-press-feedback", "blur-without-reduced-transparency"]) assert.equal(rules.find((r) => r.id === id).severity, "warn");
});
