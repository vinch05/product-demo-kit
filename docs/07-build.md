# 7. Build in Remotion

Each demo is a folder in `src/demos/<slug>/` built on the kit in `src/kit/`. `npm run new-demo` scaffolds the full [pattern](pattern.md) to grow from: title, benefits, steps, two walkthrough chapters, recap and end card.

## Per-demo files

| File | Job |
|---|---|
| `narration.ts` | Voice settings, `ALL_CUES`, `voiceFile()` |
| `plan.ts` | `COMPOSITION_ID`, `SCENES` (lead, cues with gaps, tail), `OVERLAP` (crossfade frames), `SPELLED` (spoken → written numbers for captions). Scripts read this file directly, so keep it free of imports. |
| `timeline.ts` | `createTimeline({words, scenes, overlap, spelled})`, re-exporting `at`, `local`, `localEnd`, `sceneAt`, `cueStart`, `duration` |
| `brand.ts` | Screen folder, logo (`src`, width/height `ratio`), header brand, `ROLES` (label, colour, icon), `CHAPTERS` (scene → tracker label, toast title, role) |
| `scenes.tsx` | One component per scene: animated slides for the bookends, `Screen` scenes for the chapters |
| `Demo.tsx` | `<DemoShell scenes timeline voiceFile sfx music header={<Header …/>} />` |

## The kit

- **`createTimeline`** lays scenes and cues end to end from `words.json`. `at(cue, word, nth)` is the absolute frame of a spoken word; `local(scene)` gives the same relative to the scene start. It also builds the captions (split at sentence ends, or at commas once 7+ words have built up).
- **`DemoShell`:**
  - wraps every scene in the same crossfade (`overlap` frames)
  - draws the stage, header and captions
  - plays the voice and the sound effects
  - ducks the music under the voice
- **`Header`** shows the product name, the chapter tracker (labels of one or two words, so it never wraps), the role pill and a 3.5-second chapter toast in the bottom-left. It's visible from `start` to `end` (usually the first chapter to the recap).
- **`Stage`, `LogoChip`, `Eyebrow`, `Icon`** (lucide-style inline icons, `IconName`) and **`Tag`** (a floating callout).
- **`theme`:** colours (`c.navy`, `c.blue`, `c.teal`, `c.green`, `c.amber`, `c.red`, …), the Inter font, and the `ease`, `pop`, `mix` and `clamp` helpers.

## `Screen`

`Screen` is the browser-frame player for walkthrough beats. Wrap it once per demo so `dir` points at the demo's screens:

```tsx
const Screen: FC<Omit<ScreenProps, 'dir'>> = (props) => <KitScreen dir={SCREENS} {...props} />;
```

All coordinates are in the 1600×876 CSS space of a cropped screenshot, and frames are local to the scene (`const L = local('request')`):

```tsx
<Screen
  url={{reports: 'Reports', 'new-report': 'Reports  ›  New report'}}
  shots={[{src: 'reports', f: 0}, {src: 'new-report', f: click + 10}]}
  blurs={{reports: CUSTOMER_EMAILS}}
  cam={[{f: L('create', 'Click') - 4, x: 1200, y: 160, z: 1.6, d: 26}]}
  cursor={[{f: click, x: 1480, y: 136, click: true, d: 20}]}
  rings={[{from: L('list', 'status'), to: click - 4, r: [1050, 200, 150, 40], label: 'Status at a glance', side: 'bottom', color: c.amber}]}
  overlay={<Tag x={1010} y={548} from={…} to={…}>Shareable in seconds</Tag>}
/>
```

- **`url`:** the breadcrumb, as one string or a map per shot. Always say where the screen lives in the app.
- **`shots`:** each crossfades in over 8 frames at `f`. Switch shots 8–10 frames after a click.
- **`blurs`:** rectangles per shot (emails, card names, QR codes). Keep the tint light so it doesn't glow on dimmed screens.
- **`cam`:** each key eases from the previous state over `d` frames. `z` is zoom (1–2), and positions clamp so no edge shows. Start wide, then zoom to the region.
- **`cursor`:** moves over `d` frames to arrive at `f`, with an optional click ripple. Land clicks on the keyword.
- **`rings`:** pop in at `from` and out at `to`. Dimming is on by default; `dim: false` makes a secondary highlight. `side` places the label.
- **`overlay`:** sits in frame pixels (1488×815 inner). Use it for `Tag`s and illustrations on top of the screen.

## Slides (title, benefits, steps, recap, end)

- Start from the kit's `TitleSlide`, `BenefitsSlide`, `StepsSlide` and `RecapSlide`. Each takes the frame its items appear on, so pass `L(cue, word)`. `PhoneOverlay` is for a step that happens on a phone.
- For custom slides, place content on the navy stage in white cards. Each item appears on its spoken word: `pop(f, L(cue, word))`.
- Make the active item lift, glow, pulse or wiggle; fill progress lines as steps are named.
- Recap tiles show a thumbnail of the real screen for each chapter, plus "where to find it" (a crop of a screen JPG positioned on a focus point).
- The end card shows the logo, the feature name and where to start in the app.

## Timing knobs (`plan.ts`)

- **Lead** at the start of a chapter: 24–30 frames (time for the crossfade and toast).
- **Tail:** 20–26 frames. The final scene's tail is about 120 frames (end card).
- **Gaps between cues:** 12–16 frames inside a list, 20–26 frames after a click that changes screen.
- **Chapter silence** (tail + next lead): 1.3–1.8 s. Check it with `npm run gaps -- --demo=<slug>`.
- **Payoffs** (Ready, Submitted) land on their word: `L(cue, 'ready')`, not a fixed offset.

## Register the demo

Once `words.json` exists, add the demo to `src/demos/index.ts` (`npm run new-demo` prints the exact lines), then preview with `npm run dev`.
