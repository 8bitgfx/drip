# Colour, lockups and deliverables

All of this happens **after** the user picked a mark. The pick is locked: lockups, colour and exports may not redraw it. If you see a flaw while exporting, stop and ask ("The Q's tail fills in at 16px. Fix it before export?"). Never fix silently.

## Colour
1. From the locked black master, choose **one brand colour** from the brief's world (`palette_generate` or `palette_from_image`), plus black and white. A second colour needs a job; three need a system.
2. **Flat fills** on every version (`drip_guide logo/flat-mark`). Gradients live in brand imagery, never in or behind the mark.
3. `palette_check` on white and the dark ground: marks at least 3:1, small wordmarks 4.5:1.
4. Leave the category's crowded hue (`logo/cliches`); keep existing colour equity in a redesign; check cultures (white mourns in parts of East Asia, red is luck in China, a loss in finance).
5. Main and accent differ in **value**, not only hue (greyscale, colour-blind viewers).
6. Specify HEX, RGB, CMYK (whole percentages), Pantone where vivid. Neon, saturated greens, electric blues print dull in CMYK; check early; Pantone is approximate until proofed.
7. Define primary (colour on light), reversed (white or a lighter ramp step on dark), mono black, mono white.

## Lockups

| Lockup | Use |
|---|---|
| Horizontal (symbol left) | Headers, docs, email signatures |
| Stacked (symbol above, centred) | Square spaces, splash, merch |
| Wordmark only | Name must be read, space is wide |
| Symbol only | App icon, favicon, avatar, social |

**Align to font metrics, measured** (from `logo_outline`): symbol height = cap height, or ascender to baseline, or x-height × 2 (pick one, state it); top on the ascender or cap line, bottom on the baseline; hanging parts (drips, tails) go below like a descender; round symbols overshoot 1-3%.

Symbol and type share DNA (weight, radius, angle) without copying. **Tagline**: far smaller, beside or below, fixed ratio, a version without, dropped small. **Busy or photo ground**: an outline or a container matching the mark's proportions.

**Gap** between symbol and wordmark is a measured unit (stem width × 3, or cap height × 0.5); write it down.

**Clear space** is a named unit from the mark ("x = cap height; keep 1x free on all sides"), drawn in BRAND.md. **Minimums**: symbol 16px (favicon variant if needed), horizontal lockup 80-100px wide on screen, 20-25mm in print.

## The file set
```
brand/
  logo/
    master/   locked black masters (symbol.svg, wordmark.svg) + concepts.mjs + versions
    svg/      logo-horizontal, logo-stacked, wordmark, symbol; each plain, -reversed, -mono-black, -mono-white
    png/      every SVG at 512, 1024, 2048px wide, transparent
  icons/
    favicon.ico (16, 32, 48)   icon.svg   apple-touch-icon.png 180x180, solid background
    icon-192.png  icon-512.png  icon-maskable-512.png (mark in the central 80%, full-bleed ground)
  social/
    og-image.png 1200x630   avatar.png 800x800 (survives a circle crop)
  BRAND.md
```
SVG exports: outlined text only, no filters, no raster, `viewBox` set, ids `icon` and `wordmark` kept. Render PNGs from the SVGs, never screenshots.

- The 16px favicon is often a **separate drawing**: fewer elements, strokes at least 2px (32 units), sometimes just the initial. Test in a real tab on light and dark chrome.
- App icon: symbol at 60-70% of the square on a solid ground; check platform masks don't clip it.

## BRAND.md
Short and factual. **The mark** (concept sentence, type, date picked, critic score); **Construction** (grid 256, angles, stroke units, overshoot, horizontals -6%, reversed -4%, wordmark font + weight + licence, tracking, lockup rule, gap); **Colour** (hex values, `palette_check` results); **Use** (clear space, minimum sizes, don'ts); **Files**; **History** (concepts considered and why they lost, one line each).

**Hand-off**: one image (lockup light + dark + favicon at 16/32), the critic's words, what is left (trademark search, CMYK/Pantone), the files; then `drip_end`.

## Beyond the mark (only when asked)
- **Sub-brands**: branded house, endorsed (own mark, visible parent link) or house of brands; vary one dimension at a time.
- **Dynamic**: fixed frame with changing content, or fixed type with a changing symbol; keep 2+ anchors constant.
- **Pattern**: from a fragment, grid or key angle of the mark, never a copy.
- **Motion**: a resolve identical to the master, 1-3 seconds.
- **Guidelines**: more do than don't. Misuse: stretch, recolour, rotate, effects, rearranged lockup, outline, busy ground without a device. Say which file goes where.

## Done when
- [ ] Colour chosen after the black mark; flat; contrast checked on light and dark.
- [ ] Lockups on measured metrics; gap and clear space defined as units.
- [ ] Full SVG + PNG set, favicon (tested at real size), app icons, social images exported from SVG.
- [ ] BRAND.md written; the locked mark was not redrawn.
