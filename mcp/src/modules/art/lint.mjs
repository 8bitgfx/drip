// art_lint: static checks for a drawn SVG (illustration or icon). Pure functions over the SVG text, no browser.
// Parses the markup with a small tolerant tokenizer (tags, attributes, a group stack), so it needs no dependency.

/** Style families: how many distinct flat colours the art may use, and whether filters are part of the look. */
export const FAMILIES = {
  "flat-geometric": { max: 9, filter: false, note: "white ground, 5-6 flat colours, grey line work" },
  "cut-paper": { max: 4, filter: false, note: "3 colours plus the paper" },
  "swirl-line": { max: 6, filter: false, note: "ink, a few flat blobs, the ground" },
  risograph: { max: 5, filter: true, note: "2-3 spot inks, paper, grain" },
  matisse: { max: 6, filter: false, note: "4 saturated colours, ground, ink" },
  isometric: { max: 14, filter: false, note: "3 tones per face from one palette" },
  "mid-century": { max: 7, filter: false, note: "limited warm palette" },
  editorial: { max: 3, filter: false, note: "2 colours plus the ground" },
  icon: { max: 3, filter: false, note: "currentColor and at most one tone" },
};

export const LAYER_IDS = ["bg", "rhythm", "ground", "figures", "props", "fg"];
const SHAPES = new Set(["path", "rect", "circle", "ellipse", "line", "polygon", "polyline"]);
const NONCOLOR = /^(none|transparent|currentcolor|inherit|context-fill|context-stroke)$/i;
const NAMED = { white: "#ffffff", black: "#000000", red: "#ff0000", blue: "#0000ff", green: "#008000", yellow: "#ffff00", gray: "#808080", grey: "#808080", orange: "#ffa500", pink: "#ffc0cb", purple: "#800080" };

