# Mobile: native feel on the web

The platform layer: viewport, touch, scroll, safe areas, keyboard, browser chrome. Prefer CSS and meta tags over JavaScript, capabilities over device detection. Baseline snippets: `drip_guide mobile`.

## Symptom table

| You see | Cause | Fix |
|---|---|---|
| Tapped button stays "hovered" | Touch keeps `:hover` after a tap | Hover inside `@media (hover: hover) and (pointer: fine)` |
| Grey/blue flash on tap | Browser tap highlight | `-webkit-tap-highlight-color: transparent` plus your own `:active` |
| Bottom button under toolbar on load | `100vh` = height with chrome hidden | `100dvh` (shell) or `100svh` (hero) |
| Page zooms into a focused input | iOS zooms text under 16px | `font-size: 16px` on inputs |
| Taps feel late | Double-tap-zoom delay, feedback on release | `touch-action: manipulation`; `:active`; `pointerdown` |
| Sheet scroll moves page behind | Scroll chaining | `overscroll-behavior: contain` on the inner scroller |
| Content stops short of the notch | Default letterboxing | `viewport-fit=cover` + `env(safe-area-inset-*)` |
| Long-press selects a button label | Selection on controls | `user-select: none` on controls only |
| Carousel jitters the page | Browser can't tell the axis | Scroll-snap, or `touch-action: pan-y` |
| Text grows in landscape | iOS text inflation | `-webkit-text-size-adjust: 100%` |

## Hover and press

- `(hover: hover)` can hover, `(pointer: fine)` is precise; together they exclude touchscreens that claim hover. Touch and mouse coexist (iPad trackpad): write both states.
- Without the tap highlight every tappable thing needs a press state:

```css
.btn { transition: transform 120ms cubic-bezier(.2,.8,.2,1), background-color 120ms; }
.btn:active { transform: scale(.97); background: var(--btn-pressed); }
@media (hover: hover) and (pointer: fine) { .btn:hover { background: var(--btn-hover); } }
```

- iOS Safari can skip `:active` without a touch listener; an empty `ontouchstart=""` on `body` restores it.

## Height and browser chrome

- Bottom-pinned composer: `100dvh` + `interactive-widget=resizes-content` (Chrome Android); on iOS listen to `visualViewport` `resize` and set a CSS variable for the keyboard offset.
- Never set heights from `window.innerHeight` on load.

## Safe areas

```css
.app-header { padding-top: env(safe-area-inset-top); }
.tab-bar    { padding-bottom: max(8px, env(safe-area-inset-bottom)); }
.sheet      { padding-bottom: calc(16px + env(safe-area-inset-bottom, 0px)); }
.page       { padding-inline: max(16px, env(safe-area-inset-left)) max(16px, env(safe-area-inset-right)); }
```

Paint backgrounds edge to edge, pad content (headers, tab bars, toasts, FABs, sheets). `env()` gets a fallback inside `calc()`. Check landscape.

## Inputs and keyboard

| Field | Attributes |
|---|---|
| Email | `type="email" autocomplete="email" autocapitalize="none" autocorrect="off"` |
| Phone | `type="tel" autocomplete="tel"` |
| One-time code | `inputmode="numeric" autocomplete="one-time-code" pattern="\d*"` |
| Amount | `inputmode="decimal"` |
| Search | `type="search" enterkeyhint="search"` |
| Chat composer | `enterkeyhint="send"` |
| Username | `autocapitalize="none" autocorrect="off" spellcheck="false"` |

- 16px minimum in every input; if desktop wants smaller, 16px under `(pointer: coarse)` only.
- The return key says what it does and moves to the next field. Scroll the focused field into view with room for label and error. Native `type="date"` unless the design needs a custom calendar.

## Scroll and `touch-action`

Inner scrollers: `overscroll-behavior: contain`. Scroll-snap for carousels (`scroll-snap-align: start`, `scroll-padding` for sticky headers). Hide horizontal scrollbars only when another cue shows more.

| `touch-action` | Meaning | Use on |
|---|---|---|
| `manipulation` | Pan and pinch, no double-tap zoom | Everything tappable |
| `pan-y` | Browser keeps vertical; you handle horizontal | Carousels, swipeable rows |
| `pan-x` | Browser keeps horizontal | Drag-down sheet handles |
| `none` | You handle everything | Canvases, sliders, maps |

## Status bar and theme

`theme-color` per scheme (update from JS if a class toggles theme); `color-scheme: light dark`. Installed iOS PWAs: `apple-mobile-web-app-status-bar-style` `default`, `black` or `black-translucent` (pad with the top inset).

## PWA basics

- **Manifest:** `name`, `short_name` (12 characters max), `start_url`, `scope`, `display: "standalone"`, `theme_color`, `background_color`, icons 192 and 512 plus `maskable` (content in the central 80%); iOS `apple-touch-icon` 180x180.
- **Service worker:** cache the app shell and an offline page; network-first data with a clear offline state (`drip_guide app/states`); version and clean caches.
- **Standalone:** provide your own back, top safe area applies, other-origin links open in the browser. Detect with `@media (display-mode: standalone)`.
- Install prompt after the user got value, from your own button. Push on iOS only for installed apps (16.4+). Vibration API is unsupported in iOS Safari; never the only feedback.

## Testing on real hardware

1. Dev server on `--host 0.0.0.0`; open `http://<laptop-LAN-IP>:<port>` on a phone on the same network.
2. iOS: Settings > Safari > Advanced > Web Inspector, then Safari > Develop on the Mac. Android: USB debugging, `chrome://inspect`.
3. Older mid-range phone: keyboard open, landscape, large text, dark mode, installed PWA. Try each gesture and a scroll across the control (it must scroll, not trigger).
4. Report what was verified on hardware and what only in code.

## Sources

Paraphrased from mobile-native (Emil Kowalski's notes; licence unknown), MDN, WebKit and web.dev; Impeccable (Apache-2.0).
