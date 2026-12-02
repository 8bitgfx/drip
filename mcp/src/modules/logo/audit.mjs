// Geometry checks on a logo SVG for logo_test, adapted from logo-design-skill's svg_audit.py (MIT) to Drip's rules:
// near-miss angles, details too small to survive, artwork past the viewBox, off-centre or tiny in its canvas,
// and things a mark must not contain (live text, raster images, foreignObject, strokes left unoutlined).
import { bbox, flatten, parsePath, shapeToD } from "../../core/svgpath.mjs";

export function auditLogo(svg) {
  const out = [];
  const vb = (svg.match(/viewBox="([^"]+)"/) || [])[1]?.split(/[\s,]+/).map(Number);
  if (!vb || vb.length !== 4) return ["no viewBox: add one (Drip builds on 0 0 256 256)"];
  const [vx, vy, vw, vh] = vb;
  const long = Math.max(vw, vh);
  if (/<text\b/i.test(svg)) out.push("live <text>: outline it (logo_outline); fonts don't travel with an SVG");
  if (/<image\b/i.test(svg)) out.push("a raster <image> inside the mark: a logo is vector shapes only");
  if (/<foreignObject\b/i.test(svg)) out.push("<foreignObject>: not a shape; remove it");
  if (/\sstroke="(?!none)[^"]+"|stroke\s*:\s*(?!none)/i.test(svg) && !/stroke="none"/i.test(svg)) out.push("strokes: outline them into filled shapes, so the mark scales without changing weight");
  const polys = [];
  for (const m of svg.matchAll(/<(path|circle|ellipse|rect)\b([^>]*?)\/?>/g)) {
    const a = Object.fromEntries([...m[2].matchAll(/([\w:-]+)\s*=\s*"([^"]*)"/g)].map((x) => [x[1], x[2]]));
    const d = m[1] === "path" ? a.d : shapeToD(m[1], a);
    if (d) for (const q of flatten(parsePath(d), 8)) polys.push(q);
  }
  if (!polys.length) return out;
  const b = bbox(polys);
  // Artwork past the viewBox.
  const over = Math.max(vx - b.x1, vy - b.y1, b.x2 - (vx + vw), b.y2 - (vy + vh));
  if (over > long * 0.01) out.push(`artwork runs ${over.toFixed(1)} units past the viewBox: fit it inside (Drip keeps a 16-unit margin on 256)`);
  // Off-centre and small in a square canvas.
  const dx = Math.abs(b.x1 - vx - (vx + vw - b.x2));
  const dy = Math.abs(b.y1 - vy - (vy + vh - b.y2));
  if (Math.max(dx, dy) > long * 0.03) out.push(`off-centre by ${Math.max(dx, dy).toFixed(1)} units (${dx > dy ? "left/right" : "top/bottom"}): centre it, then correct optically`);
  if (Math.abs(vw / vh - 1) < 0.05 && (b.w * b.h) / (vw * vh) < 0.35) out.push(`the mark fills ${Math.round(((b.w * b.h) / (vw * vh)) * 100)}% of its square canvas: scale it up (it will look tiny as an icon)`);
  // Details that won't survive small sizes: Drip's rule is 16 units on a 256 canvas (1/16).
  const tiny = polys.filter((q) => {
    const k = bbox([q]);
    return Math.max(k.w, k.h) < long / 16;
  }).length;
  if (tiny) out.push(`${tiny} detail${tiny > 1 ? "s" : ""} under ${(long / 16).toFixed(0)} units: they vanish at 32px; enlarge or remove`);
  // Straight edges a hair off a clean angle (0.3-3 degrees from a multiple of 15).
  let near = 0;
  for (const q of polys)
    for (let i = 0; i < q.length; i++) {
      const [x1, y1] = q[i];
      const [x2, y2] = q[(i + 1) % q.length];
      if (Math.hypot(x2 - x1, y2 - y1) < long * 0.04) continue;
      const ang = ((Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI + 360) % 15;
      const off = Math.min(ang, 15 - ang);
      if (off > 0.3 && off < 3) near++;
    }
  if (near) out.push(`${near} straight edge${near > 1 ? "s" : ""} 0.3-3 degrees off a clean angle: snap to 0/15/30/45/90 or make the tilt deliberate (5+ degrees)`);
  return out;
}