// ---- colour ----
export function normColor(c) {
  const s = String(c || "").trim().toLowerCase();
  if (!s || NONCOLOR.test(s) || s.startsWith("url(")) return null;
  let m = s.match(/^#([0-9a-f]{3,4})$/);
  if (m) return "#" + [...m[1].slice(0, 3)].map((x) => x + x).join("");
  m = s.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/);
  if (m) return "#" + m[1];
  m = s.match(/^rgba?\(\s*([\d.]+%?)[ ,]+([\d.]+%?)[ ,]+([\d.]+%?)/);
  if (m) {
    const v = [m[1], m[2], m[3]].map((x) => Math.max(0, Math.min(255, Math.round(x.endsWith("%") ? (parseFloat(x) * 255) / 100 : parseFloat(x)))));
    return "#" + v.map((x) => x.toString(16).padStart(2, "0")).join("");
  }
  return NAMED[s] || s;
}

function lab(hex) {
  const n = parseInt(hex.slice(1), 16);
  const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(lin);
  const X = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047;
  const Y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const Z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
}
/** CIE76 colour difference between two hex colours. */
export function deltaE(a, b) {
  if (!/^#[0-9a-f]{6}$/.test(a) || !/^#[0-9a-f]{6}$/.test(b)) return a === b ? 0 : 100;
  const [x, y] = [lab(a), lab(b)];
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
}

// ---- tokenizer ----
function attrsOf(s) {
  const a = {};
  for (const m of s.matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) a[m[1]] = m[2] ?? m[3];
  return a;
}
function styleProps(css) {
  const o = {};
  for (const m of String(css || "").matchAll(/([\w-]+)\s*:\s*([^;]+)/g)) o[m[1].trim().toLowerCase()] = m[2].trim();
  return o;
}

/** Elements in document order: { tag, attrs, parents: [tags], groups: [ids of ancestors], depth }, plus the <style> texts. */
export function tokenize(svg) {
  const src = String(svg).replace(/<!--[\s\S]*?-->/g, "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  const styles = [...src.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]);
  const body = src.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "<style/>").replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "<script/>").replace(/<text\b[^>]*>[\s\S]*?<\/text>/gi, (m) => m.replace(/>[\s\S]*<\/text>/, "/>"));
  const els = [];
  const stack = [];
  for (const m of body.matchAll(/<(\/?)([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/g)) {
    const [, close, name, rest, self] = m;
    const tag = name.toLowerCase();
    if (close) {
      for (let i = stack.length - 1; i >= 0; i--) if (stack[i].tag === tag) { stack.length = i; break; }
      continue;
    }
    const el = { tag, attrs: attrsOf(rest), parents: stack.map((s) => s.tag), groups: stack.filter((s) => s.attrs.id).map((s) => s.attrs.id), chain: stack.map((s) => s.attrs) };
    els.push(el);
    if (!self) stack.push({ tag, attrs: el.attrs });
  }
  return { els, styles, raw: src };
}

// ---- geometry (for the gap check) ----
const num = (s) => (s === undefined ? NaN : parseFloat(s));
function affine(str) {
  let m = [1, 0, 0, 1, 0, 0];
  const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
  for (const t of String(str || "").matchAll(/(matrix|translate|scale|rotate)\s*\(([^)]*)\)/g)) {
    const v = t[2].split(/[\s,]+/).filter(Boolean).map(Number);
    let n = null;
    if (t[1] === "matrix" && v.length === 6) n = v;
    else if (t[1] === "translate") n = [1, 0, 0, 1, v[0] || 0, v[1] || 0];
    else if (t[1] === "scale") n = [v[0], 0, 0, v[1] ?? v[0], 0, 0];
    else if (t[1] === "rotate") {
      const r = ((v[0] || 0) * Math.PI) / 180;
      const [c, s, cx, cy] = [Math.cos(r), Math.sin(r), v[1] || 0, v[2] || 0];
      n = mul(mul([1, 0, 0, 1, cx, cy], [c, s, -s, c, 0, 0]), [1, 0, 0, 1, -cx, -cy]);
    }
    if (n && n.every(Number.isFinite)) m = mul(m, n);
  }
  return m;
}
const apply = (m, [x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

/** Points on a path: segment ends plus samples along curves and arcs. Good enough for a bounding box. */
export function pathPoints(d) {
  const toks = String(d).match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g) || [];
  const pts = [];
  let i = 0;
  let cmd = "";
  let x = 0, y = 0, sx = 0, sy = 0, px = 0, py = 0;
  const n = () => parseFloat(toks[i++]);
  const cubic = (a, b, c, e) => { for (let t = 0.125; t < 1; t += 0.125) { const u = 1 - t; pts.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * e[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * e[1]]); } };
  const quad = (a, b, e) => { for (let t = 0.125; t < 1; t += 0.125) { const u = 1 - t; pts.push([u * u * a[0] + 2 * u * t * b[0] + t * t * e[0], u * u * a[1] + 2 * u * t * b[1] + t * t * e[1]]); } };
  while (i < toks.length) {
    if (/[a-zA-Z]/.test(toks[i])) cmd = toks[i++];
    else if (cmd === "M") cmd = "L";
    else if (cmd === "m") cmd = "l";
    const rel = cmd === cmd.toLowerCase();
    const C = cmd.toUpperCase();
    if (C === "Z") { x = sx; y = sy; continue; }
    if (C === "M" || C === "L") { const a = n(), b = n(); x = rel ? x + a : a; y = rel ? y + b : b; if (C === "M") { sx = x; sy = y; } pts.push([x, y]); px = x; py = y; }
    else if (C === "H") { const a = n(); x = rel ? x + a : a; pts.push([x, y]); }
    else if (C === "V") { const a = n(); y = rel ? y + a : a; pts.push([x, y]); }
    else if (C === "C") { const v = [n(), n(), n(), n(), n(), n()]; const o = rel ? [x, y] : [0, 0]; const c1 = [v[0] + o[0], v[1] + o[1]], c2 = [v[2] + o[0], v[3] + o[1]], e = [v[4] + o[0], v[5] + o[1]]; cubic([x, y], c1, c2, e); x = e[0]; y = e[1]; pts.push([x, y]); px = c2[0]; py = c2[1]; }
    else if (C === "S") { const v = [n(), n(), n(), n()]; const o = rel ? [x, y] : [0, 0]; const c1 = [2 * x - px, 2 * y - py], c2 = [v[0] + o[0], v[1] + o[1]], e = [v[2] + o[0], v[3] + o[1]]; cubic([x, y], c1, c2, e); x = e[0]; y = e[1]; pts.push([x, y]); px = c2[0]; py = c2[1]; }
    else if (C === "Q") { const v = [n(), n(), n(), n()]; const o = rel ? [x, y] : [0, 0]; const c1 = [v[0] + o[0], v[1] + o[1]], e = [v[2] + o[0], v[3] + o[1]]; quad([x, y], c1, e); x = e[0]; y = e[1]; pts.push([x, y]); px = c1[0]; py = c1[1]; }
    else if (C === "T") { const a = n(), b = n(); const e = [rel ? x + a : a, rel ? y + b : b]; const c1 = [2 * x - px, 2 * y - py]; quad([x, y], c1, e); x = e[0]; y = e[1]; pts.push([x, y]); px = c1[0]; py = c1[1]; }
    else if (C === "A") {
      const rx0 = Math.abs(n()), ry0 = Math.abs(n()), rot = n(), fa = n(), fs = n(), a = n(), b = n();
      const ex = rel ? x + a : a, ey = rel ? y + b : b;
      if (rx0 && ry0) {
        const phi = (rot * Math.PI) / 180, cp = Math.cos(phi), sp = Math.sin(phi);
        const dx = (x - ex) / 2, dy = (y - ey) / 2;
        const x1 = cp * dx + sp * dy, y1 = -sp * dx + cp * dy;
        const lam = (x1 * x1) / (rx0 * rx0) + (y1 * y1) / (ry0 * ry0);
        const k = lam > 1 ? Math.sqrt(lam) : 1;
        const rx = rx0 * k, ry = ry0 * k;
        const f = (fa === fs ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1) / (rx * rx * y1 * y1 + ry * ry * x1 * x1)));
        const cx1 = (f * rx * y1) / ry, cy1 = (-f * ry * x1) / rx;
        const cx = cp * cx1 - sp * cy1 + (x + ex) / 2, cy = sp * cx1 + cp * cy1 + (y + ey) / 2;
        const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
        const t1 = ang(1, 0, (x1 - cx1) / rx, (y1 - cy1) / ry);
        let dt = ang((x1 - cx1) / rx, (y1 - cy1) / ry, (-x1 - cx1) / rx, (-y1 - cy1) / ry);
        if (!fs && dt > 0) dt -= 2 * Math.PI;
        if (fs && dt < 0) dt += 2 * Math.PI;
        for (let s = 1; s <= 12; s++) { const t = t1 + (dt * s) / 12; pts.push([cx + rx * Math.cos(t) * cp - ry * Math.sin(t) * sp, cy + rx * Math.cos(t) * sp + ry * Math.sin(t) * cp]); }
      }
      x = ex; y = ey; pts.push([x, y]);
    } else i++; // unknown token: skip it
  }
  return pts;
}

