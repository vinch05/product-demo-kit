---
name: video-pacing
description: Set the timing and rhythm of a promo or demo video - beat lengths, syncing visuals to spoken words, cutting to the music, pauses and reading time. Use when a video feels slow, rushed, uneven or out of sync, when it must hit a target length, or when retiming after the voice changes.
---

# Video pacing

Lock things in this order: script, voice, beat lengths, music. Each depends on the one before, so changing the script late means redoing the rest.

## Beat lengths

- **With a voice:** the length of the line plus 0.3–0.6 s. Let the hook, the reveal and the end card breathe a little longer.
- **Without a voice:** reading time, which is words ÷ 3.5 plus 0.5 s. That gives 2–3 s for most beats.
- Vary the lengths. Equal beats feel mechanical.
- Something changes at least every 1.5–2 s in a promo. A demo can hold a screen for 2–3 s.
- A note or ring needs at least 1.2 s on screen before the cut. A click needs 0.4 s, or about 0.8 s if the result matters.

## Ending

The call to action is the line people rush. Leave about 1 s after the payoff line, 0.5 s before the action, and at least 1.2 s after the last word. Bring the button in on its word with `actionAt`. If you're short of time, trim an earlier hold, not the ending.

## Sync to the voice

Never type in a time you can get from the words:

```ts
const on = spokenAt(words);
note: {at: on('hook', 'last'), …}
```

- Clicks, rings, cards and screen changes land on their word, or up to 0.1 s after. Early gives it away; late feels broken.
- In a list, each item appears as it's named.
- A line can run over a cut. Cut on a phrase break, not in the middle of a word.
- When a line runs across beats, times in the later beat count from that beat's start. Subtract the length of the earlier ones.

## Sync to the music

- The reveal lands on the drop (`video-music`).
- With no voice, put cuts on the beat: every 0.5 s at 120 bpm.
- Leave a gap in the voice of 0.5–1 s before the reveal and before the payoff.

## Hitting a length

Add up the line lengths first, before building. If they come to more than about 90% of the target, cut lines. Don't speed up the voice or squeeze the pauses. Cut repeated ideas first, then setup details. Keep the hook, the purpose and the payoff.

## Check

- Shorts: `npm run short -- check <slug>` reports reading time, overlapping lines and late clicks. A `stack` that adds a card on each phrase may run past the length warning.
- Demos: `npm run gaps -- --demo=<slug>` should show 1.3–1.8 s between scenes. The knobs are in `docs/07-build.md`.
