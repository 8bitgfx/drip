# Sound: direction, not generation

You direct sound: choose, arrange and mix existing recordings with verified licences. Never compose music or synthesise effects in code (no Web Audio, no Tone.js, no generated tones); beeps and drones sound cheap.

## Tools

| Tool | Does |
|---|---|
| `motion_music` search | Licensed tracks (Jamendo and others via Openverse) with licence; never ND (no cutting to picture) |
| `motion_music` analyse | BPM, beat grid, bars, sections by energy, builds, DROPS, quiet bars; distance of storyboard beats from bar lines |
| `motion_music` listen | Downloads 3-4 candidates, serves a player page on localhost. The user picks by ear; never set a track they have not heard |
| `motion_music` use | Copies the track into `<film>/sound/` with its licence; `from` starts it later so its drop meets your moment |
| `motion_music` generate | Only if the user asks (quote them): Eleven Music timed to the storyboard. A Suno track comes in with `use` |
| `motion_sound` | CC0 recordings and presets (sfx.akalan.dev, foleykit, Kenney, Openverse/Freesound) with sync points; records cues; flags density, repetition, whooshes, cues where nothing moves (run `motion_trace` first) |
| `motion_voice` | ElevenLabs narration (`drip_guide video/voice`) |
| `motion_export` | Mixes: music ducked under voice, cues on top, limited; or one plain `audio` file |

Find before you make: libraries and the user's own files first. Films are almost dry of effects: no whooshes, risers, booms or beeps. When used: a smooth calm UI sound (soft click, glassy tap, gentle pop, soft chime) on a meaningful interaction or landing, -12 to -18 dB under the music. Most beats get none.

## Order of work

1. Music-led films (launch, brand, rhythmic sting): pick music first; set tempo, build, drop; label them. Explainers and demos: picture and narration lead; music after the storyboard.
2. Write the sound plan in `motion_storyboard` (`sound`, and per-beat `sound`): feel, tempo, accents, silence.
3. Choose recordings; record source and licence for each. Put accents on timeline labels at beat times. Mix, then review muted and soundtrack-alone.

## Music selection

- Match brand and audience; three words for the music as for the visuals. Prefer visible structure (intro, build, drop, outro); cut at a phrase boundary, never fade a track not made to end.
- Avoid generic corporate music (clean guitar and clap), loops that never develop, tempo fighting the picture, and game music: an action/breakbeat track and a "minimal tech" one tagged *strange, techno* were rejected as "video game music"; a light, bright electronic bed was taken (Kevin MacLeod, "Inspired", CC BY 4.0, 123 BPM). Read the tags; game, action, intense, strange, techno are out.
- Fit gently: 3-8% tempo change (ffmpeg `atempo`), a few dB down (`volume=-7dB`), trim to start on a downbeat, then set the film's `BPM` from the analysis.
- The biggest visual moment sits on the biggest musical moment, within 1-2 frames.

## The beat grid

```js
const BPM = 112, BEAT = 60 / BPM, OFFSET = 0.18;        // OFFSET: seconds to the first downbeat in the file
const beat = (n) => OFFSET + n * BEAT;
tl.addLabel("drop", beat(16)).addLabel("hit1", beat(17));
```

At 112 BPM a beat is 0.536s, a bar 2.14s. Design in whole beats; check with `motion_frames` at `beat(n)` that accent frames are real events.

## Sound effects

6-10 deliberate sounds beat 40, only on meaningful moments (a landing, a click that causes change, the logo settling), each with a visible cause. Match material, weight, speed:

| Object | Sound |
|---|---|
| Heavy metal landing | low thud, long tail, small camera shake in picture |
| Elastic snap | spring pluck, fast and bright |



## Levels (loudest peak = 0 dB)

| Layer | Level |
|---|---|
| Narration, key impact | -6 to -3 dB |
| Music under narration / secondary SFX | -18 to -12 dB under narration, -10 to -6 alone |
| Ambient (air, room tone) | -30 to -24 dB |

Duck music 8-12 dB under voice, fade ~0.3s. Peak about -1 dB; loudness near -14 LUFS for social, -16 to -18 for a quiet web hero. `motion_export` mixes one `audio` file: build music + SFX + narration as one prepared file; with `to` it ends at the film's end.

## Silence

Drop the music out 0.3-1.0s before the biggest hit; a held silent frame reads as confidence, accidental silence as a bug. Write silence in the beat's `sound` field. Don't open with silence by default: social autoplay is muted, so the film must work without audio.

