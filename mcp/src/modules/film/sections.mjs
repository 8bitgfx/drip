// Drip Film, what a frame shows: the page's sections (a probe that runs in the page), a 16x16 average hash of each
// section's band of the screenshot, how much of it changed since the last frame, and which rows are animated
// (a marquee, a ticker) so that motion never counts as a change. Pixels are read on 64-px-wide grey copies.
import { Jimp } from "jimp";

export const GREY_W = 64;
/** A frame is kept only when more than this share of the unmasked area changed by more than DELTA grey levels. */
export const KEEP_SHARE = 0.02;
export const DELTA = 8;

/** Runs in the page: the top-level sections, top to bottom: [data-section], header, nav, main > *, section, footer.
 *  id = data-section, else id, else <tag>-<nth>. textHash covers the visible text and the pictures' sources. */
export const SECTIONS_PROBE = `(() => {
  const sel = '[data-section], header, nav, main > *, section, footer';
  const all = [...document.querySelectorAll(sel)].filter((el) => !/^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(el.tagName));
  const top = all.filter((el) => !all.some((o) => o !== el && o.contains(el)));
  const hash = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); };
  const count = {};
  const used = new Set();
  const out = [];
  for (const el of top) {
    const r = el.getBoundingClientRect();
    if (r.height < 8 || r.width < 40) continue;
    const tag = el.tagName.toLowerCase();
    count[tag] = (count[tag] || 0) + 1;
    let id = el.getAttribute('data-section') || el.id || tag + '-' + count[tag];
    for (let k = 2; used.has(id); k++) id = (el.getAttribute('data-section') || el.id || tag + '-' + count[tag]) + '-' + k;
    used.add(id);
    const imgs = [...el.querySelectorAll('img, video, source')].map((i) => i.currentSrc || i.src || '').join('|');
    const text = (el.innerText || '').replace(/\\s+/g, ' ').trim();
    out.push({ id, y: Math.round(r.top + scrollY), h: Math.round(r.height), textHash: hash(text + '#' + imgs) });
  }
  return out.sort((a, b) => a.y - b.y);
})()`;

/** A picture as grey rows at GREY_W wide: { w, h, data } (one byte per pixel). */
export async function greyOf(buf, w = GREY_W) {
  const img = await Jimp.read(buf);
  img.resize({ w, h: Math.max(1, Math.round((w * img.height) / img.width)) });
  const { data, width, height } = img.bitmap;
  const grey = new Uint8Array(width * height);
  for (let i = 0; i < grey.length; i++) grey[i] = Math.round(0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2]);
  return { w: width, h: height, data: grey };
}

/** Which rows differ between two shots of the same page taken a moment apart: those are animated. Returns a Uint8Array
 *  (1 = animated), dilated by one row. */
export function animatedRows(a, b) {
  const h = Math.min(a.h, b.h);
  const rows = new Uint8Array(a.h);
  for (let y = 0; y < h; y++) {
    let moved = 0;
    for (let x = 0; x < a.w; x++) if (Math.abs(a.data[y * a.w + x] - b.data[y * b.w + x]) > DELTA) moved++;
    if (moved / a.w >= 0.03) rows[y] = 1;
  }
  const out = rows.slice();
  for (let y = 0; y < rows.length; y++) if (rows[y]) {
    if (y > 0) out[y - 1] = 1;
    if (y + 1 < rows.length) out[y + 1] = 1;
  }
  return out;
}

/** The share of the unmasked area that changed by more than DELTA grey levels between two frames (top-aligned: rows
 *  past the shorter page count as changed). `mask`: rows of `cur` (and of `prev`, if `prevMask`) to ignore. */
export function changedShare(prev, cur, mask, prevMask) {
  let total = 0;
  let changed = 0;
  for (let y = 0; y < cur.h; y++) {
    if (mask?.[y] || prevMask?.[y]) continue;
    total += cur.w;
    if (y >= prev.h) {
      changed += cur.w;
      continue;
    }
    for (let x = 0; x < cur.w; x++) if (Math.abs(cur.data[y * cur.w + x] - prev.data[y * prev.w + x]) > DELTA) changed++;
  }
  return total ? changed / total : 0;
}

/** Row ranges of a mask in frame pixels: [[y0, y1], ...] (for the viewer's changeBand). */
export function maskRanges(mask, grey, frameH) {
  const k = frameH / grey.h;
  const out = [];
  for (let y = 0; y < mask.length; y++) {
    if (!mask[y]) continue;
    const a = Math.round(y * k);
    const b = Math.round((y + 1) * k);
    if (out.length && a <= out.at(-1)[1] + 1) out.at(-1)[1] = b;
    else out.push([a, b]);
  }
  return out;
}

