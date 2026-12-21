---
name: video-music
description: Compose and fit background music for a promo or demo video with ElevenLabs Music - style, sections, finding the drop and lining it up with the reveal, levels under a voice, and licensing. Use when a video needs music, when the music feels wrong, too loud or off the cuts, or when a video changes length.
---

# Video music

Music is the largest cost, about $0.15 a minute, and every new take costs the whole track again. Lock the video's length first, and tell the user the price before composing.

## Choose the style

| Video | Style |
|---|---|
| Promo | About 120 bpm, layered drums, a bright hook, a clear build and drop |
| Walkthrough | About 92 bpm, soft piano and warm pads, no busy melody |

Describe what you want in `styles`, and name what to keep out in `avoid`. Keep it instrumental. Never use a commercial song or ask for an artist's style.

## Write the plan

Edit `score.json` (created with the project). Sections are 3–120 s each.

- **15 s promo:** 22 s of music: tension, drop, end.
- **60 s narrated promo:** 70 s: a build as long as the time before the reveal, a drop, a short breath, a second lift for the later proof, and a clean ending.
- **Walkthrough:** the video's length plus 30 s.

```bash
npm run score -- <plan> --dry   # check the sections
npm run score -- <plan>         # compose
```

## Line up the drop

The composer doesn't follow section times closely. A drop asked for at 3 s can land at 8 s. Find the real one:

```bash
npm run loudness -- public/shorts/<slug>.wav
```

It prints the level every half second and marks each jump in bass. Then set, in the spec:

`musicFrom` = time of the drop in the track − time of the reveal in the video

- If that's negative, the drop comes too early: move the reveal earlier or compose a longer build.
- The rest of the track must still cover the video: track length − `musicFrom` ≥ video length.
- Check where the second drop falls, and put a proof or the payoff there if you can.
- If the reveal moves, set `musicFrom` again. You rarely need a new track.

## Levels

The music dips under the voice by itself.

| | Under the voice | In the gaps |
|---|---|---|
| Shorts (`musicLevel`) | 0.16 | 0.42 |
| Demos (`DemoShell`) | 0.10 | 0.17 |

Without a voice, shorts play it at 0.6. If words are hard to make out, lower `under` before raising the voice. Rendering masters the mix to −14 LUFS.

## Licence

The terms of the user's ElevenLabs plan cover generated music. For paid ads or a client, tell the user to check that their plan allows that use.
