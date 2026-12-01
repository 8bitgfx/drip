# Imagery: treatment and code

One treatment per page, in CSS so a replaced image inherits it.

## 1. Pick one treatment

| Treatment | When | How |
|---|---|---|
| Natural | Most pages | No filter; pick matching frames |
| Warm / muted / mono | Craft / editorial / text-heavy | `sepia(0.12) saturate(1.05)` / `saturate(0.7) contrast(0.95)` / `grayscale(1) contrast(1.05)` as `filter` |
| Duotone / tint | Bold direction, system colours | Section 5 |

Never natural beside duotone. Colour-led products (food, fashion) stay natural. Duotone flattens pale subjects. Measure text contrast on the treated result.

## 2. Crop in CSS, not in the file

```css
.frame { aspect-ratio: 4 / 5; overflow: hidden; border-radius: var(--radius-image, 8px); }
.frame > img { width: 100%; height: 100%; object-fit: cover; object-position: 60% 40%; }
```

Phone art direction:

```html
<picture>
  <source media="(max-width: 639px)" srcset="hero-4x5-780.avif 780w, hero-4x5-1170.avif 1170w" sizes="100vw" type="image/avif">
  <img src="hero-16x9-1440.jpg" srcset="hero-16x9-1440.avif 1440w, hero-16x9-2880.avif 2880w" sizes="100vw" width="1440" height="810" alt="Head roaster at the drum roaster" fetchpriority="high">
</picture>
```

## 3. Frames

One radius for every photo. Pale photos get an inset hairline: `outline: 1px solid color-mix(in oklch, var(--ink) 8%, transparent); outline-offset: -1px;`

## 4. Scrims for text over images

Only behind the text side, fading from the text's edge:

```css
.hero { position: relative; isolation: isolate; }
.hero > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: -2; }
.hero::before { content: ""; position: absolute; inset: 0; z-index: -1;
  background: linear-gradient(to right,
    color-mix(in oklch, var(--ink) 60%, transparent) 0%,
    color-mix(in oklch, var(--ink) 30%, transparent) 40%, transparent 70%); }
```

Do: 35-65% system ink at the text edge, text on the calm third. Don't: a flat 50-70% black overlay or pure `#000`. Check the brightest pixel behind the text: 4.5:1 (3:1 at 24px+).

## 5. Duotone and tint

```css
.duotone { position: relative; isolation: isolate; overflow: hidden; background: var(--duo-light); }
.duotone > img { display: block; filter: grayscale(1) contrast(1.1); mix-blend-mode: multiply; }
.duotone::after { content: ""; position: absolute; inset: 0; pointer-events: none;
  background: var(--duo-dark); mix-blend-mode: lighten; }
```

`--duo-dark` and `--duo-light` come from the system, never default violet and pink. Single tint: keep only the `multiply` layer.

## 6. Grain and texture

One texture family per page; opacity 0.08 or less page-wide, up to 0.15 inside one band, 0.05 or nothing under body text; never animated; `pointer-events: none`; no image request. `gradient_mesh` returns a mesh plus grain.

```css
.grain { position: relative; isolation: isolate; }
.grain::after { content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 1; opacity: 0.07; background-size: 200px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 9 -4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }
```

## 7. Hover

Only an image in a linked card responds: scale 1.02-1.03 over 300ms ease-out inside an `overflow: hidden` frame, under `@media (hover: hover) and (prefers-reduced-motion: no-preference)`. No tilt or Ken Burns. Curves: `drip_guide interaction/motion`.

## 8. Responsive images in code

```html
<img src="beans-1200.jpg" srcset="beans-800.avif 800w, beans-1200.avif 1200w"
     sizes="(min-width: 1024px) 50vw, 100vw" width="1200" height="1500" alt="Green and roasted beans" loading="lazy">
```

Next.js: `<Image ... priority sizes="100vw" fill />` for the hero.

Rules: `sizes` matches the real layout width; largest `srcset` entry at most 2x the shown width; `width`/`height` always; a surface colour behind the frame. Weights and formats: main imagery guide.

## Sources

Hallmark and Taste Skill (MIT) references. Code is Drip's own.
