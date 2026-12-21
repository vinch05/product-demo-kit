# The demo pattern

The structure every new demo starts from. It comes from a finished 4-minute feature walkthrough (11 scenes, 38 narration lines), and `npm run new-demo` scaffolds a short version of it.

## Structure

| Part | Scenes | Share of the video | Built with |
|---|---|---|---|
| 1. Promise | Title: logo, NEW FEATURE pill, name, one-line promise, tilted product shot | 5% (12 s) | `TitleSlide` |
| 2. Why | "What it does": three benefit cards, then an optional alert bar for the strongest one | 15% (36 s) | `BenefitsSlide` |
| 3. Overview | "N simple steps": who does what, in order | 11% (27 s) | `StepsSlide` |
| 4. Walkthrough | One chapter per job, on real screens, 4–7 chapters | 58% (12–29 s each) | `Screen` |
| 5. Recap | One tile per chapter with a real thumbnail and where to find it, then the end card | 11% (26 s) | `RecapSlide` |

For a video under 90 seconds, drop the steps overview and move the benefits onto the title slide, as the bundled `sample-reports` demo does.

## Walkthrough chapters

Each chapter follows the same loop:

1. **Orient:** show the full screen with its breadcrumb and chapter toast.
2. **Focus:** zoom in as the narrator names the area, and ring the target.
3. **Act:** the cursor arrives and clicks on the spoken word. The next screen appears 8–10 frames later.
4. **Pay off:** zoom to the result and ring its status with a short label.

When the point of view changes (for example from admin to customer), start a new chapter so the role pill changes with it.

**Steps you can't capture:**

- **It happens on another device:** show the hand-off screen, with `PhoneOverlay` and a `Tag` that says so.
- **It can't be automated:** a slide labelled ILLUSTRATION.
- **It takes days:** a status tracker that moves from waiting to active while the narrator says you're skipping ahead.

## Script

- 6–28 words per line, about 16 on average, and 2–5 lines per scene.
- About 178 words a minute while speaking, or 150 across the whole video. A 4-minute demo is about 600 words.
- Start each benefit and each step on a clear word ("Recover", "One"), because the card appears on it.
- In the recap, name the chapters in order. Each tile appears on its word.

## Timing (frames at 30 fps)

| Setting | Value |
|---|---|
| `lead` | 30 for the title and first chapter, 16–28 elsewhere |
| `tail` | 20–26, and 120 on the last scene to hold the end card |
| Gap between lines | 10–16 on slides, 14–26 in the walkthrough (longest after a click that changes the screen) |
| Silence between scenes | 1.3–1.8 s |
| Cursor travel | 18–30, arriving on the word |
| Camera move | 18–30, starting 4–10 before the word |

## Sound

| Moment | Effect | Volume |
|---|---|---|
| Scene change | whoosh, 4 frames early (automatic) | 0.12 |
| Benefit card or step appears | `SFX.soft` | 0.25 |
| Click | `SFX.click` | 0.35 main action, 0.25–0.3 small ones |
| Payoff (submitted, active, ready) | `SFX.ding` | 0.18–0.2 |

## Private demos

Demos made for a client usually show names, emails and unreleased screens. `blurs` hide them in the video, **not in the screenshot files**. To keep a whole demo off GitHub:

1. Put a `.gitignore` containing `*` in `src/demos/<slug>/`, `public/demos/<slug>/` and `plans/<slug>/`.
2. Register it in `src/demos/local.ts`, which is git-ignored, instead of `src/demos/index.ts`:

```ts
import type {DemoEntry} from './index';
import {MyFeatureDemo} from './my-feature/Demo';
import {COMPOSITION_ID} from './my-feature/plan';
import {duration} from './my-feature/timeline';

export const DEMOS: DemoEntry[] = [{id: COMPOSITION_ID, component: MyFeatureDemo, durationInFrames: duration}];
```

Every script works on private demos as usual. They also serve as baselines: the Claude Code skill reads the ones listed in `local.ts` before it plans a new demo.