function bboxOf(el, m) {
  const a = el.attrs;
  let pts = [];
  if (el.tag === "path") pts = pathPoints(a.d || "");
  else if (el.tag === "rect") { const [x, y, w, h] = [num(a.x) || 0, num(a.y) || 0, num(a.width), num(a.height)]; if (w > 0 && h > 0) pts = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]; }
  else if (el.tag === "circle") { const [cx, cy, r] = [num(a.cx) || 0, num(a.cy) || 0, num(a.r)]; if (r > 0) pts = [[cx - r, cy - r], [cx + r, cy + r], [cx - r, cy + r], [cx + r, cy - r]]; }
  else if (el.tag === "ellipse") { const [cx, cy, rx, ry] = [num(a.cx) || 0, num(a.cy) || 0, num(a.rx), num(a.ry)]; if (rx > 0 && ry > 0) pts = [[cx - rx, cy - ry], [cx + rx, cy + ry], [cx - rx, cy + ry], [cx + rx, cy - ry]]; }
  else if (el.tag === "line") pts = [[num(a.x1) || 0, num(a.y1) || 0], [num(a.x2) || 0, num(a.y2) || 0]];
  else if (el.tag === "polygon" || el.tag === "polyline") { const v = String(a.points || "").split(/[\s,]+/).filter(Boolean).map(Number); for (let i = 0; i + 1 < v.length; i += 2) pts.push([v[i], v[i + 1]]); }
  pts = pts.filter((p) => p.every(Number.isFinite)).map((p) => apply(m, p));
  if (!pts.length) return null;
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}

