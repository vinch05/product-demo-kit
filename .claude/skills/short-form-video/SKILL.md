---
name: short-form-video
description: Make a punchy promotional video for a product or feature, 12–15 seconds with music or 30–60 seconds with a narrator, in two sizes, landscape 16:9 and phone 9:16, from real app screenshots using this repo's kit. Covers picking the one message, writing on-screen text, building the beats, music, checking both layouts, rendering and drafting the post copy. Use when the user wants a short, teaser, promo, reel, quick hitter, launch clip or a video to post on Slack, LinkedIn, X, TikTok, Instagram Reels or YouTube Shorts, or wants a full demo cut down into a short. For a narrated walkthrough that teaches each step, use product-demo-video instead.
---

# Short-form video

One message, two files: `<slug>-wide.mp4` (1920×1080) and `<slug>-phone.mp4` (1080×1920). Both come from one spec, and each has its own layout.

The goal is "I want to try that", not "I know how to do it". A promo sells one result to the people who'd use the feature. The full demo teaches the steps. The evidence behind these rules is in `docs/short-form.md`.

- **12–15 seconds, no narrator (default):** quick awareness, carried by text, music and effects.
- **30–60 seconds with a narrator:** when the user wants a story, a voice or a clear explanation of what the feature is for.

Many people watch with the sound off, so the on-screen text must carry the message by itself.

## Steps

Read each skill when you reach its step.

| Step | Skill | Result |
|---|---|---|
| 1. Story | `video-storyboard` | One message, and a row for every beat. Show it to the user. |
| 2. Words | `video-script` | Headlines, notes, narration, action |
| 3. Create the project | below | `src/shorts/<slug>.ts` and `plans/shorts/<slug>/` |
| 4. Screens | `video-screenshots` | Crops for both sizes, private data blurred |
| 5. Voice, if any | `video-voice` | Recorded lines and word timings |
| 6. Timing | `video-pacing` | Beat lengths; visuals landing on words |
| 7. Music | `video-music` | A track with its drop on the reveal |
| 8. Look and motion | `video-layout`, `video-animation` | Full, balanced frames and clean cuts |
| 9. Effects | `video-sound` | A few well-placed hits |
| 10. Check, render, deliver | `video-review` | Both videos, covers, captions, post copy |

For a change to an existing video, go straight to the skill it concerns, then do step 10. If the script changes, redo steps 5 to 7.

## Create the project

```bash
npm run short -- new <slug> "<Title>" --screens=<demo slug> --brand="<Product>"
```

- `--screens` reuses the screenshots and logo in `public/demos/<demo slug>/`. If there's no demo yet, capture 2–4 screens first.
- `--private` keeps the spec, plan and music out of Git, in `src/shorts/private/`, `plans/shorts-private/` and `public/shorts/private/`. **Use it for client work, unreleased features, or anything made from a private demo.**

Studio (`npm run dev`) picks the short up by itself. `src/shorts/sample-reports.ts` is a finished example.

## The spec

A short is a list of beats. Every beat has `seconds`, `text`, and optional `accent`, `say` and `hits`. The types are in `src/kit/short-plan.ts`.

| Beat | What it shows | Own fields |
|---|---|---|
| `hook` | The tension. Its first frame is the thumbnail. | `letter` (a drawn document with a tag and figures), `note` (a big card) or `shot` (a screenshot); `turn`: when the second sentence appears |
| `stack` | A headline with 2–3 cards that appear one by one | `notes` |
| `line` | One sentence, centered on a dark screen | |
| `reveal` | The feature's name over one large product screen. Use it once. | `shot`, `focus`, `phoneFocus`, `blurs` |
| `show` | A headline beside a product screen | `looks`, `ring` (one or a list), `click`, `note` |
| `payoff` | A few huge words or one number | `value`, `icon` |
| `cta` | Logo, feature name, one action | `action`, `actionAt` (when the button appears), `points` (up to three short recaps) |

- A look is `{src, focus, phoneFocus, blurs, at}`. Areas are `[x, y, width, height]` in the 1600×876 screenshot space. Add a second look with `at` to change screens inside a beat, and give it `text` and `accent` to change the headline too.
- `src` is a screen name, or a path under `public/` if it contains a slash.
- All `at` times are seconds from the start of the beat.

```bash
npm run short -- check <slug>    # lengths, reading time, missing or outdated files
npm run short -- stills <slug>   # every beat, both sizes
npm run short -- render <slug>   # both videos, covers and captions in out/shorts/
```

Add `--size=phone` or `--size=wide` to `stills` or `render` for one size. While the story is still changing, work in one size, get it approved, then render the other and check its crops.
