// Craft checks measured on the rendered page: sibling padding, the spacing scale, concentric corners, colour
// proportion (60/30/10), optical icons, measure and leading, touch targets. fitcheck_shot runs craftCapture() at every
// width it shoots and turns the numbers into findings with craftIssues(). Rule ids, severities and the one-line fixes
// are data: content/data/craft-rules.json. Thresholds: config.craft (defaults below).
//
// CRAFT_PROBE runs INSIDE the page (like the audit in cdp.mjs): it is the source of craftProbeInPage, so it must use
// nothing from this module's scope. It returns raw numbers only; every decision is made in craftIssues (testable).
import fs from "node:fs";
import path from "node:path";
import { openPage, settle, withTab } from "./browser.mjs";
import { CLEAR_OVERLAYS } from "./cdp.mjs";
import { opticalCenter } from "./imaging.mjs";
import { dataDir } from "./paths.mjs";
import { oklabToRgb, rgbToHex, rgbToOklab } from "../modules/assets/color.mjs";

export const CRAFT_DEFAULTS = {
  paddingTol: 2, // px: siblings of one kind may differ by this much
  scaleBase: 4, // px: the spacing scale is multiples of this (plus --space-* tokens)
  offScalePct: 15, // % of measured spacing values allowed off the scale
  lopsidedTol: 2, // px: left vs right padding of a centred container
  rhythmPct: 25, // %: top vs bottom padding of a section
  concentricTol: 4, // px: inner radius vs outer radius minus padding
  accentMax: 12, // % of the page
  dominantMin: 50, // % of the page
  neutralChroma: 0.035, // OKLCH chroma under which a colour is a neutral
  mergeDeltaE: 6, // OKLab distance x100 under which two clusters are one colour
  hueGapDeg: 30,
  hueMinPct: 2,
  maxHues: 3,
  iconSize: [0.9, 1.3], // icon height / label cap height
  baselineTol: 1.5, // px: icon centre vs the label's x-height centre
  opticalPct: 6, // % of the icon box
  strokeTol: 0.5, // px
  measure: [45, 80], // characters per line
  bodyLeadingMin: 1.3,
  displayLeadingMax: 1.25,
  displayPx: 48, // display type is bigger than this
  target: 44, // px, at the phone width
  colorWidth: 1200, // the colour split is measured at desktop widths only
  photoLedMax: 40, // % of the page covered by img/video/canvas: the colour split is skipped
};

export const craftConfig = (config) => ({ ...CRAFT_DEFAULTS, ...(config?.craft || {}) });

let rulesCache = null;
/** The craft rules from content/data/craft-rules.json: { "craft/<id>": { id, severity, fix } }. */
export function craftRules() {
  if (rulesCache) return rulesCache;
  try {
    const list = JSON.parse(fs.readFileSync(path.join(dataDir, "craft-rules.json"), "utf8")).rules || [];
    rulesCache = Object.fromEntries(list.map((r) => [r.id, r]));
  } catch {
    rulesCache = {};
  }
  return rulesCache;
}

