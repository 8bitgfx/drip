# The launch film: one style

One style among the Muse's, for product films, launches, promos and explainers; pick it when the Book's motion verbs and the user's studied films point here. It comes from a real release trailer for a coding-agent plugin (nine cuts, each miss rejected by name) and launch films it was measured against (Google's Gemini 3 launch, TimeFrame's SaaS promos, Aikhan Naimanov's Lovable and Notion pieces). `drip_kit({ template: "motion" })` writes it as a working 20 s film; re-skin it, don't start blank. The Book, the brand's rules (BRAND.md, DESIGN.md) and `IDENTITY.md` override any of it.

## 1. What the user said, and the rule

| They said | Rule |
|---|---|
| "boring", "too static" | Something new lands on almost every beat (~0.5 s); no hold over 2 beats except the final lockup |
| "like a slideshow" | The world never stops: cards fly through depth, the 3D world turns slowly all film, the next thing arrives while the last leaves |
| "something moving every second" | Density, not speed: 2-3 layers moving (words, cards, camera), one leads |
| "click animations look buggy" | A dark cursor with a white edge (68 px at 1080p) travels in, presses, and the UI CHANGES STATE (a chip selected, a badge appears); never click an already-selected thing |
| "you already had them" | Study the reference the user names, then build to it; don't ask for more |

## 2. Structure (Gemini-style launch)

```
0-6    the claim, one word per beat, real product cards flying past in depth
34-40  the motif becomes the logo; wordmark, tagline, where it works; hold
```

In beats at the track's tempo (40 beats is 20 s at 120 BPM). A 30 s film adds one product beat.

## 3. The engine

- **Beat grid.** `B(n) = n x 60/BPM`; every start is `B(something)`. `motion_music analyse`, set BPM, trim the track to a downbeat.
- **Words.** Each word in its own mask rises in (`yPercent 130 to 0`, 0.38 s, `power4.out`), one per beat or half-beat; the line leaves upward (0.24 s). Hidden words are `autoAlpha: 0` until their beat. One family (brand display face, 800), one colour; display 124 px, the big word 190 px.
- **Cards in depth.** CSS 3D world (`perspective 1500px`) in a rig turning +-7 degrees over the film. Cards fly `z -2400` to `z +700`, opacity in 0.2 s, out 0.15 s, then `display: none`; they keep out of the text band (|y| > 300 or |x| > 700 while words are up). The product's real screens.
- **Clicks.** `click(x, y, t)`: cursor travels in on a 0.5 s ease, presses (scale 0.86, 0.07 s), stays a beat; the UI changes state at the same time. If the card art already shows the chosen state, lay the unselected state over it and remove it on the click.
- **The motif.** One shape the brand owns (a box: frame, eight handles, a fill) is drawn live: frame grows (`expo.out` 0.36 s), handles pop on a spring (bounce 0.25, 0.025 s apart), the fill pours, the headline rises in it. The camera dives in (scale x10, `power2.in`, 0.62 s) and the brand colour becomes the next field. At the end a frame opens around the screen, collapses into the logo's shape and fills.

## 4. Look

Flat brand ground with a faint drifting dot grid, full-frame brand-colour fields in the middle act, one accent. Depth from z, scale, overlap and the slow world turn, not blur or glow; no selection boxes or blue text highlights; the lockup lands and holds still.

## 5. Sound

- Music: clean, light electronic with a steady pulse, 115-130 BPM, bright, never intense. Action/breakbeat and "minimal tech" tracks were rejected as "video game music"; the one taken was Kevin MacLeod's "Inspired" (CC BY 4.0) at 123 BPM, 7 dB quieter. Search, analyse 3-4, then `motion_music listen`: the user picks by ear.
- Effects: a soft click on each click, a soft pop when the handles appear and when the logo lands; 4-5 in a 20-30 s film.

