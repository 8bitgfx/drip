# Narration: script, casting and recording (ElevenLabs)

Good narration is one person who knows the product talking to one viewer: written for the ear, timed to the picture, recorded as one continuous performance. The picture shows what words need not say. Everything goes through `motion_voice` with the user's own ElevenLabs key (set on `/drip:settings`; never ask for it in chat).

## Procedure

1. **Decide if the film needs a voice.** Social films often play muted: the film must work with captions or on-screen words alone.
2. **Write the script against the storyboard**, one line per beat or half-beat, in film time (`at`). `motion_voice({ action: "speak", dryRun: true, ... })` (free) checks pace per beat, slop, numbers, characters left, and estimates each line's start and end.
3. **Cast for free.** `motion_voice({ action: "voices", use_case, gender, age, accent, search })`. Shortlist 2-4 fitting the brand with preview links; the user listens and picks.
4. **Record last, after the cut is approved.** Narration costs per line and retake; a changed picture means re-recording. Render the current version (`motion_export`, draft is enough), get approval, then `action: "speak"` with `cutApproved` quoting their words; approval holds for that version only. `action: "audition"` (hook line on 2-3 voices) is paid and follows the same rule. Lines are chained so tone and pace stay one performance. Word timings land in `sound/voice-words.js` on the film's clock.
5. **Lock picture to words.** Include `sound/voice-words.js` with a `<script src>` and read `window.__voiceWords`: captions appear on their word; a key visual lands on its key word (a number as it is said, the logo on the product name).
6. **Mix** in `motion_export` (music ducks under the voice automatically) and listen-check with the user.

## Writing for the ear

| Rule | Do | Don't |
|---|---|---|
| One idea a line, short sentences | "Your notes, already sorted." (3-10 words, fragments fine) | "Our AI-powered notes app automatically organises everything for you." |
| Pace | 2.4-2.8 words/s calm, premium; up to 3.2 upbeat social; leave air where the picture needs a beat | Filling every second |
| Do not describe the picture | Picture: notes snapping into folders. Voice: "Finally, somewhere for everything." | "Watch as your notes are organised into folders." |
| Real claims only | Numbers the user gave, marked `checked: true` | Invented stats, testimonials, features |

Structure for 15-30 s: **hook** (recognisable problem or surprising sight, under 2 s), **turn** (the one idea), **proof** (one or two concrete things), **name** (said once, on the logo; silence before it makes it land), optional **ask**.

**Casting**: match the brand, not "a narrator" (product calm and warm; playful app brighter; premium hardware understated; developer tool plain, dry, never salesy). Avoid announcer voices. Library voices (`owner/voice`) are added to the user's account first.

## Models and settings

| Model | Use |
|---|---|
| `eleven_v4` (default) | Most expressive; follows audio tags. Short, emotive narration |
| `eleven_multilingual_v2` | Steadiest over long reads (over a minute); no tags |

| Setting | Range | Effect |
|---|---|---|
| `stability` | 0.35-0.55 | Lower = more emotive (more takes); higher = even, safer |
| `speed` | 0.9-1.1 | Small changes only; rewrite the line rather than speed it up |

**Audio tags** (`eleven_v4`): one delivery cue at line start, matched to the voice: `[curious]`, `[excited]`, `[warmly]`, `[whispers]`, `[softly, with a smile]`. More than two per line makes it worse, and tags can be read as sounds: listen.

## Timing to picture

Start a line 0.2-0.4 s after its beat starts (picture lands first, voice answers); end it 0.3-0.6 s before the next beat. `motion_voice speak` reports each line's real start, end and overlaps; if a line runs long, cut words.

## Done when

- [ ] Works muted (captions or on-screen words) and with the voice.
- [ ] Voice chosen by ear; recorded once, after the cut was approved; lines fit their beats; captions timed from `window.__voiceWords`.
- [ ] No invented numbers; the music ducks under the voice and the user listened.