/* eslint-disable no-undef */
export function craftProbeInPage() {
  const vw = innerWidth;
  const px = (v) => {
    const n = parseFloat(v);
    return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const cs = getComputedStyle(el);
    return cs.display !== "none" && cs.visibility !== "hidden" && +cs.opacity > 0.05;
  };
  const stateClass = /^(active|selected|current|open|opened|checked|disabled|on|is-[\w-]+|has-[\w-]+)$|^[\w-]+:/;
  const classes = (el) => (typeof el.className === "string" ? el.className.trim().split(/\s+/).filter(Boolean) : []);
  const sel = (el) => {
    const cl = classes(el).filter((c) => !/[:[\]/]/.test(c)).slice(0, 2);
    let n = 1;
    for (let p = el.previousElementSibling; p; p = p.previousElementSibling) n++;
    return el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (cl.length ? "." + cl.join(".") : "") + ":nth-child(" + n + ")";
  };
  const rectPage = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
  };
  const all = [...document.querySelectorAll("body *")].filter((el) => !(el.closest("svg") && el.tagName.toLowerCase() !== "svg") && !/^(SCRIPT|STYLE|NOSCRIPT|BR|META|LINK)$/i.test(el.tagName));
  const vis = all.filter(visible);

  // ---- padding groups: siblings that share a role ----
  const groups = [];
  const seenParents = new Set();
  for (const el of vis) {
    const parent = el.parentElement;
    if (!parent || seenParents.has(parent)) continue;
    seenParents.add(parent);
    const kids = [...parent.children].filter((k) => visible(k) && /^(DIV|LI|A|BUTTON|ARTICLE|SECTION|LABEL|SUMMARY|FIGURE)$/i.test(k.tagName));
    const bySig = new Map();
    for (const k of kids) {
      const cl = classes(k).filter((c) => !stateClass.test(c)).sort();
      if (!cl.length && !/^(LI|A|BUTTON|ARTICLE)$/i.test(k.tagName)) continue;
      const sig = k.tagName + "|" + cl.join(".");
      if (!bySig.has(sig)) bySig.set(sig, []);
      bySig.get(sig).push(k);
    }
    for (const [sig, list] of bySig) {
      if (list.length < 3 || list.length > 40) continue;
      const members = list.slice(0, 16).map((k) => {
        const cs = getComputedStyle(k);
        const flex = /flex|grid/.test(cs.display);
        return { sel: sel(k), pt: px(cs.paddingTop), pr: px(cs.paddingRight), pb: px(cs.paddingBottom), pl: px(cs.paddingLeft), rg: flex ? px(cs.rowGap) : 0, cg: flex ? px(cs.columnGap) : 0 };
      });
      groups.push({ sig, parent: sel(parent), n: list.length, members });
      if (groups.length >= 60) break;
    }
    if (groups.length >= 60) break;
  }

  // ---- spacing values (padding, vertical margin, gap) and the project's own tokens ----
  const counts = new Map();
  for (const el of vis.slice(0, 2500)) {
    const cs = getComputedStyle(el);
    if (el.tagName.toLowerCase() === "svg") continue;
    const flex = /flex|grid/.test(cs.display);
    const inline = cs.display === "inline";
    const vals = [];
    if (!inline) vals.push(cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft, cs.marginTop, cs.marginBottom);
    if (flex) vals.push(cs.rowGap, cs.columnGap);
    for (const v of vals) {
      const n = px(v);
      if (n <= 0) continue;
      const e = counts.get(n) || { n, count: 0, sel: sel(el) };
      e.count++;
      counts.set(n, e);
    }
  }
  const spacing = [...counts.values()].sort((a, b) => b.count - a.count).slice(0, 80).map((e) => [e.n, e.count, e.sel]);
  const tokens = [];
  try {
    const names = new Set();
    for (const sh of document.styleSheets) {
      let rules;
      try {
        rules = sh.cssRules;
      } catch (e) {
        continue;
      }
      for (const r of rules) {
        if (!r.style || !/^(:root|html)$/.test(r.selectorText || "")) continue;
        for (const p of r.style) if (/^--(space|spacing|s)(-|\d)/.test(p)) names.add(p);
      }
    }
    const rootCs = getComputedStyle(document.documentElement);
    for (const n of names) {
      const v = rootCs.getPropertyValue(n).trim();
      const m = v.match(/^(-?[\d.]+)(px|rem)$/);
      if (m) tokens.push(m[2] === "rem" ? +m[1] * 16 : +m[1]);
    }
  } catch (e) {
    /* tokens are optional */
  }

  // ---- lopsided containers (content centred, padding unequal) ----
  const lopsided = [];
  for (const el of vis) {
    const cs = getComputedStyle(el);
    const centred = cs.textAlign === "center" || (/flex|grid/.test(cs.display) && /center/.test(cs.justifyContent));
    if (!centred || cs.display === "inline") continue;
    const pl = px(cs.paddingLeft);
    const pr = px(cs.paddingRight);
    if (Math.abs(pl - pr) <= 2 || el.getBoundingClientRect().width < 40) continue;
    lopsided.push({ sel: sel(el), pl, pr, icon: !!el.querySelector("svg, img"), control: /^(BUTTON|A)$/.test(el.tagName) || el.getAttribute("role") === "button" });
    if (lopsided.length >= 12) break;
  }

  // ---- section rhythm ----
  const rhythm = [];
  for (const el of document.querySelectorAll("section, main > div, body > div")) {
    if (!visible(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.height < 160) continue;
    const cs = getComputedStyle(el);
    const first = el.firstElementChild;
    const last = el.lastElementChild;
    const media = (n) => !!n && /^(IMG|SVG|CANVAS|VIDEO|PICTURE|FIGURE)$/i.test(n.tagName);
    rhythm.push({ sel: sel(el), pt: px(cs.paddingTop), pb: px(cs.paddingBottom), media: media(first) || media(last) || /url[(]/.test(cs.backgroundImage) });
    if (rhythm.length >= 30) break;
  }

  // ---- radii (concentric corners) ----
  const radii = [];
  const radius = (el, cs) => {
    const r = el.getBoundingClientRect();
    const raw = cs.borderTopLeftRadius.split(" ")[0];
    const n = raw.endsWith("%") ? (parseFloat(raw) / 100) * Math.min(r.width, r.height) : px(raw);
    return Math.min(n, Math.min(r.width, r.height) / 2);
  };
  for (const el of vis) {
    const parent = el.parentElement;
    if (!parent || parent === document.body) continue;
    const cs = getComputedStyle(el);
    const pcs = getComputedStyle(parent);
    const r = radius(el, cs);
    const R = radius(parent, pcs);
    const er = el.getBoundingClientRect();
    const pr = parent.getBoundingClientRect();
    if (r <= 0 || R <= 0 || er.width < 8 || er.height < 8) continue;
    // a pill or a circle is a shape of its own, not a rounded rectangle to nest
    if (r >= Math.min(er.width, er.height) / 2 - 0.5 || R >= Math.min(pr.width, pr.height) / 2 - 0.5) continue;
    const l = er.left - pr.left;
    const t = er.top - pr.top;
    const rt = pr.right - er.right;
    const b = pr.bottom - er.bottom;
    const corners = [Math.max(l, t), Math.max(rt, t), Math.max(l, b), Math.max(rt, b)];
    const p = Math.min(...corners);
    if (p < 0 || p >= R) continue;
    radii.push({ sel: sel(el), parent: sel(parent), r: px(r), R: px(R), p: px(p) });
    if (radii.length >= 80) break;
  }

  // ---- icons ----
  const cv = document.createElement("canvas").getContext("2d");
  const fontOf = (cs) => cs.fontStyle + " " + cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily;
  const iconEls = [...document.querySelectorAll("svg, img")].filter((el) => {
    if (!visible(el) || (el.parentElement && el.parentElement.closest("svg"))) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 8 || r.height < 8 || r.width > 64 || r.height > 64) return false;
    if (el.hasAttribute("data-visual") || el.getAttribute("role") === "img" && r.width > 48) return false;
    return el.tagName.toLowerCase() === "svg" || /[.]svg([?#]|$)/i.test(el.getAttribute("src") || "");
  });
  const textOf = (el) => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement && n.parentElement.closest("svg") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    const nodes = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) if (n.textContent.trim().length > 0) nodes.push(n);
    return nodes;
  };
  const familyOf = (el) => {
    const cl = classes(el).join(" ") + " " + (el.getAttribute("data-icon") || "") + " " + (el.getAttribute("data-lucide") ? "lucide" : "");
    const m = cl.match(/\b(lucide|fa[srbld]?|bi|ti|ph|mdi|material-icons|material-symbols|heroicon|hero|feather|tabler|iconify|remix|ri|carbon|octicon|phosphor)(?=[-:_\s]|$)/i);
    if (m) return m[1].toLowerCase().replace(/^fa[srbld]?$/, "fa").replace(/^(phosphor)$/, "ph").replace(/^(tabler)$/, "ti");
    const dm = (el.getAttribute("data-icon") || "").match(/^([\w-]+):/);
    return dm ? dm[1].toLowerCase() : "";
  };
  const icons = [];
  for (const el of iconEls.slice(0, 120)) {
    const r = el.getBoundingClientRect();
    const rp = rectPage(el);
    const container = el.closest('button, a, [role="button"], [class*="chip"], [class*="pill"], [class*="badge"], [class*="tag"]');
    const nodes = container ? textOf(container) : [];
    let cap = 0;
    let delta = null;
    if (nodes.length) {
      const tel = nodes[0].parentElement;
      const cs = getComputedStyle(tel);
      cv.font = fontOf(cs);
      const mH = cv.measureText("H");
      const mx = cv.measureText("x");
      cap = mH.actualBoundingBoxAscent;
      const range = document.createRange();
      range.selectNodeContents(nodes[0]);
      const tr = range.getBoundingClientRect();
      const baseline = tr.top + (mH.fontBoundingBoxAscent || cap * 1.3);
      const xCentre = baseline - mx.actualBoundingBoxAscent / 2;
      delta = r.top + r.height / 2 - xCentre;
    }
    let stroke = 0;
    for (const n of [el, ...el.querySelectorAll("path, circle, line, polyline, polygon, rect, ellipse")].slice(0, 6)) {
      const cs = getComputedStyle(n);
      if (cs.stroke && cs.stroke !== "none" && !/rgba\(0, 0, 0, 0\)/.test(cs.stroke)) {
        const vb = el.tagName.toLowerCase() === "svg" && el.viewBox && el.viewBox.baseVal && el.viewBox.baseVal.width ? el.viewBox.baseVal.width : r.width;
        stroke = Math.round(px(cs.strokeWidth) * (r.width / vb) * 100) / 100;
        break;
      }
    }
    const vbs = el.getAttribute("viewBox") || "";
    const sig = vbs + "|" + (stroke ? "s" : "f") + "|" + ((el.querySelector("[stroke-linecap]") || el).getAttribute("stroke-linecap") || "");
    icons.push({ sel: sel(el), w: px(r.width), h: px(r.height), cy: px(r.top + r.height / 2 + scrollY), labelled: nodes.length > 0, iconOnly: !!container && nodes.length === 0, cap: px(cap), delta: delta === null ? null : px(delta), stroke, family: familyOf(el), sig, rect: rp });
  }

  // ---- type: measure, leading, display tracking ----
  const measure = [];
  const leading = [];
  const tracking = [];
  for (const el of vis) {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)) continue;
    const cs = getComputedStyle(el);
    const fs = px(cs.fontSize);
    const lh = cs.lineHeight === "normal" ? 1.2 : px(cs.lineHeight) / fs;
    const r = el.getBoundingClientRect();
    const lines = Math.round(r.height / (lh * fs));
    const text = el.textContent.trim().replace(/\s+/g, " ");
    if (el.tagName === "P" && fs >= 13 && fs <= 24 && text.split(" ").length >= 12 && measure.length < 14) measure.push({ sel: sel(el), chars: lines >= 2 ? Math.round(text.length / lines) : text.length, lines, fs });
    if (el.tagName === "P" && fs <= 24 && lines >= 2 && leading.length < 40) leading.push({ sel: sel(el), fs, lh: Math.round(lh * 100) / 100, kind: "body" });
    if (fs >= 40 && lines >= 2 && /^(H1|H2|H3|DIV|P|SPAN)$/.test(el.tagName) && leading.length < 40) leading.push({ sel: sel(el), fs, lh: Math.round(lh * 100) / 100, kind: "display" });
    if (fs > 48 && cs.letterSpacing !== "normal" && px(cs.letterSpacing) > 0.01 && tracking.length < 8) tracking.push({ sel: sel(el), fs, ls: px(cs.letterSpacing) });
  }

  // ---- touch targets (phone width) ----
  const targets = [];
  if (vw < 600) {
    for (const el of document.querySelectorAll('a[href], button, input:not([type="hidden"]), select, textarea, [role="button"], summary')) {
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 8 || r.height < 8) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "inline" && el.tagName === "A" && el.closest("p, li, span, small, h1, h2, h3, h4")) continue;
      if (r.width < 44 || r.height < 44) targets.push({ sel: sel(el), w: px(r.width), h: px(r.height) });
      if (targets.length >= 16) break;
    }
  }

  const media = [...document.querySelectorAll("img, video, canvas, picture")].filter(visible).map((el) => {
    const r = rectPage(el);
    return [Math.round(r.x), Math.round(r.y), Math.round(r.w), Math.round(r.h)];
  });
  return { width: vw, pageW: document.documentElement.scrollWidth, pageH: document.documentElement.scrollHeight, groups, spacing, tokens, lopsided, rhythm, radii, icons, measure, leading, tracking, targets, media: media.slice(0, 200) };
}

