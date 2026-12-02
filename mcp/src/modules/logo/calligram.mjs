// Calligrams: a word drawn inside the silhouette of what it names (PEAR inside a pear). The six-step method:
//   1 sketch the shape, 2 separate it into one band per letter (by area, so the narrow neck gets a taller band),
//   3 place the letters, 4 fill each compartment (each letter warped so its sides follow the silhouette),
//   5 refine the outline (by hand: junctions, curves, stroke weight), 6 ink the final form.
// draftCalligram does 1-4 and drafts 5-6 from the warp; the designer refines 5 and the board shows all six.
import { bbox, densify, flatten, parsePath, polyArea, shapeToD, spanAt, toD } from "../../core/svgpath.mjs";

export const STEP_CAPTIONS = ["Sketch out the shape", "Separate by letter count", "Place the letters", "Fill each compartment", "Refine the outline", "Ink the final form"];
export const STEP_FILES = ["1-shape.svg", "2-bands.svg", "3-letters.svg", "4-compartments.svg", "5-refine.svg", "6-ink.svg"];

const attrs = (s) => Object.fromEntries([...s.matchAll(/([\w:-]+)\s*=\s*"([^"]*)"/g)].map((m) => [m[1], m[2]]));

/** The silhouette: the body (id/data-role "body", else the largest shape) and the parts kept as drawn (stem, leaf). */
export function readSilhouette(svg) {
  const vb = (svg.match(/viewBox="([^"]+)"/) || [])[1];
  if (/\stransform=/.test(svg)) throw new Error("The silhouette has transforms: bake them into the path data (flatten the SVG) first.");
  const shapes = [...svg.matchAll(/<(path|circle|ellipse|rect)\b([^>]*?)\/?>/g)].map((m) => {
    const a = attrs(m[2]);
    const d = m[1] === "path" ? a.d : shapeToD(m[1], a);
    const polys = flatten(parsePath(d || ""), 16);
    return { tag: m[1], a, d, polys, area: Math.abs(polys.reduce((s, q) => s + polyArea(q), 0)) };
  }).filter((s) => s.d && s.polys.length);
  if (!shapes.length) throw new Error("No shapes in the silhouette SVG (paths, circles, ellipses or rects).");
  const marked = shapes.find((s) => s.a.id === "body" || s.a["data-role"] === "body");
  const body = marked || shapes.reduce((a, b) => (b.area > a.area ? b : a));
  const keep = shapes.filter((s) => s !== body);
  const box = bbox(body.polys);
  return { viewBox: vb || `${box.x1} ${box.y1} ${box.w} ${box.h}`, body, keep, box };
}

/** Band edges top to bottom: equal shares of the body's AREA per row (weights scale a row's share); cuts (0-1 of the height) override. */
export function splitBands(polys, n, { weights, cuts, gap = 0.03 } = {}) {
  const box = bbox(polys);
  let edges;
  if (cuts?.length === n - 1) edges = [box.y1, ...cuts.map((c) => box.y1 + c * box.h), box.y2];
  else {
    const N = 800;
    const cum = [0];
    for (let i = 1; i <= N; i++) {
      const y = box.y1 + ((i - 0.5) / N) * box.h;
      const s = spanAt(polys, y);
      cum.push(cum[i - 1] + (s ? s[1] - s[0] : 0));
    }
    const w = weights?.length === n ? weights : Array(n).fill(1);
    const sum = w.reduce((a, b) => a + b, 0);
    edges = [box.y1];
    let acc = 0;
    for (let k = 0; k < n - 1; k++) {
      acc += w[k] / sum;
      const target = acc * cum[N];
      const i = cum.findIndex((c) => c >= target);
      edges.push(box.y1 + (i / N) * box.h);
    }
    edges.push(box.y2);
  }
  const g = (gap * box.h) / 2;
  return edges.slice(0, -1).map((top, k) => ({ y0: top + (k ? g : 0), y1: edges[k + 1] - (k < n - 1 ? g : 0) }));
}

/** Map a row's glyph outlines into its band: rows top to bottom, each glyph side pushed out to the silhouette's edge. */
function warpInto(glyphPolys, gbox, band, body, inset) {
  const eps = (band.y1 - band.y0) * 0.002;
  return glyphPolys.map((q) =>
    densify(q, Math.max(gbox.w, gbox.h) / 60).map(([x, y]) => {
      const t = (y - gbox.y1) / gbox.h;
      const Y = Math.min(band.y1 - eps, Math.max(band.y0 + eps, band.y0 + t * (band.y1 - band.y0)));
      const s = spanAt(body, Y) || spanAt(body, (band.y0 + band.y1) / 2) || [0, 0];
      const u = (x - gbox.x1) / gbox.w;
      return [s[0] + inset + u * (s[1] - s[0] - 2 * inset), Y];
    }),
  );
}

/** Uniformly scaled into the band's middle: step 3, before the letters stretch. */
function placeInto(glyphPolys, gbox, band, body) {
  const mid = (band.y0 + band.y1) / 2;
  const s = spanAt(body, mid) || [0, 0];
  const k = Math.min(((band.y1 - band.y0) * 0.86) / gbox.h, ((s[1] - s[0]) * 0.86) / gbox.w);
  const cx = (s[0] + s[1]) / 2;
  return glyphPolys.map((q) => q.map(([x, y]) => [cx + (x - (gbox.x1 + gbox.w / 2)) * k, mid + (y - (gbox.y1 + gbox.h / 2)) * k]));
}

/**
 * Draft a calligram. `outlineRow(text)` returns the row's glyph outline as path data (the tool passes the font's).
 * Returns { files: { name: svg }, bands, rows, notes }.
 */
export function draftCalligram({ svg, rows, outlineRow, gap = 0.03, weights, cuts, inset = 0 }) {
  const sil = readSilhouette(svg);
  const body = sil.body.polys;
  const bands = splitBands(body, rows.length, { weights, cuts, gap });
  const sw = +(sil.box.w / 170).toFixed(2);
  const thin = +(sw * 0.6).toFixed(2);
  const placed = [];
  const warped = [];
  const notes = [];
  rows.forEach((text, k) => {
    const polys = flatten(parsePath(outlineRow(text)), 10);
    const gbox = bbox(polys);
    placed.push(toD(placeInto(polys, gbox, bands[k], body)));
    warped.push(toD(warpInto(polys, gbox, bands[k], body, inset), 1));
    // How far the warp pushes this row: a band twice as wide at one end as the other makes strokes swell.
    const ws = [0.1, 0.5, 0.9].map((f) => spanAt(body, bands[k].y0 + f * (bands[k].y1 - bands[k].y0))).filter(Boolean).map((s) => s[1] - s[0]);
    const swing = Math.max(...ws) / Math.max(1, Math.min(...ws));
    const aspect = (Math.max(...ws) / (bands[k].y1 - bands[k].y0)) / (gbox.w / gbox.h);
    if (swing > 1.7) notes.push(`"${text}": its band is ${swing.toFixed(1)}x wider at one end, so its strokes swell there. In step 5 thin the wide end by eye.`);
    if (aspect > 2.4) notes.push(`"${text}": stretched to ${aspect.toFixed(1)}x its natural width. Widen the letter's own shapes (bigger counters, longer bars) rather than stretching strokes.`);
    if (aspect < 0.45) notes.push(`"${text}": squeezed to ${aspect.toFixed(2)}x its width. Give it a taller band (weights) or split the row.`);
  });
  const keepD = sil.keep.map((s) => s.d);
  const doc = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${sil.viewBox}">${inner}</svg>`;
  const stroke = (d, w = sw, c = "#111111") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const fill = (d) => `<path d="${d}" fill="#111111"/>`;
  const bodyD = sil.body.d;
  const lines = bands.slice(1).map((b, k) => {
    const y = (bands[k].y1 + b.y0) / 2;
    return `<line x1="${sil.box.x1 - 2}" y1="${y.toFixed(1)}" x2="${sil.box.x2 + 2}" y2="${y.toFixed(1)}" stroke="#111111" stroke-width="${thin}"/>`;
  }).join("");
  const files = {
    [STEP_FILES[0]]: doc(stroke(bodyD) + keepD.map((d) => stroke(d)).join("")),
    [STEP_FILES[1]]: doc(`<defs><clipPath id="body"><path d="${bodyD}"/></clipPath></defs>${stroke(bodyD)}${keepD.map((d) => stroke(d)).join("")}<g clip-path="url(#body)">${lines}</g>`),
    [STEP_FILES[2]]: doc(stroke(bodyD, thin, "#B9B4A8") + keepD.map((d) => stroke(d, thin, "#B9B4A8")).join("") + placed.map(fill).join("")),
    [STEP_FILES[3]]: doc(stroke(bodyD) + keepD.map((d) => stroke(d)).join("") + warped.map((d) => stroke(d, thin)).join("")),
    [STEP_FILES[4]]: doc(keepD.map((d) => stroke(d, thin)).join("") + warped.map((d) => stroke(d, thin)).join("")),
    [STEP_FILES[5]]: doc(keepD.map(fill).join("") + warped.map(fill).join("")),
  };
  return { files, bands: bands.map((b, k) => ({ row: rows[k], y0: +b.y0.toFixed(1), y1: +b.y1.toFixed(1) })), rows, notes, viewBox: sil.viewBox, keep: sil.keep.length };
}

/** Step 6 from a refined step 5: outlines become filled ink. */
export const inkFrom = (svg) => svg.replace(/fill="none"/g, 'fill="#111111"').replace(/\sstroke="[^"]*"/g, "").replace(/\sstroke-width="[^"]*"/g, "");

/** The six-step board as HTML (two columns, arrows across and down-left, captions under each step). */
export function boardHtml({ title, subtitle, steps, captions = STEP_CAPTIONS, ground = "#F4F1EA", ink = "#111111" }) {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const fit = (s) => s.replace(/<\?xml[^>]*>/, "").replace(/<svg/, '<svg style="width:100%;height:100%;display:block" preserveAspectRatio="xMidYMid meet"');
  const cell = (i) => `<figure><div class="art">${steps[i] ? fit(steps[i]) : ""}</div><figcaption>${i + 1}. ${esc(captions[i] || "")}</figcaption></figure>`;
  const right = `<div class="arrow"><svg viewBox="0 0 100 20"><path d="M2 10H92M80 3l12 7-12 7" fill="none" stroke="${ink}" stroke-width="3"/></svg></div>`;
  const down = `<div class="down"><svg viewBox="0 0 100 64"><path d="M98 2L6 58M8 40l-2 18 18-2" fill="none" stroke="${ink}" stroke-width="3"/></svg></div>`;
  const rows = [];
  for (let r = 0; r < Math.ceil(steps.length / 2); r++) {
    rows.push(`<div class="row">${cell(2 * r)}${steps[2 * r + 1] !== undefined ? right + cell(2 * r + 1) : ""}</div>`);
    if (2 * r + 2 < steps.length) rows.push(down);
  }
  return `<style>body{margin:0;background:${ground};color:${ink};font-family:"Helvetica Neue",Arial,system-ui,sans-serif}
.page{padding:64px 112px 72px}h1{font-size:88px;font-weight:800;letter-spacing:.04em;text-align:center;margin:0}
.sub{text-align:center;color:#6d6a63;font-size:24px;margin:14px 0 30px}hr{border:0;border-top:1px solid #d9d4c8;margin:0 0 40px}
.row{display:grid;grid-template-columns:1fr 120px 1fr;align-items:center}figure{margin:0;text-align:center}
.art{height:430px;display:grid;place-items:center;padding:0 40px}figcaption{font-weight:700;font-size:24px;margin-top:22px}
.arrow{padding:0 10px;margin-top:-50px}.down{width:110px;margin:6px auto 6px calc(50% - 160px)}</style>
<div class="page"><h1>${esc(title)}</h1>${subtitle ? `<p class="sub">${esc(subtitle)}</p>` : ""}<hr>${rows.join("")}</div>`;
}
