# Worked example: a style-1 team scene, built in code

This is the build-in-code method on one complete piece: a flat geometric team scene (family 1) written as a seeded Node script. It is the pattern for `art/src/<name>.mjs` plus the kit. Read it, copy it into the project as `art/src/team.mjs`, and change the parts (palette, props, poses, composition), not the method.

What the script shows:

- **The kit at the top.** One palette, one canvas, one ground y, one `U`, two stroke widths. Everything else is a multiple of these.
- **A seeded rng** (`rng(seed)`): every choice (jumper colours, skin, hair, wave phase, swirl placement) comes from it, so the same seed gives byte-identical output and a new seed gives a sibling.
- **Primitives as functions** (`halfDisc`, `arch`, `triangle`, `disc`, `liquidSquare`). Each returns markup computed from numbers; the liquid square tiles its bands exactly, so no clip path is needed.
- **A figure builder** (`person`) using two-bone reach (`reach`): give hands and feet target points and the elbows and knees are solved. Hands are aimed at points on the props, so they touch.
- **Rhythm** (`swirl`, `dotGrid`): a trochoid swirl through Catmull-Rom curves, and a dot grid.
- **Named layers** in z-order: `bg`, `rhythm`, `ground`, `props`, `figures`, `fg`.

Run it:

```
node art/src/team.mjs --seed 7 --out art/out/team.svg
```

Then, in order: `art_lint({ file: "art/out/team.svg", family: "flat-geometric", palette: [<the eight values in PALETTE>] })` (no errors, no warnings), `art_sheet({ files: ["art/out/team.svg"], sizes: [1, 0.25] })`, change the seed for the next variant, and `art_export` the chosen one.

## The script

```js
// flat-scene.mjs: a seeded generator for a style-1 (flat geometric) team scene.
//   node flat-scene.mjs --seed 7 --out art/out/team.svg
// Nothing here is recalled path data: every shape is computed from a few numbers.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// ---- the kit: palette, canvas, and the measurements everything else is a multiple of ----
export const PALETTE = { white: "#ffffff", ink: "#17171c", yellow: "#f6c431", coral: "#f2653d", cobalt: "#2848c8", teal: "#12a594", pink: "#f3a3c7", grey: "#c7cad2" };
const C = PALETTE;
const W = 1200;
const H = 800;
const GROUND = 650; // y of the one ground line
const U = 30; // head diameter: figures are 9.5 U tall, limbs 0.5 U thick
const LIMB = 16;
const HAIRLINE = 2; // the only other stroke width: swirls and the ground line

export function rng(seed) {
  let a = seed >>> 0; // mulberry32: small, seeded, the same numbers on every machine
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r1 = (n) => Math.round(n * 10) / 10;
const p2 = (p) => `${r1(p[0])} ${r1(p[1])}`;
const pick = (rand, list) => list[Math.floor(rand() * list.length)];
function shuffle(rand, list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// ---- two-bone reach: where the elbow or knee goes so a limb of two equal-ish bones touches a target ----
function reach(from, to, l1, l2, bend) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const d = Math.max(1, Math.hypot(dx, dy));
  const dd = Math.min(d, l1 + l2 - 0.5);
  const x = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd);
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const ux = dx / d;
  const uy = dy / d;
  return { joint: [from[0] + ux * x - uy * h * bend, from[1] + uy * x + ux * h * bend], end: [from[0] + ux * dd, from[1] + uy * dd] };
}

// ---- props: primitives, each returns { svg, ...anchors } ----
const halfDisc = (cx, baseY, r, fill) => ({ svg: `<path d="M${p2([cx - r, baseY])}A${r} ${r} 0 0 1 ${p2([cx + r, baseY])}Z" fill="${fill}"/>` });
const arch = (x, baseY, w, h, fill) => ({ svg: `<path d="M${p2([x, baseY])}V${r1(baseY - h + w / 2)}A${w / 2} ${w / 2} 0 0 1 ${p2([x + w, baseY - h + w / 2])}V${r1(baseY)}Z" fill="${fill}"/>` });
const triangle = (cx, baseY, w, h, fill) => ({ svg: `<path d="M${p2([cx - w / 2, baseY])}L${p2([cx, baseY - h])}L${p2([cx + w / 2, baseY])}Z" fill="${fill}"/>` });
const disc = (cx, cy, r, fill) => ({ svg: `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r}" fill="${fill}"/>` });

/** A square whose inside is bands of colour separated by sine curves: the "liquid" pattern. The bands tile the square exactly. */
function liquidSquare(x, y, s, fills, rand) {
  const n = fills.length;
  const amp = (s / n) * 0.32;
  const waves = 1 + Math.floor(rand() * 2);
  const phase = rand() * Math.PI * 2;
  const edge = (i) => {
    const pts = [];
    for (let k = 0; k <= 24; k++) {
      const t = k / 24;
      pts.push([x + t * s, y + (s * i) / n + (i === 0 || i === n ? 0 : amp * Math.sin(t * Math.PI * 2 * waves + phase + i * 1.3))]);
    }
    return pts;
  };
  let svg = "";
  for (let i = 0; i < n; i++) {
    const top = edge(i);
    const bottom = edge(i + 1).reverse();
    svg += `<path d="M${[...top, ...bottom].map(p2).join("L")}Z" fill="${fills[i]}"/>`;
  }
  return { svg, x, y, s };
}

