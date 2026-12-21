---
name: video-layout
description: Compose promo video frames so they fill the space and feel balanced in landscape and phone sizes - sizes, alignment, safe areas, note cards and empty space. Use when a frame looks empty, lopsided, cramped or small, when text wraps badly, or when changing the layouts in src/kit/short.tsx.
---

# Video layout

Each size has its own layout, so never crop one to make the other. The kit does most of this (`useLayout` in `src/kit/short.tsx`); this is how to use it well and what to check when you change it.

## How a frame is built

| | Landscape 1920×1080 | Phone 1080×1920 |
|---|---|---|
| Text | Left third, centered vertically | Above the card |
| Card | Right two-thirds, up to 1170×860 | Full width, up to 1000×900 |
| Center line | y 540 | y 880, above the middle because apps cover the bottom |
| Used area | Edge to edge, 90 px margins | About y 190 to 1500 |

Text, card and note are centered as one group. Statements, payoffs and the end card are centered on both axes.

## Rules

- **One large thing per frame.** The product screen or the statement should be the first thing you see.
- **Balance the sides.** In landscape, if one side is empty for more than half a second, fill it. `stack` shows faint outlines where its cards will land.
- **Keep the headline still** while the screen beside it changes. Position it for the tallest screen in the beat.
- **Overlap on purpose.** A note sits across the bottom-left corner of the card. It may cover empty space, never a number or a ring.
- **No orphans.** If one short word falls onto its own line, shorten or reword the text.
- **Notes stay on one row** per line. If a title wraps, cut it to about 20 characters.
- **Keep it uncluttered:** at most one ring at a time, and one or two notes in the whole video. If the headline already says it, drop the note.
- **Vary the frames:** a screen, a statement, a list, a screen. Four product cards in a row feel like slides.

## Safe areas on a phone

The built-in layout suits ordinary posts. Paid Reels ads need the bottom 35% clear (below y 1248): set `middle` to about 720 and shorten the card. Buttons on the right can still cover the card's edge, so preview the upload.

## Check

```bash
npm run short -- stills <slug>
```

Look at every still at a small size, about as wide as a phone. You should see one clear subject, even margins and no accidental gaps. After changing `short.tsx`, check stills for every short in `src/shorts/`, because they all share it.