export const CRAFT_PROBE = "(" + craftProbeInPage.toString() + ")()";

/**
 * Page-side colour histogram: decode a downscaled full-page PNG, leave out the picture rects, count 5-bit colours.
 * Returns [[key, count]] (key = r5 << 10 | g5 << 5 | b5), the 700 heaviest.
 */
async function histogramInPage(b64, masks, scale) {
  const img = new Image();
  img.src = "data:image/png;base64," + b64;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data;
  const hide = new Uint8Array(c.width * c.height);
  for (const [x, y, w, h] of masks) {
    const x0 = Math.max(0, Math.floor(x * scale));
    const y0 = Math.max(0, Math.floor(y * scale));
    const x1 = Math.min(c.width, Math.ceil((x + w) * scale));
    const y1 = Math.min(c.height, Math.ceil((y + h) * scale));
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) hide[yy * c.width + xx] = 1;
  }
  const bins = new Map();
  let used = 0;
  for (let i = 0; i < hide.length; i++) {
    if (hide[i]) continue;
    const k = ((d[i * 4] >> 3) << 10) | ((d[i * 4 + 1] >> 3) << 5) | (d[i * 4 + 2] >> 3);
    bins.set(k, (bins.get(k) || 0) + 1);
    used++;
  }
  return { total: hide.length, used, bins: [...bins.entries()].sort((a, b) => b[1] - a[1]).slice(0, 700) };
}