// ---- people: long limbs, a small head, a hair mass, two dot eyes, hands on the props ----
function person({ id, x, face, hands, feet = [-34, 38], colors, rand }) {
  const hipY = GROUND - LIMB / 2 - 5.0 * U;
  const shoulderY = hipY - 3 * U;
  const hip = [x, hipY];
  const shoulder = [x + face * 0.1 * U, shoulderY];
  const head = [x + face * 0.2 * U, shoulderY - 0.45 * U - 0.5 * U];
  let g = "";
  // legs: thigh and shin 2.7 U each, knees bend toward the way the figure faces
  for (const dx of feet) {
    const leg = reach(hip, [x + dx, GROUND - LIMB / 2], 2.7 * U, 2.7 * U, face);
    g += `<path d="M${p2(hip)}L${p2(leg.joint)}L${p2(leg.end)}" fill="none" stroke="${colors.legs}" stroke-width="${LIMB}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  // torso: a trapezoid, wider at the shoulders, soft top corners
  const hw = 0.75 * U;
  const sw = 0.95 * U;
  g += `<path d="M${p2([x - hw, hipY])}L${p2([x - sw, shoulderY + 6])}Q${p2([x - sw, shoulderY])} ${p2([x - sw + 6, shoulderY])}L${p2([x + sw - 6, shoulderY])}Q${p2([x + sw, shoulderY])} ${p2([x + sw, shoulderY + 6])}L${p2([x + hw, hipY])}Z" fill="${colors.top}"/>`;
  // arms: upper arm and forearm 2.1 U, so the hands hang near the knees; each hand goes to its target on a prop
  hands.forEach((target, i) => {
    const s = [shoulder[0] + (i === 0 ? -1 : 1) * 0.62 * U, shoulder[1] + 0.3 * U];
    const arm = reach(s, target, 2.1 * U, 2.1 * U, -face);
    g += `<path d="M${p2(s)}L${p2(arm.joint)}L${p2(arm.end)}" fill="none" stroke="${colors.top}" stroke-width="${LIMB}" stroke-linecap="round" stroke-linejoin="round"/>`;
    g += `<circle cx="${r1(arm.end[0])}" cy="${r1(arm.end[1])}" r="${0.3 * U}" fill="${colors.skin}"/>`;
  });
  // neck, head, hair, eyes
  g += `<rect x="${r1(head[0] - 5)}" y="${r1(head[1])}" width="10" height="${r1(shoulderY - head[1] + 2)}" fill="${colors.skin}"/>`;
  g += `<circle cx="${r1(head[0])}" cy="${r1(head[1])}" r="${U / 2}" fill="${colors.skin}"/>`;
  const r = U / 2;
  const style = pick(rand, ["cap", "bun", "long"]);
  const hr = r1(r * 1.08);
  g += `<path d="M${p2([head[0] - hr, head[1] + 2])}A${hr} ${hr} 0 0 1 ${p2([head[0] + hr, head[1] + 2])}Z" fill="${colors.hair}"/>`;
  if (style === "bun") g += `<circle cx="${r1(head[0] - face * r * 0.55)}" cy="${r1(head[1] - r * 1.15)}" r="${r1(r * 0.5)}" fill="${colors.hair}"/>`;
  if (style === "long") g += `<rect x="${r1(face > 0 ? head[0] - hr : head[0] + hr - r * 0.5)}" y="${r1(head[1])}" width="${r * 0.5}" height="${r1(r * 1.6)}" rx="${r * 0.25}" fill="${colors.hair}"/>`;
  for (const k of [-0.3, 0.3]) g += `<circle cx="${r1(head[0] + face * r * 0.25 + k * r)}" cy="${r1(head[1] + r * 0.15)}" r="1.9" fill="${C.ink}"/>`;
  return `<g id="${id}">${g}</g>`;
}

// ---- line work: a looping swirl (a trochoid through smooth curves) and dot grids ----
function swirl(x0, y0, length, loops, radius, tilt) {
  const pts = [];
  const steps = loops * 12;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const th = t * loops * Math.PI * 2;
    const x = length * t + radius * Math.sin(th);
    const y = -radius * Math.cos(th) * 0.9 + radius * 0.9 + Math.sin(t * Math.PI * 2) * radius * 0.6;
    pts.push([x0 + x * Math.cos(tilt) - y * Math.sin(tilt), y0 + x * Math.sin(tilt) + y * Math.cos(tilt)]);
  }
  let d = `M${p2(pts[0])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, q, p3] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
    d += `C${p2([p1[0] + (q[0] - p0[0]) / 6, p1[1] + (q[1] - p0[1]) / 6])} ${p2([q[0] - (p3[0] - p1[0]) / 6, q[1] - (p3[1] - p1[1]) / 6])} ${p2(q)}`;
  }
  return `<path d="${d}" fill="none" stroke="${C.grey}" stroke-width="${HAIRLINE}" stroke-linecap="round"/>`;
}
function dotGrid(x, y, cols, rows, gap) {
  let s = "";
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) s += `<circle cx="${x + i * gap}" cy="${y + j * gap}" r="2.2" fill="${C.grey}"/>`;
  return s;
}

