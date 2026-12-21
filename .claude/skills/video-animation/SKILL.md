---
name: video-animation
description: Animate promo and demo videos in Remotion - camera moves, cuts, cursor clicks, highlights, cards, text and reveals, with the kit helpers and timings to use. Use when adding or fixing motion in a video, when it feels static, jumpy, busy or cheap, or when a screen change looks wrong.
---

# Video animation

Motion should point at something. If a move doesn't direct the eye, show a change or mark a beat, remove it.

## Timings (frames at 30 fps)

| Motion | Length | Helper |
|---|---|---|
| Things arriving: text, cards, screens | 10–16 | `ease` (fast start, soft stop) |
| Cards and rings popping in | spring, settles in about 12 | `pop` |
| Moves from one place to another: camera, cursor | 16–28 | `inOut` |
| Leaving | 4–8, always faster than arriving | `interpolate` |
| Words in a headline | 2 apart | built into `Headline` |
| Slow drift while a screen is held | the whole beat, 1–5% scale | built in |

Drive everything from `useCurrentFrame()`. CSS transitions, `setTimeout` and `Math.random()` don't render correctly in Remotion.

## Screens

- **Same screenshot, new area:** move the camera.
- **New screenshot:** cut. Don't slide the camera while the screen swaps, because the viewer sees two pages at once.
- Start slightly **zoomed in** and settle back. Starting zoomed out shows whatever is outside the crop, such as a dark page behind a dialog.
- **Steps of one idea:** keep them in one `show` beat with several looks, each with its own `text`. The card stays put while the screen and headline change, which is calmer than a cut between beats.
- After a click, change the screen 8–10 frames later, once the ripple has been seen.
- The cursor arrives on the spoken word. It never waits around or crosses text on the way.

## Emphasis

- One entrance at a time. If a card, a ring and a zoom all start together, nobody sees any of them.
- Save the big moves (the tilted product shot, the full-screen statement) for the reveal and the payoff.
- A ring leaves when the next one arrives.

## Transitions

Use one kind throughout. Shorts use a quick slide and fade (4 frames out, 8 in); demos use a crossfade. Both are automatic, so beats and scenes shouldn't fade themselves.

## Blur

Use the kit's `Blurs` for private areas. CSS `backdrop-filter` drifts out of place on zoomed or tilted screens and can uncover what it should hide.

## Check

Stills hide motion bugs. Pull frames from the render and look for flashes, jumps and half-swapped screens around each cut:

```bash
mkdir -p stills/frames && npx remotion ffmpeg -ss <start> -t 2 -i out/shorts/<slug>-wide.mp4 -r 10 stills/frames/%03d.jpg
```