function viewBoxOf(svgEl) {
  const v = String(svgEl?.attrs.viewBox || "").split(/[\s,]+/).map(Number);
  return v.length === 4 && v.every(Number.isFinite) ? { x: v[0], y: v[1], w: v[2], h: v[3] } : null;
}

/**
 * Lint one SVG. Returns { errors, warnings, stats }.
 * opts: { palette: ["#hex"...], family: key of FAMILIES, gradients: bool (the Book allows them), maxColors, bytes }
 */
export function lintSvg(svg, opts = {}) {
  const errors = [];
  const warnings = [];
  const family = FAMILIES[opts.family] ? opts.family : "flat-geometric";
  const fam = FAMILIES[family];
  const { els, styles, raw } = tokenize(svg);
  const root = els.find((e) => e.tag === "svg");
  const bytes = opts.bytes ?? Buffer.byteLength(String(svg));

  if (!root) return { errors: ["No <svg> element found."], warnings, stats: { bytes } };
  const vb = viewBoxOf(root);
  if (!vb) errors.push('The <svg> has no valid viewBox (e.g. viewBox="0 0 1200 800"). Without it the art cannot scale.');
  if (!root.attrs.xmlns) warnings.push('The <svg> has no xmlns="http://www.w3.org/2000/svg": it works inline but not as a standalone .svg file or <img>.');
  if (/<text\b/i.test(raw) || els.some((e) => e.tag === "tspan" || e.tag === "textpath")) errors.push("The art has <text>. Draw letters as paths, or keep type in the page (fonts do not travel inside an SVG used as <img>).");
  if (els.some((e) => e.tag === "image")) errors.push("The art has an <image> (a raster inside the SVG). Draw it as shapes, or place the raster in the page.");
  if (els.some((e) => e.tag === "script" || e.tag === "foreignobject")) errors.push("The art has <script> or <foreignObject>. Vector art holds shapes only.");

  // ids
  const ids = els.map((e) => e.attrs.id).filter(Boolean);
  const dup = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
  if (dup.length) errors.push(`Duplicate ids: ${dup.slice(0, 8).join(", ")}. Ids must be unique (two inlined copies of the art would clash).`);
  const refs = [...raw.matchAll(/url\(\s*['"]?#([^)'"\s]+)/g)].map((m) => m[1]).concat(els.map((e) => (e.attrs.href || e.attrs["xlink:href"] || "").replace(/^#/, "")).filter(Boolean));
  const missing = [...new Set(refs.filter((r) => !ids.includes(r)))];
  if (missing.length) errors.push(`References to ids that do not exist: ${missing.slice(0, 8).join(", ")}.`);

  // colours: effective fill and stroke of every shape (inherited from groups), plus gradient stops
  const found = new Map();
  const addColor = (c, where) => {
    const h = normColor(c);
    if (h) found.set(h, (found.get(h) || 0) + 1);
    return h;
  };
  const strokes = new Map();
  let cssStroke = false;
  for (const css of styles) if (/stroke-width/i.test(css)) cssStroke = true;
  if (els.some((e) => /stroke-width/i.test(e.attrs.style || ""))) cssStroke = true;
  if (cssStroke) errors.push("stroke-width is set in CSS (a <style> block or style=\"...\"). Put it in the stroke-width attribute so the art survives being inlined, scaled or restyled.");
  const strokeNote = (v) => { const w = parseFloat(v); if (Number.isFinite(w) && w > 0) strokes.set(+w.toFixed(2), (strokes.get(+w.toFixed(2)) || 0) + 1); };
  const inherited = (el, prop) => {
    const own = el.attrs[prop] ?? styleProps(el.attrs.style)[prop];
    if (own !== undefined) return own;
    for (let i = el.chain.length - 1; i >= 0; i--) { const v = el.chain[i][prop] ?? styleProps(el.chain[i].style)[prop]; if (v !== undefined) return v; }
    return undefined;
  };
  let paths = 0;
  let shapes = 0;
  const boxes = [];
  const gradientEls = els.filter((e) => e.tag === "lineargradient" || e.tag === "radialgradient" || e.tag === "meshgradient");
  for (const g of els.filter((e) => e.tag === "stop")) addColor(g.attrs["stop-color"] ?? styleProps(g.attrs.style)["stop-color"]);
  for (const css of styles) for (const m of css.matchAll(/(?:fill|stroke|stop-color|background(?:-color)?)\s*:\s*([^;}]+)/gi)) addColor(m[1]);
  for (const el of els) {
    if (!SHAPES.has(el.tag)) continue;
    const inDefs = el.parents.some((p) => /^(defs|clippath|mask|symbol|pattern|marker)$/.test(p));
    shapes++;
    if (el.tag === "path") paths++;
    const fill = inherited(el, "fill");
    const stroke = inherited(el, "stroke");
    addColor(fill === undefined ? "#000000" : fill);
    if (stroke !== undefined && !NONCOLOR.test(String(stroke).trim())) {
      addColor(stroke);
      strokeNote(inherited(el, "stroke-width") ?? 1);
    }
    if (inDefs) continue;
    let m = [1, 0, 0, 1, 0, 0];
    const mulChain = [...el.chain.map((c) => c.transform), el.attrs.transform].filter(Boolean);
    for (const t of mulChain) { const a = affine(t); m = [m[0] * a[0] + m[2] * a[1], m[1] * a[0] + m[3] * a[1], m[0] * a[2] + m[2] * a[3], m[1] * a[2] + m[3] * a[3], m[0] * a[4] + m[2] * a[5] + m[4], m[1] * a[4] + m[3] * a[5] + m[5]]; }
    const box = bboxOf(el, m);
    if (box) boxes.push({ ...box, id: el.attrs.id || el.groups.at(-1) || el.tag, fill: normColor(fill === undefined ? "#000000" : fill), rhythm: el.groups.includes("rhythm") || el.chain.some((c) => c.id === "rhythm") });
  }
  // cluster colours within dE 3 into one
  const clusters = [];
  for (const [hex, n] of [...found.entries()].sort((a, b) => b[1] - a[1])) {
    const c = clusters.find((k) => deltaE(k.hex, hex) < 3);
    if (c) { c.n += n; c.members.push(hex); } else clusters.push({ hex, n, members: [hex] });
  }
  const colors = clusters.map((c) => c.hex);
  if (opts.palette?.length) {
    const pal = opts.palette.map(normColor).filter(Boolean);
    const off = colors.filter((c) => !pal.some((p) => deltaE(p, c) < 3));
    if (off.length) errors.push(`Colours outside the palette (dE >= 3 from every palette colour): ${off.slice(0, 8).join(", ")}. Use the palette from ART.md.`);
  }
  const max = opts.maxColors ?? (opts.palette?.length ? opts.palette.length : fam.max);
  if (colors.length > max) errors.push(`${colors.length} colours; the ${family} family allows ${max} (${fam.note}). Merge the near-duplicates or cut a colour.`);

  // strokes
  if (strokes.size > 3) errors.push(`Stroke widths use ${strokes.size} different values (${[...strokes.keys()].join(", ")}); draw from at most 3 (hairline, line, bold).`);

  // size and counts
  if (paths > 400) errors.push(`${paths} paths; the limit is 400. Draw with primitives and generated rhythm, or merge shapes of one colour into one path.`);
  else if (paths > 300) warnings.push(`${paths} paths (limit 400): getting heavy; merge the same-colour shapes of each layer.`);
  if (bytes > 150 * 1024) errors.push(`${Math.round(bytes / 1024)} KB before SVGO; the limit is 150 KB. Round coordinates to 1 decimal and merge shapes.`);
  else if (bytes > 100 * 1024) warnings.push(`${Math.round(bytes / 1024)} KB before SVGO (limit 150 KB).`);
  if (/\d\.\d{4,}/.test(raw)) warnings.push("Coordinates with 4+ decimals: round to 1 decimal (a coordinate needs no more than a tenth of a pixel).");

  // filters and gradients
  const hasFilter = els.some((e) => e.tag === "filter") || els.some((e) => e.attrs.filter);
  if (hasFilter && !fam.filter) errors.push(`The art has a <filter>. Only the risograph family may use one (grain); ${family} is flat. Make texture from real dots and lines.`);
  if (gradientEls.length && !opts.gradients) errors.push("The art has a gradient. Flat families use none; pass gradients: true only when the Book allows them.");

  // structure hints
  const hasLayer = LAYER_IDS.some((l) => ids.includes(l));
  if (!hasLayer && family !== "icon" && shapes > 12) warnings.push(`No named layer groups. Use <g id="bg|rhythm|ground|figures|props|fg"> so the file reads like the kit.`);
  if (els.some((e) => e.tag === "mask" || e.tag === "clippath")) warnings.push("The art uses <mask> or <clipPath>. They repeat and break when the SVG is inlined twice; cut with compound paths and evenodd instead.");

  // gaps: neighbouring shapes of different colour that nearly touch (a sliver) at 25% scale
  const vbw = vb?.w || 1200;
  const minGap = vbw / 150; // 2px at 25% when the art is shown 1200px wide
  const sample = boxes.filter((b) => !b.rhythm && b.fill && Math.hypot(b.x1 - b.x0, b.y1 - b.y0) > minGap * 4).slice(0, 400);
  const slivers = [];
  for (let i = 0; i < sample.length && slivers.length < 10; i++)
    for (let j = i + 1; j < sample.length && slivers.length < 10; j++) {
      const [a, b] = [sample[i], sample[j]];
      if (a.fill === b.fill) continue;
      const gx = Math.max(a.x0 - b.x1, b.x0 - a.x1);
      const gy = Math.max(a.y0 - b.y1, b.y0 - a.y1);
      const overlapY = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
      const overlapX = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
      const g = gx > 0 && overlapY > minGap ? gx : gy > 0 && overlapX > minGap ? gy : -1;
      if (g > 0 && g < minGap) slivers.push(`${a.id} / ${b.id} (${g.toFixed(1)} units)`);
    }
  if (slivers.length) warnings.push(`Shapes of different colours sit ${minGap.toFixed(0)} units or less apart (under 2px at 25% scale), so the gap fills in: ${slivers.slice(0, 6).join("; ")}. Make the gap at least ${Math.ceil(minGap)} units, or let the shapes touch.`);

  return {
    errors,
    warnings,
    stats: { bytes, paths, shapes, viewBox: vb ? `${vb.x} ${vb.y} ${vb.w} ${vb.h}` : null, colorCount: colors.length, colors, strokeWidths: [...strokes.keys()].sort((a, b) => a - b), layers: LAYER_IDS.filter((l) => ids.includes(l)), family, maxColors: max },
  };
}