/** The whole scene. Same seed, same file. */
export function scene(seed = 1) {
  const rand = rng(seed);
  const tops = shuffle(rand, [C.coral, C.teal, C.pink]); // the jumpers: never the cobalt of the arch behind figure A
  const skin = (i) => shuffle(rand, [C.coral, C.pink, C.yellow].filter((c) => c !== tops[i]))[0];
  const hair = () => pick(rand, [C.ink, C.ink, C.cobalt]);

  // props first, so the hands that hold them are drawn on top
  const sqY = GROUND - 8 * U;
  const sq = liquidSquare(300, sqY, 170, [C.teal, C.yellow, C.pink, C.cobalt], rand);
  const domeY = GROUND - 9.5 * U - 70;
  const dome = halfDisc(640, domeY, 120, C.yellow);
  const arc = arch(70, GROUND, 170, 300, C.cobalt);
  const tri = triangle(830, GROUND, 150, 210, C.coral);
  const ball = disc(1026, GROUND - 8.4 * U, 40, C.cobalt);

  const figures =
    person({ id: "figure-a", x: 220, face: 1, hands: [[sq.x + 4, sqY + 50], [sq.x + 4, sqY + 120]], colors: { top: tops[0], legs: C.ink, skin: skin(0), hair: hair() }, rand }) +
    person({ id: "figure-b", x: 650, face: -1, hands: [[620, domeY + 4], [680, domeY + 4]], feet: [-26, 30], colors: { top: tops[1], legs: C.ink, skin: skin(1), hair: hair() }, rand }) +
    person({ id: "figure-c", x: 960, face: -1, hands: [[1004, GROUND - 8.4 * U + 36], [1054, GROUND - 8.4 * U + 24]], feet: [-30, 34], colors: { top: tops[2], legs: C.ink, skin: skin(2), hair: hair() }, rand });

  const rhythm =
    swirl(90 + rand() * 40, 250 + rand() * 40, 440, 3, 38, -0.12) +
    swirl(700 + rand() * 40, 150 + rand() * 30, 420, 3, 34, 0.1) +
    swirl(380 + rand() * 40, 470 + rand() * 30, 300, 2, 26, 0.08) +
    dotGrid(80, 90, 8, 5, 24) +
    dotGrid(1010, 480, 7, 5, 24);

  const fg = `<circle cx="540" cy="${GROUND + 36}" r="7" fill="${C.coral}"/><circle cx="770" cy="${GROUND + 50}" r="5" fill="${C.yellow}"/>`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">` +
    `<g id="bg"><rect width="${W}" height="${H}" fill="${C.white}"/></g>` +
    `<g id="rhythm">${rhythm}</g>` +
    `<g id="ground"><path d="M40 ${GROUND}H${W - 40}" stroke="${C.ink}" stroke-width="${HAIRLINE}" stroke-linecap="round" fill="none"/></g>` +
    `<g id="props">${arc.svg}${tri.svg}${sq.svg}${dome.svg}${ball.svg}</g>` +
    `<g id="figures">${figures}</g>` +
    `<g id="fg">${fg}</g>` +
    `</svg>
`
  );
}

// CLI: node flat-scene.mjs --seed 7 --out art/out/team.svg
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d);
  const out = path.resolve(arg("--out", "team.svg"));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, scene(Number(arg("--seed", 1))));
  console.log(`wrote ${out}`);
}
```

## How to turn it into your piece

1. Copy the kit constants into `art/src/kit.mjs` and export them with `rng`, `reach`, the primitives and `person`; `art/src/team.mjs` imports them. Spots and the empty state import the same kit.
2. Replace `PALETTE` with the project's palette and write it in `ART.md`. Keep the roles: ink for legs, hair and the ground line; one big cool prop; one hopeful warm shape; the grey for line work.
3. Replace the props with shapes from the client's subject (its product, material or verb), still as half-disc, arch, triangle, circle or the liquid square. The Signature repeats: every figure holds or leans on a primitive.
4. Re-aim the hand and foot targets for each pose (`art/figures` lists the common ones). Check each hand touches its prop on `art_sheet`.
5. Keep the lint at zero: if a gap warning appears, move the shapes 8 units apart or let them overlap.
6. Never edit the SVG by hand. Change the script and run it again.
