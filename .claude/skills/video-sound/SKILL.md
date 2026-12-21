---
name: video-sound
description: Add sound effects to promo and demo videos - whooshes, clicks, pops, dings, risers and impacts - with the right moments, levels and restraint. Use when a video feels lifeless or cheap, when effects are too loud, late or too many, or when a new effect is needed.
---

# Video sound effects

Effects make motion feel real and mark the two or three moments that matter. If someone notices the effects, there are too many.

## What's automatic

| Moment | Effect | Shorts | Demos |
|---|---|---|---|
| Cut or scene change | `whoosh`, 4 frames early | 0.25 | 0.12 |
| Click | `click` | 0.5 | add it: 0.25–0.35 |
| Ring, note or list card appears | `soft` | 0.35–0.45 | add it: 0.25 |
| Payoff | `ding` | 0.4 | add it: 0.18–0.2 |

In demos, pass your own to the `sfx` prop of `DemoShell`: `[SFX.click, frame, volume]`. The whoosh is automatic there too.

## Emphasis in shorts

Add `hits` to a beat: `hits: [{sound: 'impact', at: 0, volume: 0.42}]`

| Sound | Use | Volume |
|---|---|---|
| `riser` | The second before the reveal. It's 2 s long, so start it so that it ends on the cut. | 0.4 |
| `impact` | The reveal and the payoff. Softer (0.28) on the hook's last word. | 0.42 |
| `ding` | One result worth noticing, such as a savings figure | 0.4 |

- Three to five hits in a 60-second video, at most two in 15 seconds.
- Don't put a hit on top of an important word. Place it on the word's end or in the pause after it.
- Don't add a hit where the kit already plays something at the same moment.
- Silence is an effect too. A short gap before the reveal makes it feel bigger.

## Add a new effect

Add a line to `EFFECTS` in `scripts/sfx.mts`, then run `npm run sfx -- --only=<name>` (a few credits). Add it to `SFX` in `src/kit/DemoShell.tsx`, and to the `Hit` type in `src/kit/short-plan.ts` if shorts should use it. Describe it as short, clean and dry, with no reverb.

## Check

Effects must land with the thing they belong to, within 2 frames. After rendering, the peak should stay below −1 dBTP, which `render` reports.