/** The 16x16 average hash (64 hex chars) of rows [y0, y1) of a grey picture; masked rows count as the band's mean. */
export function bandHash(grey, y0, y1, mask) {
  const r0 = Math.max(0, Math.min(grey.h - 1, Math.round(y0)));
  const r1 = Math.max(r0 + 1, Math.min(grey.h, Math.round(y1)));
  const cell = new Float64Array(256);
  const rows = r1 - r0;
  let sum = 0;
  let n = 0;
  for (let cy = 0; cy < 16; cy++) {
    const a = r0 + Math.floor((cy * rows) / 16);
    const b = Math.max(a + 1, r0 + Math.floor(((cy + 1) * rows) / 16));
    for (let cx = 0; cx < 16; cx++) {
      const xa = Math.floor((cx * grey.w) / 16);
      const xb = Math.max(xa + 1, Math.floor(((cx + 1) * grey.w) / 16));
      let s = 0;
      let c = 0;
      for (let y = a; y < Math.min(b, grey.h); y++) {
        if (mask?.[y]) continue;
        for (let x = xa; x < xb; x++) {
          s += grey.data[y * grey.w + x];
          c++;
        }
      }
      cell[cy * 16 + cx] = c ? s / c : -1;
      if (c) {
        sum += s / c;
        n++;
      }
    }
  }
  const mean = n ? sum / n : 128;
  let hex = "";
  for (let i = 0; i < 256; i += 4) {
    let v = 0;
    for (let j = 0; j < 4; j++) v = (v << 1) | ((cell[i + j] < 0 ? mean : cell[i + j]) > mean + 3 ? 1 : 0); // a margin: a flat band hashes the same under JPEG noise
    hex += v.toString(16);
  }
  return hex;
}

/** The share of a band of two grey pictures (rows y0..y1 of `cur`, the same rows of `prev`) that changed, mask ignored. */
export function bandChange(prev, cur, y0, y1, mask) {
  const a = Math.max(0, Math.round(y0));
  const b = Math.min(cur.h, Math.max(a + 1, Math.round(y1)));
  let total = 0;
  let changed = 0;
  for (let y = a; y < b; y++) {
    if (mask?.[y]) continue;
    total += cur.w;
    if (y >= prev.h) {
      changed += cur.w;
      continue;
    }
    for (let x = 0; x < cur.w; x++) if (Math.abs(cur.data[y * cur.w + x] - prev.data[y * prev.w + x]) > DELTA) changed++;
  }
  return total ? changed / total : 1;
}

/**
 * What a new shot of the page adds to the last frame.
 *  buf, buf2: two shots of the page 400 ms apart (rows that differ are animated); prevBuf: the last kept frame's picture
 *  (null for the first frame; prevMask its animated row ranges, prevH its height); sections: the page probe's sections in frame pixels.
 * Returns { keep, share, mask (row ranges, frame px), sections (with pxHash), areas ({ id: share }) }.
 */
export async function frameChange({ buf, buf2, prevBuf, prevMask = [], prevH, sections = [], frameH }) {
  const cur = await greyOf(buf);
  const second = buf2 ? await greyOf(buf2) : null;
  const rows = second ? animatedRows(cur, second) : new Uint8Array(cur.h);
  const mask = maskRanges(rows, cur, frameH || cur.h);
  const k = cur.h / (frameH || cur.h);
  const withHash = sections.map((s) => ({ ...s, pxHash: bandHash(cur, s.y * k, (s.y + s.h) * k, rows) }));
  if (!prevBuf) return { keep: true, share: 1, mask, sections: withHash, areas: {} };
  const prev = await greyOf(prevBuf);
  const pRows = new Uint8Array(prev.h);
  const pk = prev.h / (prevH || frameH || prev.h);
  for (const [a, b] of prevMask) for (let y = Math.floor(a * pk); y < Math.min(prev.h, Math.ceil(b * pk)); y++) pRows[y] = 1;
  const share = changedShare(prev, cur, rows, pRows);
  const areas = {};
  for (const s of withHash) areas[s.id] = +bandChange(prev, cur, s.y * k, (s.y + s.h) * k, rows).toFixed(3);
  return { keep: share > KEEP_SHARE, share, mask, sections: withHash, areas };
}
