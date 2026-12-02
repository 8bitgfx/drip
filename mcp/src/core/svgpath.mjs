// SVG path geometry without a browser: parse `d` (every command, absolute and relative, arcs included), flatten it to
// polylines, and measure them (area, bounding box, the horizontal span at a height). Used by the calligram tools.

const ARGS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };

/** Parse a path's d into absolute commands [{ c, v: [...] }] (H/V/S/T kept, arcs kept as A). */
export function parsePath(d) {
  const tokens = String(d).match(/[a-df-z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/gi) || [];
  const out = [];
  let i = 0;
  let cmd = null;
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  while (i < tokens.length) {
    if (/[a-z]/i.test(tokens[i])) cmd = tokens[i++];
    if (!cmd) throw new Error("path data must start with a command");
    const up = cmd.toUpperCase();
    const rel = cmd !== up;
    if (up === "Z") {
      out.push({ c: "Z", v: [] });
      x = sx;
      y = sy;
      cmd = null;
      continue;
    }
    const n = ARGS[up];
    const v = tokens.slice(i, i + n).map(Number);
    if (v.length < n || v.some((k) => Number.isNaN(k))) break;
    i += n;
    if (up === "H") v[0] += rel ? x : 0;
    else if (up === "V") v[0] += rel ? y : 0;
    else if (up === "A") {
      if (rel) {
        v[5] += x;
        v[6] += y;
      }
    } else if (rel) for (let k = 0; k < n; k += 2) {
      v[k] += x;
      v[k + 1] += y;
    }
    out.push({ c: up, v });
    if (up === "H") x = v[0];
    else if (up === "V") y = v[0];
    else {
      x = v[n - 2];
      y = v[n - 1];
    }
    if (up === "M") {
      sx = x;
      sy = y;
      cmd = rel ? "l" : "L"; // extra pairs after M are line-tos
    }
  }
  return out;
}

const cubic = (p0, p1, p2, p3, t) => {
  const u = 1 - t;
  return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]];
};
const quad = (p0, p1, p2, t) => {
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
};

/** Points along an SVG arc (endpoint parameterisation, SVG spec F.6.5). */
function arcPoints(p0, [rx, ry, rot, large, sweep, x, y], steps) {
  if (!rx || !ry) return [[x, y]];
  const phi = (rot * Math.PI) / 180;
  const cos = Math.cos(phi);
  const sin = Math.sin(phi);
  const dx = (p0[0] - x) / 2;
  const dy = (p0[1] - y) / 2;
  const x1 = cos * dx + sin * dy;
  const y1 = -sin * dx + cos * dy;
  rx = Math.abs(rx);
  ry = Math.abs(ry);
  const lam = (x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry);
  if (lam > 1) {
    rx *= Math.sqrt(lam);
    ry *= Math.sqrt(lam);
  }
  const sign = large !== sweep ? 1 : -1;
  const num = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1;
  const co = sign * Math.sqrt(Math.max(0, num / (rx * rx * y1 * y1 + ry * ry * x1 * x1)));
  const cx1 = (co * rx * y1) / ry;
  const cy1 = (-co * ry * x1) / rx;
  const cx = cos * cx1 - sin * cy1 + (p0[0] + x) / 2;
  const cy = sin * cx1 + cos * cy1 + (p0[1] + y) / 2;
  const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  const t1 = ang(1, 0, (x1 - cx1) / rx, (y1 - cy1) / ry);
  let dt = ang((x1 - cx1) / rx, (y1 - cy1) / ry, (-x1 - cx1) / rx, (-y1 - cy1) / ry);
  if (!sweep && dt > 0) dt -= 2 * Math.PI;
  if (sweep && dt < 0) dt += 2 * Math.PI;
  const pts = [];
  for (let k = 1; k <= steps; k++) {
    const t = t1 + (dt * k) / steps;
    pts.push([cx + rx * Math.cos(t) * cos - ry * Math.sin(t) * sin, cy + rx * Math.cos(t) * sin + ry * Math.sin(t) * cos]);
  }
  return pts;
}

