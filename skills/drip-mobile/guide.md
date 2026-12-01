# Mobile

A good mobile experience feels installed, not embedded. Taps answer instantly; nothing flashes grey; hover doesn't stick; the layout fits the visible screen as browser chrome moves; content clears the notch while backgrounds run edge to edge; inputs bring the right keyboard without zoom; the most-used things sit under the thumb. On native, the app speaks the platform's language.

## The procedure

1. **Name the context.** Mobile web, PWA, or native (which platforms)? One-handed or at rest? Tablet and foldable too? No Drip task yet: `drip_start`.
2. **Ship the baseline first** (below), before the first component.
3. **References.** `refs_search` "mobile" + the screen; `refs_view` 6 to 10 real-app shots. Note navigation model, thumb placement, sheet use.
4. **Restructure, don't shrink.** One column, priority order, navigation in reach, secondary content behind disclosure (`mobile/patterns`).
5. **Build with capability queries,** never device sniffing: `(hover)`, `(pointer)`, `env()`, `dvh`, `display-mode`.
6. **Screenshot** with `fitcheck_shot` at 390x844, 360x780 and 320 wide, keyboard closed and, where possible, open. Landscape once.
7. **Test on hardware** (`mobile/native-feel`). Native: simulator for breadth, a device for gestures and performance.
8. **Report** what was verified on a device and what only in code. `fitcheck_lint`, then `fitcheck_done`.

## The baseline

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#fbfbfa">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0b0b0c">
<meta name="color-scheme" content="light dark">
```

```css
html { -webkit-text-size-adjust: 100%; -webkit-tap-highlight-color: transparent; }
input, select, textarea { font-size: max(16px, 1rem); }
:where(button, a, [role="button"], label, summary) { touch-action: manipulation; }
:where(button, [role="button"], [role="tab"]) { -webkit-user-select: none; user-select: none; }
@media (hover: hover) and (pointer: fine) { /* every :hover rule lives here */ }
```

- `interactive-widget=resizes-content`: the keyboard shrinks the layout on Chrome Android, so bottom-pinned inputs rise with it.
- `theme-color` is the top-of-page colour, not the brand colour. Tailwind v4's `hover:` is already gated; plain CSS hover is not.
- `overscroll-behavior: none` on `html` only for app-like screens.

## The craft

### Touch targets

| Platform | Minimum | Spacing |
|---|---|---|
| iOS | 44 x 44 pt | 8pt+ |
| Android | 48 x 48 dp | 8dp+ |
| Mobile web | 44 x 44 CSS px (WCAG 2.2 AA floor 24px) | 8px+ |

Grow the hit area, not the icon (`::after { inset: -10px }`). **Do** a 20px icon in a 44px button. **Don't** put three 24px icons 4px apart.

### Thumb zones

Bottom: primary actions, tab bar, composer. Middle: content. Top: titles, back, search entry, rare or destructive actions (Delete in a menu, not beside Save).

### Press feedback

Starts on press, not release: `:active` (or `pointerdown`), 120-150ms `ease-out`, scale 0.97-0.98 or a darker fill (lists: fill, no scale). Release triggers; sliding off cancels.

### Viewport units and safe areas

| Unit | Use for |
|---|---|
| `100svh` | Marketing heroes, first screens |
| `100dvh` | App shells, full-height sheets, chat |
| `100lvh` / `100vh` | Almost never; overflows on load |

- Without `viewport-fit=cover` every `env(safe-area-inset-*)` is 0.
- Pad content, not backgrounds: headers `padding-top: env(safe-area-inset-top)`, tab bars and sheets `padding-bottom: max(12px, env(safe-area-inset-bottom))`. Nothing tappable in the bottom 34pt of a Face ID iPhone except the bar's own padding.

### Text and inputs

- Body 16px minimum on web (iOS 17pt, Android 16sp); honour user text size; test at 130% and largest.
- Every field: right `type`, `inputmode`, `autocomplete` (`one-time-code`, `street-address`), `autocapitalize="none"` and `autocorrect="off"` on usernames and codes, `enterkeyhint`. Attribute table: `mobile/native-feel`.
- The focused field stays visible above the keyboard; the primary button follows the keyboard or sits under the last field.

### Scrolling, gestures, selection

- Inner scrollers: `overscroll-behavior: contain`. Carousels: `scroll-snap-type: x mandatory`; swipe surfaces `touch-action: pan-y`. Never non-passive `touchmove` + `preventDefault`.
- No horizontal swipes within ~20px of the left edge (iOS back). Every swipe action also exists as a visible button or menu item.
- Controls: `user-select: none; -webkit-touch-callout: none`. Content (addresses, order numbers, messages) stays selectable; never on `body`.

### Performance

4x CPU throttling; animate only `transform` and `opacity`; interaction JS under 100ms; `srcset`, AVIF/WebP, lazy below the fold; 2 font files, `swap`.

### Native platforms

Tab bar (iOS) vs navigation bar (Android), detent sheets vs bottom sheets, SF Symbols vs Material Symbols. Translate idioms; never transplant one platform onto the other (`mobile/patterns`).

## Slop for this craft

Slop in general: `rules/slop-tells`. Mobile-specific:

| Tell | Fix |
|---|---|
| Button stays highlighted; grey flash on tap | Gate hover in `(hover: hover) and (pointer: fine)`; transparent tap highlight + `:active` |
| Page zooms on input focus | 16px inputs; never `maximum-scale=1` |
| Bottom button under Safari toolbar; text under notch | `100dvh` shell, `viewport-fit=cover`, safe-area padding |
| 12px text and 28px buttons copied from desktop | 16px text, 44px targets, fewer items |
| "Tested in Chrome device mode" | A real phone, with what was verified stated |

## Done when

- [ ] Baseline meta and CSS in; no `user-scalable=no` or `maximum-scale`.
- [ ] Every tappable element 44px (48dp Android), 8px apart, with a pressed state; no ungated hover.
- [ ] Full-height layouts use `dvh`/`svh`; fixed bars and sheets clear safe areas in portrait and landscape.
- [ ] Right keyboard without zoom; primary actions in thumb reach; gestures have visible alternatives.
- [ ] Screenshots at 390, 360, 320 clean; real-device check reported or gaps named; `fitcheck_lint` clean, `fitcheck_done` returned.

## Reference guides

`mobile/native-feel` (platform layer on the web, PWA, testing); `mobile/patterns` (navigation, sheets, gestures, lists, forms, native conventions).

## Sources

mobile-native (Emil Kowalski's notes; licence unknown, paraphrased only). Impeccable (Apache-2.0), UI UX Pro Max and Taste Skill (MIT).
