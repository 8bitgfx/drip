// Logo craft tools: a numbered concept sheet, and a stress test (sizes, light/dark, one colour,
// inverse) with construction hints from the SVG paths (node counts, tiny segments = lumpy curves).
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { imageBlock, textBlock } from "../../core/images.mjs";
import { projectDir } from "../../core/paths.mjs";
import { renderHtml, rendersDir, stamp } from "../../core/render.mjs";
import { blocks, safe } from "../../core/result.mjs";
import { loadFont, outline } from "./outline.mjs";
import { escHtml as esc } from "../../core/util.mjs";
import { STEP_FILES, boardHtml, draftCalligram, inkFrom } from "./calligram.mjs";
import { auditLogo } from "./audit.mjs";
import { anchorBenchmark, fetchLogoSvg, libraryFacets, logoLibrary, searchLogos } from "./library.mjs";
import { criticOn } from "../../core/config.mjs";
import { updateState } from "../../core/state.mjs";


function loadSvg(src) {
  if (/^\s*<svg/i.test(src)) return src;
  const abs = path.resolve(projectDir(), src);
  if (!fs.existsSync(abs)) throw new Error(`SVG not found: ${src}`);
  return fs.readFileSync(abs, "utf8");
}

const fit = (svg) => svg.replace(/<\?xml[^>]*>/, "").replace(/<svg/, '<svg style="width:100%;height:100%;display:block"');
/** One-colour version: dark/saturated paint becomes `ink`, near-white paint becomes `ground` (knockouts stay knockouts). */
const LIGHT = /^(#f{3}|#f{6}|white|#fff[0-9a-f]{3}|#f[0-9a-f]f[0-9a-f]f[0-9a-f])$/i;
const isLight = (c) => {
  if (LIGHT.test(c)) return true;
  const m = c.match(/^#([0-9a-f]{6})$/i);
  if (!m) return false;
  const n = parseInt(m[1], 16);
  return 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255) > 215;
};
const mono = (svg, ink, ground) =>
  svg
    .replace(/<(linear|radial)Gradient[\s\S]*?<\/\1Gradient>/g, "")
    .replace(/(fill|stroke)="(?!none)([^"]*)"/g, (_, attr, c) => `${attr}="${isLight(c.trim()) ? ground : ink}"`)
    .replace(/(fill|stroke)\s*:\s*(?!none)([^;"']+)/g, (_, attr, c) => `${attr}:${isLight(c.trim()) ? ground : ink}`)
    .replace(/currentColor/g, ink)
    // Shapes with no fill at all paint black by default: make that the ink.
    .replace(/<svg([^>]*)>/, (m, a) => (/\sfill=/.test(a) ? m : `<svg${a} fill="${ink}">`));

/** Rough construction stats per path: commands, short segments (lumpiness), coordinate precision. */
export function pathStats(svg) {
  const paths = [...svg.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1]);
  return paths.map((d, i) => {
    const cmds = d.match(/[a-zA-Z]/g) || [];
    const nums = (d.match(/-?\d*\.?\d+(?:e-?\d+)?/g) || []).map(Number);
    let short = 0;
    for (let k = 2; k + 1 < nums.length; k += 2) if (Math.hypot(nums[k] - nums[k - 2], nums[k + 1] - nums[k - 1]) < 1.5) short++;
    const decimals = Math.max(0, ...(d.match(/\.\d+/g) || []).map((x) => x.length - 1));
    const shapes = Math.max(1, cmds.filter((c) => c === "M" || c === "m").length);
    return { path: i + 1, commands: cmds.length, shapes, curves: cmds.filter((c) => /[cCsSqQtTaA]/.test(c)).length, shortSegments: short, decimals };
  });
}

export function register(server, ctx) {
  server.registerTool(
    "logo_outline",
    {
      title: "Outline a wordmark to SVG paths",
      description:
        "Turns text in any open font (Fontsource family name, or a local .ttf/.otf/.woff) into SVG paths, with the font's real metrics (ascender, descender, cap height, x-height, baseline) and per-glyph advances/bounding boxes, " +
        "so you can customise letters and align a mark to the type (e.g. a frame from ascender to baseline). Always outline wordmarks: SVGs in a GitHub <img> can't load fonts. " +
        'Example: logo_outline({ text: "crumb", font: "<the face you chose>", weight: 700, size: 240, letterSpacing: -0.02, out: "brand/wordmark.svg" })',
      inputSchema: {
        text: z.string().min(1).max(40),
        font: z.string().describe("Family name (Fontsource) or a project path to a font file"),
        weight: z.number().int().min(100).max(900).optional(),
        style: z.enum(["normal", "italic"]).optional(),
        size: z.number().min(16).max(2000).optional(),
        letterSpacing: z.number().min(-0.2).max(0.5).optional().describe("In em, e.g. -0.02 for tighter"),
        out: z.string().optional().describe("Project path to save the SVG"),
      },
    },
    safe(async ({ text: str, font, weight = 400, style = "normal", size = 200, letterSpacing = 0, out }) => {
      const f = await loadFont(font, weight, style);
      const o = outline(f, str, { size, letterSpacing });
      let saved = "";
      if (out) {
        const abs = path.resolve(projectDir(), out);
        fs.mkdirSync(path.dirname(abs), { recursive: true });
        fs.writeFileSync(abs, o.svg);
        saved = `Saved ${out}\n`;
      }
      const m = o.metrics;
      const file = path.join(rendersDir("logo"), `outline-${stamp()}.jpg`);
      const png = await renderHtml(
        `<div style="padding:40px;background:#fff"><div style="position:relative;width:${o.width}px;height:${o.height}px">${o.svg}
<div style="position:absolute;left:-30px;right:-30px;top:${m.baselineY}px;border-top:1px solid #e8452c"></div>
${m.xHeight ? `<div style="position:absolute;left:-30px;right:-30px;top:${m.baselineY - m.xHeight}px;border-top:1px dashed #2340ff"></div>` : ""}
${m.capHeight ? `<div style="position:absolute;left:-30px;right:-30px;top:${m.baselineY - m.capHeight}px;border-top:1px dashed #999"></div>` : ""}</div></div>`,
        file,
        { width: Math.min(1800, o.width + 80), height: o.height + 80, format: "jpeg", config: ctx.config() },
      ).catch(() => null);
      return blocks([
        textBlock(
          `${saved}"${str}" in ${f.names.fullName?.en || font} ${weight}: ${o.width}×${o.height}px (size ${size}).\n` +
            `Metrics (px from top): baseline ${m.baselineY} · ascender 0 · cap height ${m.capHeight ?? "?"} (top at ${m.capHeight ? (m.baselineY - m.capHeight).toFixed(1) : "?"}) · x-height ${m.xHeight ?? "?"} (top at ${m.xHeight ? (m.baselineY - m.xHeight).toFixed(1) : "?"}) · descender ${m.descender}\n` +
            `Glyphs: ${o.glyphs.map((g) => `${g.char}@${g.x} w${g.advance}`).join(" · ")}\n` +
            "Now customise like a designer: kern by eye, cut or extend one letter, and make one detail the brand. Then logo_test.\n" +
            `Path data (${o.d.length} chars) is in the saved SVG${out ? "" : " (pass out to save it)"}.`,
        ),
        ...(png ? [imageBlock(png)] : []),
      ]);
    }),
  );

  server.registerTool(
    "logo_library",
    {
      title: "Study shipped logos by how they are built",
      description:
        "1,432 real logos classified by mark type (abstract, combination, pictorial, letterform, wordmark, emblem, mascot, lettermark), technique (negative-space, containment, letter-substitution, ligature, hidden-meaning, modular-repetition, geometric-construction...), industry and mood, from kaankiziltug/logo-design-skill. " +
        "No filters: the counts to filter by. With filters: a study sheet of the matches (each with its subject and a note on why it works) and each one counts as a studied reference for the Book (references: [\"logo:<file>\"]). " +
        "They are their owners' trademarks: study the move (how negative space, a substitution or a ligature carries the idea), never copy, trace or echo a mark. Example: logo_library({ technique: \"negative-space\", mark: \"lettermark\", exemplary: true })",
      inputSchema: {
        query: z.string().optional().describe("Words for the subject or the idea, e.g. 'leaf', 'arrow', 'infinity'"),
        mark: z.string().optional(),
        technique: z.string().optional(),
        industry: z.string().optional(),
        mood: z.string().optional(),
        exemplary: z.boolean().optional().describe("Only the marks the library flags as exemplary"),
        limit: z.number().int().min(1).max(24).optional(),
      },
    },
    safe(async ({ query, mark, technique, industry, mood, exemplary, limit = 12 }) => {
      if (!query && !mark && !technique && !industry && !mood) {
        const f = libraryFacets();
        const top = (list, n = 30) => list.slice(0, n).map(([k, v]) => `${k} ${v}`).join(", ");
        return blocks([textBlock(`Logo library: ${logoLibrary().logos.length} logos.
Mark types: ${top(f.marks)}
Techniques: ${top(f.techniques)}
Industries: ${top(f.industries, 25)}
Moods: ${top(f.moods, 20)}
Filter with any of these (plus query) for a study sheet.`)]);
      }
      const hits = searchLogos({ query, mark, technique, industry, mood, exemplary, limit });
      if (!hits.length) return blocks([textBlock("No logo matches every filter. Drop one, or call logo_library() for the counts.")]);
      const svgs = await Promise.all(hits.map((l) => fetchLogoSvg(l.f).catch(() => "")));
      // As <img> data URIs: a third-party SVG never runs script on the page that shows it.
      const cell = (l, i) => `<figure><div class="art">${svgs[i] ? `<img src="data:image/svg+xml;base64,${Buffer.from(svgs[i]).toString("base64")}">` : "missing"}</div><figcaption><b>${esc(l.b)}</b> · ${esc(l.m)}${l.t ? ` · ${esc(l.t.join(", "))}` : ""}<br><span>${esc(l.note || l.sub || "")}</span></figcaption></figure>`;
      const html = `<style>body{margin:0;padding:24px;background:#ECEBE7;font:13px system-ui;color:#111}.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
figure{margin:0;background:#fff;border-radius:10px;padding:12px;border:1px solid #d9d7d0}.art{height:150px;display:grid;place-items:center}.art img{max-width:88%;max-height:130px}figcaption{margin-top:8px;line-height:1.35}figcaption span{color:#555}</style>
<div class="grid">${hits.map(cell).join("")}</div>`;
      const file = path.join(rendersDir("logo"), `library-${stamp()}.jpg`);
      const png = await renderHtml(html, file, { width: 1200, height: Math.ceil(hits.length / 4) * 262 + 48, format: "jpeg", quality: 86, config: ctx.config() });
      updateState((st) => {
        if (!st.task) return;
        st.task.logoRefs = st.task.logoRefs || [];
        for (const l of hits) if (!st.task.logoRefs.some((r) => r.f === l.f)) st.task.logoRefs.push({ f: l.f, b: l.b, at: new Date().toISOString() });
      });
      return blocks([
        textBlock(
          `${hits.length} logos (study sheet: ${file}):\n${hits.map((l) => `- logo:${l.f} ${l.b} (${l.m}${l.t ? `; ${l.t.join(", ")}` : ""}): ${l.note || l.sub || ""}`).join("\n")}\n` +
            "Name the MOVE each one makes and whether your idea needs it; never borrow a mark's shape. These ids count as studied references for drip_book. They are their owners' trademarks (study only).",
        ),
        imageBlock(png),
      ]);
    }),
  );

  server.registerTool(
    "calligram_draft",
    {
      title: "Draft a calligram (a word inside its object's silhouette)",
      description:
        "Steps 1-4 of a calligram (PEAR drawn inside a pear) from a silhouette SVG and a word: 1 the shape, 2 one band per row of letters, split by AREA so a narrow neck gets a taller band, " +
        "3 the letters placed, 4 each letter warped to fill its compartment (its sides follow the silhouette), plus drafts of 5 (outline to refine) and 6 (ink). Writes <out>/1-shape.svg ... 6-ink.svg and returns the six-step board. " +
        "The silhouette: one closed body shape (id=\"body\", else the largest) plus parts kept as drawn (stem, leaf, handle); no transforms. Then refine 5-refine.svg by hand (junctions, curves, even stroke weight), ink it, logo_test the ink and calligram_board the six steps. drip_guide logo/calligram has the craft.",
      inputSchema: {
        word: z.string().min(1).max(24),
        silhouette: z.string().describe("SVG markup or a project path: the object's outline, drawn first (step 1)"),
        rows: z.array(z.string()).optional().describe('Letters per band, top to bottom (default one letter per band: ["P","E","A","R"]); a long word can pair letters ["CO","FF","EE"]'),
        weights: z.array(z.number().positive()).optional().describe("A share of the area per row (default equal); raise one to give that letter more room"),
        cuts: z.array(z.number().min(0.02).max(0.98)).optional().describe("Explicit band edges as fractions of the height, top to bottom (rows - 1 values); overrides the area split"),
        font: z.string().optional().describe("A heavy display face (Fontsource family or a font file); default Archivo Black"),
        weight: z.number().int().optional(),
        gap: z.number().min(0).max(0.12).optional().describe("Ground between bands, as a share of the height (default 0.03)"),
        out: z.string().optional().describe("Folder for the six step files (default brand/calligram/<word>)"),
      },
    },
    safe(async ({ word, silhouette, rows, weights, cuts, font = "Archivo Black", weight = 400, gap, out }) => {
      const list = rows?.length ? rows : Array.from(word.replace(/\s+/g, ""));
      if (list.join("").replace(/\s+/g, "").toLowerCase() !== word.replace(/\s+/g, "").toLowerCase()) throw new Error(`rows (${list.join(" / ")}) must spell the word "${word}" top to bottom.`);
      const f = await loadFont(font, weight);
      const r = draftCalligram({ svg: loadSvg(silhouette), rows: list, outlineRow: (t) => outline(f, t, { size: 400 }).d, gap, weights, cuts });
      const dir = path.resolve(projectDir(), out || path.join("brand", "calligram", word.toLowerCase().replace(/\W+/g, "-")));
      fs.mkdirSync(dir, { recursive: true });
      for (const [name, svg] of Object.entries(r.files)) fs.writeFileSync(path.join(dir, name), svg);
      const rel = path.relative(projectDir(), dir).split(path.sep).join("/");
      const file = path.join(rendersDir("logo"), `calligram-draft-${stamp()}.jpg`);
      const png = await renderHtml(boardHtml({ title: word.toUpperCase(), subtitle: "Draft: steps 5 and 6 are still the warp, refine them by hand", steps: STEP_FILES.map((n) => r.files[n]) }), file, { width: 1600, height: 2000, format: "jpeg", quality: 86, config: ctx.config() });
      return blocks([
        textBlock(
          `Wrote ${rel}/: ${STEP_FILES.join(", ")}.\nBands (top to bottom): ${r.bands.map((b) => `${b.row} ${b.y0}-${b.y1}`).join(" · ")}. Kept as drawn: ${r.keep} part(s).\n` +
            (r.notes.length ? `Watch:\n- ${r.notes.join("\n- ")}\n` : "") +
            `Steps 5-6 are the raw warp: polylines, uneven weight. Now REFINE ${rel}/5-refine.svg like a letterer: clean Béziers, joins that meet the silhouette, counters that stay open, the same optical stroke in every band, the bottom letter riding the base curve. ` +
            `Every letter must still read top to bottom at 64px. Then write ${rel}/6-ink.svg (or let calligram_board ink it), logo_test it, and calligram_board({ dir: "${rel}", title: "${word.toUpperCase()}" }).`,
        ),
        imageBlock(png),
      ]);
    }),
  );

  server.registerTool(
    "calligram_board",
    {
      title: "The six-step calligram board",
      description:
        "Renders a calligram's process as one board: 1 sketch the shape, 2 separate by letter count, 3 place the letters, 4 fill each compartment, 5 refine the outline, 6 ink the final form, in two columns with arrows, title and subtitle on top. " +
        "Reads <dir>/1-shape.svg ... 6-ink.svg (from calligram_draft, with your refined 5 and 6); a missing 6 is inked from 5. Saves a JPG for the hand-off.",
      inputSchema: {
        dir: z.string().describe("The folder calligram_draft wrote"),
        title: z.string(),
        subtitle: z.string().optional().describe('Default: "Six steps from silhouette to inked letterforms"'),
        captions: z.array(z.string()).length(6).optional(),
        out: z.string().optional().describe("Project path for the board image (default <dir>/board.jpg)"),
      },
    },
    safe(async ({ dir, title, subtitle = "Six steps from silhouette to inked letterforms", captions, out }) => {
      const abs = path.resolve(projectDir(), dir);
      const read = (n) => (fs.existsSync(path.join(abs, n)) ? fs.readFileSync(path.join(abs, n), "utf8") : null);
      const steps = STEP_FILES.map(read);
      if (!steps[4] && !steps[5]) throw new Error(`No 5-refine.svg or 6-ink.svg in ${dir}: run calligram_draft first.`);
      if (!steps[5]) {
        steps[5] = inkFrom(steps[4]);
        fs.writeFileSync(path.join(abs, STEP_FILES[5]), steps[5]);
      }
      const missing = STEP_FILES.filter((_, i) => !steps[i]);
      const file = path.resolve(projectDir(), out || path.join(dir, "board.jpg"));
      const png = await renderHtml(boardHtml({ title, subtitle, steps: steps.map((s) => s || ""), captions }), file, { width: 1600, height: 2000, format: "jpeg", quality: 90, config: ctx.config() });
      return blocks([
        textBlock(`Board saved: ${path.relative(projectDir(), file)}${missing.length ? ` (missing: ${missing.join(", ")})` : ""}. Judge step 6 at 64px: every letter reads, the object reads, one weight.${criticOn(ctx.config()) ? ` critic_prepare({ kind: "logo", targets: ["${path.relative(projectDir(), file).split(path.sep).join("/")}"] }).` : ""}`),
        imageBlock(png),
      ]);
    }),
  );

  server.registerTool(
    "logo_sheet",
    {
      title: "Concept sheet for logo ideas",
      description:
        "Render 4-24 logo concepts (SVG strings or .svg files) numbered on one sheet, each large on light, on dark, and tiny (32px), so you can compare ideas side by side. " +
        "Saves the sheet as a file. Sketch many rough ideas first; refine only the winners. " +
        'Example: logo_sheet({ title: "Crumb bakery", concepts: [{ name: "Bitten C", svg: "<svg viewBox=\'0 0 100 100\'>…</svg>" }, { name: "Loaf stack", svg: "brand/concepts/loaf.svg" }] })',
      inputSchema: {
        title: z.string(),
        concepts: z.array(z.object({ name: z.string(), svg: z.string().describe("SVG markup or a project path to an .svg") })).min(2).max(24),
        dark: z.string().optional().describe("Dark ground colour (default #111111)"),
      },
    },
    safe(async ({ title, concepts, dark = "#111111" }) => {
      const svgs = concepts.map((c) => ({ ...c, markup: loadSvg(c.svg) }));
      const cols = svgs.length <= 6 ? 3 : 4;
      const cell = (c, i) => `<figure>
  <div class="big light">${fit(c.markup)}</div>
  <div class="row"><div class="small dark">${fit(c.markup)}</div><div class="s64">${fit(c.markup)}</div><div class="tiny">${fit(c.markup)}</div><div class="s16">${fit(c.markup)}</div><div class="tiny">${fit(mono(c.markup, "#111", "#fff"))}</div></div>
  <figcaption><b>${i + 1}</b> ${esc(c.name)}</figcaption></figure>`;
      const html = `<style>body{font:14px system-ui;background:#ECEBE7;color:#111;margin:0;padding:28px}h1{font:600 20px system-ui;margin:0 0 18px}
.grid{display:grid;grid-template-columns:repeat(${cols},1fr);gap:18px}figure{margin:0;background:#fff;border-radius:12px;padding:14px;border:1px solid #d9d7d0}
.big{height:220px;display:grid;place-items:center;padding:24px}.light{background:#fff}.row{display:flex;gap:10px;align-items:center;margin-top:10px}
.small{width:96px;height:96px;padding:12px;border-radius:10px;background:${dark}}.s64{width:64px;height:64px}.tiny{width:32px;height:32px}.s16{width:16px;height:16px}figcaption{margin-top:10px}figcaption b{display:inline-block;min-width:22px;background:#111;color:#fff;border-radius:6px;text-align:center;margin-right:6px}</style>
<h1>${esc(title)} — ${svgs.length} concepts</h1><div class="grid">${svgs.map(cell).join("")}</div>`;
      const rows = Math.ceil(svgs.length / cols);
      const file = path.join(rendersDir("logo"), `sheet-${stamp()}.jpg`);
      const png = await renderHtml(html, file, { width: cols * 330 + 60, height: rows * 400 + 90, format: "jpeg", quality: 88, config: ctx.config() });
      return blocks([
        textBlock(`Concept sheet saved: ${file}\nJudge ideas first (one clear thought each, no clichés), then ${criticOn(ctx.config()) ? `have the critic rank them: critic_prepare({ kind: "logo", targets: ["${file.replace(/\\/g, "/")}"] })` : "rank them yourself"}. Refine only the top 2-3, then logo_test each.`),
        imageBlock(png),
      ]);
    }),
  );

  server.registerTool(
    "logo_test",
    {
      title: "Stress-test a logo",
      description:
        "Render one logo (SVG markup or file) at 16, 24, 32, 64, 128 and 512px, on light and dark, in one colour and inverted, on a photo-like busy ground, plus construction stats " +
        "(path count, curve commands, tiny segments that make curves lumpy, coordinate precision). Fix what fails, then test again.",
      inputSchema: { svg: z.string(), name: z.string().optional(), dark: z.string().optional() },
    },
    safe(async ({ svg: src, name = "logo", dark = "#111111" }) => {
      const svg = loadSvg(src);
      const sizes = [16, 24, 32, 64, 128];
      const strip = (bg, s) => `<div class="strip" style="background:${bg}">${sizes.map((n) => `<div style="width:${n}px;height:${n}px">${fit(s)}</div>`).join("")}</div>`;
      const html = `<style>body{margin:0;padding:24px;font:13px system-ui;background:#ECEBE7}.top{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.hero{height:520px;border-radius:12px;display:grid;place-items:center;padding:60px}.strip{display:flex;gap:22px;align-items:flex-end;padding:18px;border-radius:12px;margin-top:14px}
.label{margin:14px 0 0;color:#555}</style>
<div class="top"><div class="hero" style="background:#fff">${fit(svg)}</div><div class="hero" style="background:${dark}">${fit(svg)}</div></div>
<p class="label">Sizes 16 / 24 / 32 / 64 / 128 — light, dark, one colour, inverse, busy ground</p>
${strip("#fff", svg)}${strip(dark, svg)}${strip("#fff", mono(svg, "#111", "#fff"))}${strip("#111", mono(svg, "#fff", "#111"))}
${strip("repeating-linear-gradient(45deg,#c9b8a0 0 14px,#7d8f7a 14px 28px,#e7e1d3 28px 42px)", svg)}`;
      const file = path.join(rendersDir("logo"), `test-${name.replace(/\W+/g, "-")}-${stamp()}.jpg`);
      const png = await renderHtml(html, file, { width: 1140, height: 1340, format: "jpeg", quality: 88, config: ctx.config() });
      const stats = pathStats(svg);
      const anchors = stats.reduce((n, p) => n + p.commands, 0);
      const vb = (svg.match(/viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/) || []).slice(1).map(Number);
      const bench = anchors ? anchorBenchmark(anchors, vb.length !== 2 || Math.abs(vb[0] / vb[1] - 1) < 0.25) : "";
      const hints = [];
      for (const s of stats) {
        if (s.shortSegments > 4) hints.push(`path ${s.path}: ${s.shortSegments} tiny segments; curves will look lumpy. Redraw with fewer, longer Béziers.`);
        if (s.commands / s.shapes > 45) hints.push(`path ${s.path}: ~${Math.round(s.commands / s.shapes)} commands per shape; shapes this complex rarely survive 32px. Simplify.`);
        if (s.decimals > 3) hints.push(`path ${s.path}: ${s.decimals}-decimal coordinates; round to 1-2 decimals (traced/noisy geometry).`);
      }
      for (const h of auditLogo(svg)) hints.push(h);
      return blocks([
        textBlock(
          `Saved ${file}\nPaths: ${stats.length} · ${stats.map((s) => `#${s.path} ${s.commands} cmds/${s.curves} curves`).join(" · ") || "none (text or shapes only)"}\n` +
            (hints.length ? `Construction hints:\n- ${hints.join("\n- ")}\n` : "Construction: no obvious path problems.\n") +
            (bench ? `Against 1,432 shipped logos: ${bench}\n` : "") +
            `Check: does it read at 16-32px? Same weight on dark (optically lighter there)? Survive one colour?${criticOn(ctx.config()) ? " Then critic_prepare({ kind: 'logo', targets: [this file] })." : ""}`,
        ),
        imageBlock(png),
      ]);
    }),
  );

  server.registerTool(
    "logo_export",
    {
      title: "Favicons and app icons from the logo",
      description:
        "Writes the icon set a site needs from one SVG mark: favicon.svg (copy), favicon.ico (16/32/48), apple-touch-icon.png (180, on a solid ground), icon-192.png and icon-512.png (PWA), " +
        "plus the <link> tags to paste. Use the simplified mark (no wordmark) for small sizes. Example: logo_export({ svg: \"brand/mark.svg\", out: \"public\", ground: \"#F3EFE6\" })",
      inputSchema: {
        svg: z.string().describe("SVG markup or a project path to the mark"),
        out: z.string().optional().describe("Project folder (default public)"),
        ground: z.string().optional().describe("Background for the apple-touch icon (iOS fills transparency with black). Default #ffffff"),
        padding: z.number().min(0).max(0.3).optional().describe("Inner padding as a share of the icon (default 0.08; apple-touch uses 0.14)"),
      },
    },
    safe(async ({ svg: src, out = "public", ground = "#ffffff", padding = 0.08 }) => {
      const { rasterSizes } = await import("../../core/imaging.mjs");
      const svg = loadSvg(src);
      const buf = Buffer.from(svg);
      const dir = path.resolve(projectDir(), out);
      fs.mkdirSync(dir, { recursive: true });
      const [p16, p32, p48, p192, p512] = await rasterSizes(buf, [16, 32, 48, 192, 512], { padding, config: ctx.config() });
      const [apple] = await rasterSizes(buf, [180], { padding: 0.14, bg: ground, config: ctx.config() });
      // ICO: a header, one directory entry per size, then the PNGs as they are (supported since Vista).
      const pngs = [[16, p16], [32, p32], [48, p48]];
      const head = Buffer.alloc(6 + 16 * pngs.length);
      head.writeUInt16LE(0, 0);
      head.writeUInt16LE(1, 2);
      head.writeUInt16LE(pngs.length, 4);
      let offset = head.length;
      pngs.forEach(([s, b], i) => {
        const e = 6 + i * 16;
        head.writeUInt8(s, e);
        head.writeUInt8(s, e + 1);
        head.writeUInt16LE(1, e + 4);
        head.writeUInt16LE(32, e + 6);
        head.writeUInt32LE(b.length, e + 8);
        head.writeUInt32LE(offset, e + 12);
        offset += b.length;
      });
      const files = {
        "favicon.svg": Buffer.from(svg),
        "favicon.ico": Buffer.concat([head, ...pngs.map(([, b]) => b)]),
        "apple-touch-icon.png": apple,
        "icon-192.png": p192,
        "icon-512.png": p512,
      };
      for (const [n, b] of Object.entries(files)) fs.writeFileSync(path.join(dir, n), b);
      const base = out.replace(/\\/g, "/").replace(/^public\/?/, "");
      const href = (n) => `/${base ? `${base}/` : ""}${n}`;
      const sheet = await renderHtml(
        `<div style="display:flex;gap:28px;align-items:end;padding:28px;background:#ECEBE7;font:13px system-ui">${[16, 32, 48].map((s) => `<img src="data:image/png;base64,${pngs.find(([n]) => n === s)[1].toString("base64")}" width="${s}" height="${s}">`).join("")}<img src="data:image/png;base64,${apple.toString("base64")}" width="90" height="90" style="border-radius:20px"><img src="data:image/png;base64,${p192.toString("base64")}" width="96" height="96"></div>`,
        path.join(rendersDir("logo"), `icons-${stamp()}.png`),
        { width: 520, height: 170, config: ctx.config() },
      );
      return blocks([
        textBlock(
          `Wrote ${Object.keys(files).map((n) => `${out}/${n}`).join(", ")}.\nPaste into <head>:\n` +
            `<link rel="icon" href="${href("favicon.ico")}" sizes="32x32">\n<link rel="icon" href="${href("favicon.svg")}" type="image/svg+xml">\n<link rel="apple-touch-icon" href="${href("apple-touch-icon.png")}">\n` +
            `Web manifest icons: ${href("icon-192.png")} (192x192), ${href("icon-512.png")} (512x512).\nCheck the 16px one: if it is mush, export a simpler mark for small sizes.`,
        ),
        imageBlock(sheet, "image/png"),
      ]);
    }),
  );
}