/** Flatten absolute commands to polylines: [[ [x,y], ... ], ...], one per subpath. */
export function flatten(cmds, steps = 12) {
  const polys = [];
  let cur = null;
  let p = [0, 0];
  let start = [0, 0];
  let lastCtrl = null;
  let lastQ = null;
  for (const { c, v } of cmds) {
    if (c === "M") {
      cur = [[v[0], v[1]]];
      polys.push(cur);
      p = start = [v[0], v[1]];
      lastCtrl = lastQ = null;
      continue;
    }
    if (!cur) {
      cur = [p.slice()];
      polys.push(cur);
    }
    if (c === "Z") {
      p = start.slice();
      lastCtrl = lastQ = null;
      cur = null;
      continue;
    }
    if (c === "L" || c === "H" || c === "V") {
      p = c === "L" ? [v[0], v[1]] : c === "H" ? [v[0], p[1]] : [p[0], v[0]];
      cur.push(p);
      lastCtrl = lastQ = null;
    } else if (c === "C" || c === "S") {
      const c1 = c === "C" ? [v[0], v[1]] : lastCtrl ? [2 * p[0] - lastCtrl[0], 2 * p[1] - lastCtrl[1]] : p;
      const c2 = c === "C" ? [v[2], v[3]] : [v[0], v[1]];
      const end = c === "C" ? [v[4], v[5]] : [v[2], v[3]];
      for (let k = 1; k <= steps; k++) cur.push(cubic(p, c1, c2, end, k / steps));
      lastCtrl = c2;
      lastQ = null;
      p = end;
    } else if (c === "Q" || c === "T") {
      const c1 = c === "Q" ? [v[0], v[1]] : lastQ ? [2 * p[0] - lastQ[0], 2 * p[1] - lastQ[1]] : p;
      const end = c === "Q" ? [v[2], v[3]] : [v[0], v[1]];
      for (let k = 1; k <= steps; k++) cur.push(quad(p, c1, end, k / steps));
      lastQ = c1;
      lastCtrl = null;
      p = end;
    } else if (c === "A") {
      for (const q of arcPoints(p, v, steps * 2)) cur.push(q);
      p = [v[5], v[6]];
      lastCtrl = lastQ = null;
    }
  }
  return polys.filter((q) => q.length > 2);
}

/** Split edges longer than maxLen, so a warp can bend a straight side. */
export function densify(pts, maxLen) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    out.push(a);
    const n = Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1]) / maxLen);
    for (let k = 1; k <= n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / (n + 1), a[1] + ((b[1] - a[1]) * k) / (n + 1)]);
  }
  return out;
}

/** Signed area of a polygon (shoelace). */
export const polyArea = (pts) => pts.reduce((s, [x, y], i) => {
  const [x2, y2] = pts[(i + 1) % pts.length];
  return s + x * y2 - x2 * y;
}, 0) / 2;

export function bbox(polys) {
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
  for (const q of polys) for (const [x, y] of q) {
    if (x < x1) x1 = x;
    if (y < y1) y1 = y;
    if (x > x2) x2 = x;
    if (y > y2) y2 = y;
  }
  return { x1, y1, x2, y2, w: x2 - x1, h: y2 - y1 };
}

/** The outermost [left, right] the polygons cover at height y, or null. */
export function spanAt(polys, y) {
  let lo = Infinity;
  let hi = -Infinity;
  for (const q of polys)
    for (let i = 0; i < q.length; i++) {
      const [ax, ay] = q[i];
      const [bx, by] = q[(i + 1) % q.length];
      if ((ay <= y && by > y) || (by <= y && ay > y)) {
        const x = ax + ((y - ay) / (by - ay)) * (bx - ax);
        if (x < lo) lo = x;
        if (x > hi) hi = x;
      }
    }
  return hi > lo ? [lo, hi] : null;
}

/** Polylines back to path data, coordinates rounded to `dp` decimals. */
export const toD = (polys, dp = 1) => polys.map((q) => `M${q.map(([x, y]) => `${+x.toFixed(dp)} ${+y.toFixed(dp)}`).join("L")}Z`).join("");

/** <circle>, <ellipse> and <rect> as path data, so a silhouette can be built from primitives. */
export function shapeToD(tag, a) {
  const n = (k, d = 0) => Number(a[k] ?? d);
  if (tag === "circle" || tag === "ellipse") {
    const cx = n("cx"), cy = n("cy"), rx = tag === "circle" ? n("r") : n("rx"), ry = tag === "circle" ? n("r") : n("ry");
    return `M${cx - rx} ${cy}A${rx} ${ry} 0 1 0 ${cx + rx} ${cy}A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}Z`;
  }
  if (tag === "rect") return `M${n("x")} ${n("y")}H${n("x") + n("width")}V${n("y") + n("height")}H${n("x")}Z`;
  return "";
}
