// The logo reference library: 1,432 classified logos from kaankiziltug/logo-design-skill (MIT index; the logos are
// their owners' trademarks, fetched at a pinned commit for study sheets and never bundled).
import fs from "node:fs";
import path from "node:path";
import { dataDir } from "../../core/paths.mjs";
import { get } from "../../core/http.mjs";

let cache = null;
export function logoLibrary() {
  if (!cache) {
    try {
      cache = JSON.parse(fs.readFileSync(path.join(dataDir, "logo-library.json"), "utf8"));
    } catch {
      cache = { logos: [], stats: {} };
    }
  }
  return cache;
}

const norm = (s) => String(s || "").toLowerCase();
const has = (list, v) => !v || (Array.isArray(list) ? list : [list]).some((x) => norm(x).includes(norm(v)));

/** Filter and rank: every filter must match; the query scores brand, subject, note and techniques. */
export function searchLogos({ query, mark, technique, industry, mood, exemplary, limit = 12 } = {}, lib = logoLibrary()) {
  const words = norm(query).split(/[^a-z0-9-]+/).filter((w) => w.length > 2);
  return lib.logos
    .filter((l) => has(l.m, mark) && has(l.t, technique) && has(l.i, industry) && has(l.mo, mood) && (!exemplary || l.x))
    .map((l) => {
      const hay = norm([l.b, l.sub, l.note, ...(l.t || []), ...(l.g || []), l.s, l.i].join(" "));
      return { l, score: words.reduce((s, w) => s + (hay.includes(w) ? 2 : 0), 0) + (l.x ? 1 : 0) };
    })
    .filter((r) => !words.length || r.score > 1)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => r.l);
}

/** Counts per mark type, technique and industry: what to filter by. */
export function libraryFacets(lib = logoLibrary()) {
  const count = (fn) => {
    const m = {};
    for (const l of lib.logos) for (const v of [].concat(fn(l) || [])) m[v] = (m[v] || 0) + 1;
    return Object.entries(m).sort((a, b) => b[1] - a[1]);
  };
  return { marks: count((l) => l.m), techniques: count((l) => l.t), industries: count((l) => l.i), moods: count((l) => l.mo) };
}

export const logoSvgUrl = (f, lib = logoLibrary()) => `https://raw.githubusercontent.com/kaankiziltug/logo-design-skill/${lib.ref || "main"}/skills/logo-design/assets/library/svg/${encodeURIComponent(f)}.svg`;
export async function fetchLogoSvg(f) {
  return (await get(logoSvgUrl(f), { ttlMs: 30 * 86400e3 })).body;
}

/** Where a mark's construction sits against the library (anchor count percentiles). */
export function anchorBenchmark(anchors, square = true, lib = logoLibrary()) {
  const s = (square ? lib.stats?.anchors_square : lib.stats?.anchors_all) || null;
  if (!s) return "";
  const where = anchors <= s.p25 ? "leaner than 3/4 of the library" : anchors <= s.median ? "leaner than the library median" : anchors <= s.p75 ? "above the median" : anchors <= s.p90 ? "in the busiest quarter" : "busier than 9 in 10 library marks";
  return `${anchors} anchors: ${where} (${square ? "square" : "all"} marks: median ${s.median}, p75 ${s.p75}, p90 ${s.p90}).`;
}
