// art_sheet: the labelled contact sheet. Every SVG gets one row: its name, then a panel per ground (light, dark),
// each panel holding the art at every requested size. Sizes of 4 or less are scales of the base width (1 = full,
// 0.25 = a quarter); larger sizes are pixels (an icon at 16, 24, 32). The layout is computed, so the image size is known.
import fs from "node:fs";
import path from "node:path";
import { escHtml as esc } from "../../core/util.mjs";

export const BASE_WIDTH = 420; // one full-size tile
const PAD = 24;
const GAP = 16;
const LABEL_W = 180;
const ROW_GAP = 2;
const INK = { light: "#111111", dark: "#f3f1ec" };
const GROUND = { light: "#ffffff", dark: "#17181b" };

/** The SVG text of a sheet entry: inline markup, or a file path (relative to `root`). */
export function loadSvgText(src, root) {
  if (/^\s*(<\?xml|<svg)/i.test(src)) return src;
  const abs = path.resolve(root, src);
  if (!fs.existsSync(abs)) throw new Error(`SVG not found: ${src}`);
  return fs.readFileSync(abs, "utf8");
}

/** Width / height of the art from its viewBox (or its width and height attributes); 1 when unknown. */
export function aspectOf(svg) {
  const tag = (String(svg).match(/<svg\b[^>]*>/i) || [""])[0];
  const vb = (tag.match(/viewBox\s*=\s*["']([^"']+)["']/i) || [])[1];
  const v = String(vb || "").split(/[\s,]+/).map(Number);
  if (v.length === 4 && v[2] > 0 && v[3] > 0) return v[2] / v[3];
  const [w, h] = ["width", "height"].map((k) => parseFloat((tag.match(new RegExp(`\\b${k}\\s*=\\s*["']([\\d.]+)`, "i")) || [])[1]));
  return w > 0 && h > 0 ? w / h : 1;
}

/** Tile pixel sizes for one SVG at the given sizes. */
export function tileSizes(aspect, sizes, base = BASE_WIDTH) {
  return sizes.map((s) => {
    if (s > 4) return aspect >= 1 ? { w: Math.round(s), h: Math.max(1, Math.round(s / aspect)), px: true, label: `${s}px` } : { w: Math.max(1, Math.round(s * aspect)), h: Math.round(s), px: true, label: `${s}px` };
    const w = Math.max(1, Math.round(base * s));
    return { w, h: Math.max(1, Math.round(w / aspect)), px: false, label: `${Math.round(s * 100)}%` };
  });
}

/** Strip what must not render or clash: scripts, the xml prolog, doctype and comments. Makes the SVG fill its tile. */
function clean(svg, w, h) {
  return String(svg)
    .replace(/<\?xml[^>]*\?>/g, "")
    .replace(/<!DOCTYPE[^>]*>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<svg\b([^>]*)>/i, (m, a) => `<svg${a.replace(/\s(width|height)\s*=\s*("[^"]*"|'[^']*')/gi, "")} width="${w}" height="${h}" style="display:block">`);
}

/**
 * Build the sheet. items: [{ name, svg }]. opts: { sizes, grounds, fill, base }.
 * Returns { html, width, height, rows }.
 */
export function buildSheet(items, { sizes = [1, 0.25], grounds = ["light", "dark"], fill = false, base = BASE_WIDTH } = {}) {
  const gs = grounds.filter((g) => GROUND[g]);
  const grs = gs.length ? gs : ["light"];
  const rows = items.map((it, i) => {
    const tiles = tileSizes(aspectOf(it.svg), sizes, base);
    const panelW = PAD * 2 + tiles.reduce((s, t) => s + t.w, 0) + GAP * (tiles.length - 1);
    const rowH = PAD * 2 + 18 + Math.max(...tiles.map((t) => t.h)); // 18px for the size captions under the tiles
    return { it, i, tiles, panelW, rowH };
  });
  const width = Math.max(...rows.map((r) => LABEL_W + grs.length * r.panelW));
  const height = rows.reduce((s, r) => s + r.rowH, 0) + ROW_GAP * (rows.length - 1);
  const cell = (r, g) => `<div class="panel ${g}" style="width:${r.panelW}px;height:${r.rowH}px">${r.tiles
    .map((t) => `<figure style="width:${t.w}px"><div class="tile" style="width:${t.w}px;height:${t.h}px">${clean(r.it.svg, t.w, t.h)}</div><figcaption>${esc(t.label)}</figcaption></figure>`)
    .join("")}</div>`;
  const html = `<style>
*{box-sizing:border-box}body{margin:0;background:#ecebe7;font:12px/1 system-ui,sans-serif;color:#111;width:${width}px}
.sheet{display:flex;flex-direction:column;gap:${ROW_GAP}px;width:${width}px}
.row{display:flex;align-items:stretch}.label{width:${LABEL_W}px;padding:${PAD}px 16px;background:#ecebe7;font-weight:600;font-size:13px;overflow:hidden;word-break:break-all}
.label b{display:inline-block;min-width:22px;background:#111;color:#fff;border-radius:6px;text-align:center;margin-right:6px;padding:3px 0}
.panel{display:flex;gap:${GAP}px;padding:${PAD}px;align-items:flex-end}.panel.light{background:${GROUND.light};color:${INK.light}}.panel.dark{background:${GROUND.dark};color:${INK.dark}}
figure{margin:0;display:flex;flex-direction:column;gap:6px;align-items:flex-start}figcaption{height:12px;font-size:10px;opacity:.55}
.tile{overflow:hidden;line-height:0}${fill ? ".tile svg{fill:currentColor}" : ""}
</style><div class="sheet">${rows.map((r) => `<div class="row"><div class="label"><b>${r.i + 1}</b>${esc(r.it.name)}</div>${grs.map((g) => cell(r, g)).join("")}</div>`).join("")}</div>`;
  return { html, width, height, rows: rows.length };
}