/**
 * The 60/30/10 split of a page from a colour histogram: k-means (k = 8) in OKLab, clusters under ΔE 6 merged, then
 * dominant (largest), accent (the most chromatic of the rest with at least 0.5% coverage) and secondary (everything
 * else). `hist` is { total, used, bins: [[key, count]] }. Returns { dominant, secondary, accent, hues, accentHex } in %.
 */
export function colorSplit(hist, cfg = CRAFT_DEFAULTS) {
  const total = hist.bins.reduce((a, [, n]) => a + n, 0);
  if (!total) return null;
  const pts = hist.bins.map(([k, n]) => {
    const rgb = [(((k >> 10) & 31) * 8 + 4) / 255, (((k >> 5) & 31) * 8 + 4) / 255, ((k & 31) * 8 + 4) / 255];
    const [L, a, b] = rgbToOklab(rgb);
    return { L, a, b, w: n / total };
  });
  const dist2 = (p, q) => (p.L - q.L) ** 2 + (p.a - q.a) ** 2 + (p.b - q.b) ** 2;
  const K = Math.min(8, pts.length);
  const cents = [{ ...pts[0] }];
  while (cents.length < K) {
    let best = null;
    let bestV = -1;
    for (const p of pts) {
      const v = p.w * Math.min(...cents.map((c) => dist2(p, c)));
      if (v > bestV) {
        bestV = v;
        best = p;
      }
    }
    if (!best || bestV <= 0) break;
    cents.push({ ...best });
  }
  let groups = [];
  for (let it = 0; it < 15; it++) {
    groups = cents.map(() => ({ L: 0, a: 0, b: 0, w: 0 }));
    for (const p of pts) {
      let bi = 0;
      let bd = Infinity;
      cents.forEach((c, i) => {
        const dd = dist2(p, c);
        if (dd < bd) {
          bd = dd;
          bi = i;
        }
      });
      const g = groups[bi];
      g.L += p.L * p.w;
      g.a += p.a * p.w;
      g.b += p.b * p.w;
      g.w += p.w;
    }
    groups.forEach((g, i) => {
      if (g.w > 0) cents[i] = { L: g.L / g.w, a: g.a / g.w, b: g.b / g.w, w: g.w };
    });
  }
  let cl = groups.filter((g) => g.w > 0).map((g) => ({ L: g.L / g.w, a: g.a / g.w, b: g.b / g.w, w: g.w }));
  // merge clusters closer than ΔE (OKLab distance x100)
  for (let again = true; again; ) {
    again = false;
    outer: for (let i = 0; i < cl.length; i++) {
      for (let j = i + 1; j < cl.length; j++) {
        if (Math.sqrt(dist2(cl[i], cl[j])) * 100 < cfg.mergeDeltaE) {
          const a = cl[i];
          const b = cl[j];
          const w = a.w + b.w;
          cl[i] = { L: (a.L * a.w + b.L * b.w) / w, a: (a.a * a.w + b.a * b.w) / w, b: (a.b * a.w + b.b * b.w) / w, w };
          cl.splice(j, 1);
          again = true;
          break outer;
        }
      }
    }
  }
  cl = cl.map((c) => ({ ...c, C: Math.hypot(c.a, c.b), h: ((Math.atan2(c.b, c.a) * 180) / Math.PI + 360) % 360 })).sort((p, q) => q.w - p.w);
  const dominant = cl[0];
  const rest = cl.slice(1);
  const accent = rest.filter((c) => c.w >= 0.005 && c.C >= cfg.neutralChroma).sort((p, q) => q.C - p.C)[0] || null;
  const pct = (x) => Math.round(x * 1000) / 10;
  const dom = pct(dominant.w);
  const acc = accent ? pct(accent.w) : 0;
  // hue families: chromatic clusters with real coverage, hue gaps over the threshold start a new family
  const hues = cl.filter((c) => c.C >= cfg.neutralChroma && c.w * 100 >= cfg.hueMinPct).map((c) => c.h).sort((p, q) => p - q);
  let families = hues.length ? 1 : 0;
  for (let i = 1; i < hues.length; i++) if (hues[i] - hues[i - 1] > cfg.hueGapDeg) families++;
  if (hues.length > 1 && families > 1 && 360 - hues.at(-1) + hues[0] <= cfg.hueGapDeg) families--;
  const hex = accent ? rgbToHexOk(accent) : null;
  return { dominant: dom, accent: acc, secondary: Math.round((100 - dom - acc) * 10) / 10, hues: families, accentHex: hex };
}

const rgbToHexOk = (c) => rgbToHex(oklabToRgb([c.L, c.a, c.b]));

/** The split as the number line fitcheck prints (also in numbersOnly output). */
export function splitLine(c) {
  return c ? `dominant ${c.dominant}% · secondary ${c.secondary}% · accent ${c.accent}%` : "";
}

/**
 * Open the page at one width and measure it: the probe, the optical centre of icon-only buttons (rasterised) and, at
 * desktop widths, the colour split of a downscaled full-page screenshot. Runs in its own tab so it never disturbs capture().
 * Returns { width, probe, optical: [{ sel, w, h, dx, dy }], color }.
 */
export async function craftCapture(url, { width = 1440, height = 900, config, colour } = {}) {
  const cfg = craftConfig(config);
  return withTab(config, async (tab) => {
    const { s } = tab;
    const run = async (expression, awaitPromise = false) => (await s("Runtime.evaluate", { expression, awaitPromise, returnByValue: true })).result?.value;
    await openPage(tab, url, { width, height });
    const cleared = (await run(CLEAR_OVERLAYS, true)) || {};
    if (cleared.blocked) return { width, probe: null, optical: [], color: null, blocked: cleared.blocked };
    await s("Runtime.evaluate", { expression: "(async()=>{const h=document.documentElement.scrollHeight;const step=Math.max(innerHeight,h/24);for(let y=0;y<h;y+=step){scrollTo(0,y);await new Promise(r=>setTimeout(r,60));}scrollTo(0,0);})()", awaitPromise: true });
    await settle(s, 600);
    const probe = await run(CRAFT_PROBE);
    if (!probe) return { width, probe: null, optical: [], color: null };
    const optical = [];
    const seen = new Set();
    for (const ic of probe.icons.filter((i) => i.iconOnly)) {
      const key = `${ic.sig}|${ic.w}x${ic.h}`;
      if (seen.has(key) || seen.size >= 6) continue;
      seen.add(key);
      try {
        const { data } = await s("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: ic.rect.x, y: ic.rect.y, width: ic.rect.w, height: ic.rect.h, scale: Math.max(2, Math.round(96 / Math.max(ic.rect.w, ic.rect.h))) } });
        const oc = await opticalCenter(Buffer.from(data, "base64"), { config });
        if (!oc.empty && oc.body) optical.push({ sel: ic.sel, w: ic.w, h: ic.h, dx: oc.body.x - 0.5, dy: oc.body.y - 0.5 });
      } catch {
        /* an icon that can't be rasterised is simply not measured */
      }
    }
    let color = null;
    if ((colour ?? width >= cfg.colorWidth) && probe.pageH > 0) {
      const total = Math.min(probe.pageH, 30000);
      const scale = Math.min(0.25, 260 / width);
      const { data } = await s("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: total, scale } });
      const masks = probe.media;
      const area = masks.reduce((a, m) => a + m[2] * m[3], 0) / (width * total);
      if (area * 100 > cfg.photoLedMax) color = { skipped: "photo-led" };
      else {
        const hist = await run(`(${histogramInPage.toString()})(${JSON.stringify(data)}, ${JSON.stringify(masks)}, ${scale})`, true);
        color = hist?.bins?.length ? colorSplit(hist, cfg) : null;
      }
      await run("scrollTo(0, 0)");
    }
    return { width, probe, optical, color };
  });
}

const rule = (id) => craftRules()[`craft/${id}`] || { id: `craft/${id}`, severity: "warn", fix: "" };
const mode = (nums) => {
  const c = new Map();
  for (const n of nums) c.set(n, (c.get(n) || 0) + 1);
  return [...c.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0];
};

/**
 * Raw numbers (craftCapture's result) -> findings [{ rule, severity, message, fix, sel? }]. One finding per rule and
 * place, the worst examples first; the thresholds are config.craft.
 */
export function craftIssues(raw, config) {
  const cfg = craftConfig(config);
  const p = raw?.probe;
  const out = [];
  const add = (id, message, extra = {}) => {
    const r = rule(id);
    out.push({ rule: r.id, severity: r.severity, message, fix: r.fix, ...extra });
  };
  if (p) {
    // inconsistent padding between siblings of one kind
    for (const g of p.groups || []) {
      for (const [prop, label] of [["pt", "padding-top"], ["pr", "padding-right"], ["pb", "padding-bottom"], ["pl", "padding-left"], ["rg", "row-gap"], ["cg", "column-gap"]]) {
        const vals = g.members.map((m) => m[prop]);
        if (Math.max(...vals) - Math.min(...vals) <= cfg.paddingTol) continue;
        const common = mode(vals);
        const odd = g.members.filter((m) => Math.abs(m[prop] - common) > cfg.paddingTol);
        if (!odd.length || odd.length >= g.members.length / 2) continue;
        add("padding-mismatch", `${odd[0].sel} has ${label} ${odd[0][prop]}px while its ${g.n - odd.length} siblings in ${g.parent} have ${common}px`, { sel: odd[0].sel });
        break;
      }
    }
    // padding, margin and gap off the spacing scale
    const tokens = p.tokens || [];
    const onScale = (v) => v <= 2 || Math.abs(v - Math.round(v / cfg.scaleBase) * cfg.scaleBase) <= 0.5 || tokens.some((t) => Math.abs(t - v) <= 0.5);
    let total = 0;
    let off = 0;
    const offVals = [];
    for (const [v, n, sel] of p.spacing || []) {
      total += n;
      if (!onScale(v)) {
        off += n;
        offVals.push([v, n, sel]);
      }
    }
    if (total >= 10 && (off / total) * 100 > cfg.offScalePct) {
      const worst = offVals.sort((a, b) => b[1] - a[1]).slice(0, 4).map(([v, n]) => `${v}px x${n}`).join(", ");
      add("off-scale", `${Math.round((off / total) * 100)}% of spacing values are off the ${cfg.scaleBase}px scale (${worst}), e.g. on ${offVals[0][2]}`, { sel: offVals[0][2] });
    }
    // centred content, unequal padding
    for (const l of p.lopsided || []) {
      const diff = Math.abs(l.pl - l.pr);
      if (l.icon && l.control && diff <= 4) continue; // optical padding: the icon side may be 2-4px lighter
      add("lopsided", `${l.sel} centres its content but has padding-left ${l.pl}px vs padding-right ${l.pr}px`, { sel: l.sel });
    }
    // section rhythm
    for (const r of p.rhythm || []) {
      if (r.media || r.pt <= 0 || r.pb <= 0) continue;
      const hi = Math.max(r.pt, r.pb);
      if ((Math.abs(r.pt - r.pb) / hi) * 100 > cfg.rhythmPct) add("rhythm", `${r.sel} has ${r.pt}px above its content and ${r.pb}px below`, { sel: r.sel });
    }
    // concentric corners
    for (const r of p.radii || []) {
      const expected = Math.max(0, r.R - r.p);
      if (Math.abs(r.r - expected) <= cfg.concentricTol) continue;
      add("concentric", `${r.sel} has radius ${r.r}px inside ${r.parent} (radius ${r.R}px, ${r.p}px in): concentric corners want ${expected}px`, { sel: r.sel, css: `border-radius: ${expected}px` });
    }
    // icons
    const labelled = (p.icons || []).filter((i) => i.labelled && i.cap > 0);
    const badSize = labelled.filter((i) => i.h / i.cap < cfg.iconSize[0] || i.h / i.cap > cfg.iconSize[1]);
    if (badSize.length) {
      const i = badSize[0];
      add("icon-size", `${badSize.length} icon(s) next to a label are not 0.9-1.3x its cap height, e.g. ${i.sel} is ${i.h}px beside a ${i.cap.toFixed(1)}px cap height (${(i.h / i.cap).toFixed(2)}x)`, { sel: i.sel });
    }
    const badBase = labelled.filter((i) => i.delta !== null && Math.abs(i.delta) > cfg.baselineTol);
    if (badBase.length) {
      const i = badBase[0];
      add("icon-baseline", `${badBase.length} icon(s) sit off the label's x-height centre, e.g. ${i.sel} by ${Math.abs(i.delta).toFixed(1)}px`, { sel: i.sel, css: `transform: translateY(${(-i.delta).toFixed(1)}px)` });
    }
    for (const o of raw.optical || []) {
      if (Math.max(Math.abs(o.dx), Math.abs(o.dy)) * 100 <= cfg.opticalPct) continue;
      const tx = Math.round(-o.dx * o.w * 10) / 10;
      const ty = Math.round(-o.dy * o.h * 10) / 10;
      add("icon-optical", `${o.sel} (icon-only) has its visual body ${Math.round(Math.abs(o.dx) * 100)}% horizontally / ${Math.round(Math.abs(o.dy) * 100)}% vertically off the middle of its box`, { sel: o.sel, css: `transform: translate(${tx}px, ${ty}px)` });
    }
    // stroke weight across icons in one row (same vertical centre)
    const stroked = (p.icons || []).filter((i) => i.stroke > 0);
    const rows = new Map();
    for (const i of stroked) {
      const key = Math.round(i.cy / 8);
      if (!rows.has(key)) rows.set(key, []);
      rows.get(key).push(i);
    }
    for (const row of rows.values()) {
      if (row.length < 2) continue;
      const ws = row.map((i) => i.stroke);
      if (Math.max(...ws) - Math.min(...ws) >= cfg.strokeTol - 0.001) {
        add("icon-weight", `icons in one row have stroke widths ${[...new Set(ws.map((w) => w.toFixed(2)))].join(" and ")}px (${row[0].sel}, ${row.find((i) => i.stroke !== row[0].stroke)?.sel})`, { sel: row[0].sel });
        break;
      }
    }
    // several icon families
    const fams = new Set((p.icons || []).map((i) => i.family).filter(Boolean));
    let kinds = fams.size;
    if (!fams.size && (p.icons || []).length >= 4) {
      const sigs = new Map();
      for (const i of p.icons) sigs.set(i.sig, (sigs.get(i.sig) || 0) + 1);
      kinds = [...sigs.values()].filter((n) => n >= 2).length;
    }
    if (kinds > 1) add("icon-family", `${kinds} icon families on one page${fams.size ? ` (${[...fams].join(", ")})` : " (different viewBox or stroke or fill signatures)"}`);
    // type
    const phone = raw.width < 768;
    const badMeasure = (p.measure || []).filter((m) => m.chars > cfg.measure[1] || (!phone && m.lines >= 3 && m.chars < cfg.measure[0]));
    if (badMeasure.length) {
      const m = badMeasure[0];
      add("measure", `${m.sel} runs ${m.chars} characters per line (want ${cfg.measure[0]}-${cfg.measure[1]})${badMeasure.length > 1 ? `; ${badMeasure.length - 1} more` : ""}`, { sel: m.sel });
    }
    const badLead = (p.leading || []).filter((l) => (l.kind === "body" && l.lh < cfg.bodyLeadingMin) || (l.kind === "display" && l.fs > cfg.displayPx - 8 && l.lh > cfg.displayLeadingMax));
    if (badLead.length) {
      const l = badLead[0];
      add("leading", `${l.sel} (${l.kind}, ${l.fs}px) has line-height ${l.lh}${badLead.length > 1 ? `; ${badLead.length - 1} more` : ""}`, { sel: l.sel });
    }
    if ((p.tracking || []).length) add("display-tracking", `${p.tracking[0].sel} is ${p.tracking[0].fs}px with letter-spacing +${p.tracking[0].ls}px`, { sel: p.tracking[0].sel });
    // targets
    const small = (p.targets || []).filter((t) => t.w < cfg.target || t.h < cfg.target);
    if (small.length) add("target", `${small.length}+ touch target(s) under ${cfg.target}x${cfg.target}px at ${raw.width}px, e.g. ${small[0].sel} is ${small[0].w}x${small[0].h}px`, { sel: small[0].sel });
  }
  // colour proportion
  const c = raw?.color;
  if (c && !c.skipped) {
    if (c.accent > cfg.accentMax) add("accent-overuse", `the accent colour${c.accentHex ? ` ${c.accentHex}` : ""} covers ${c.accent}% of the page (${splitLine(c)}); keep it near 10%`);
    if (c.dominant < cfg.dominantMin) add("no-dominant", `no dominant colour: the largest covers ${c.dominant}% of the page (${splitLine(c)}); want at least ${cfg.dominantMin}%`);
    if (c.hues > cfg.maxHues) add("too-many-hues", `${c.hues} hue families at over ${cfg.hueMinPct}% each (more than ${cfg.maxHues})`);
  }
  return out;
}
