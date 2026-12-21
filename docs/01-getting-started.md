# 1. Getting started

## Install

```bash
git clone https://github.com/vinch05/product-demo-kit.git && cd product-demo-kit
nvm use
npm install
npx playwright install chromium
cp .env.example .env.local      # then add ELEVENLABS_API_KEY
npm run preflight
```

## Try the example

The repo includes a small fictional app ("Acme Books") and a finished example demo of its Reports feature.

```bash
npm run sample-app              # serves the sample app at http://localhost:4173 (leave it running)
npm run dev                     # Remotion Studio: open the SampleReports composition
npm run render -- --demo=sample-reports
```

To redo the example end to end:

```bash
npm run capture -- sample examples/sample-reports/capture.mjs
CROP_TOP=0 zsh capture/crop.sh sample-reports dashboard:dashboard reports:reports new-report:new-report new-report-filled:new-report-filled report:report
npm run voiceover -- --demo=sample-reports --force
npm run stt-check -- --demo=sample-reports
npm run gaps -- --demo=sample-reports
npm run stills -- --demo=sample-reports
npm run render -- --demo=sample-reports
```

## Start your own demo

```bash
npm run new-demo -- my-feature "My Feature" --brand="ACME" --logo=path/to/logo.png --icon=path/to/icon.png
```

This creates:

| Path | Contents |
|---|---|
| `plans/my-feature/storyboard.md`, `score.json` | Storyboard and music plan, to fill in first |
| `src/demos/my-feature/narration.ts` | Voice settings and cues |
| `src/demos/my-feature/plan.ts` | Composition id, scene order, leads, tails, gaps, spelled numbers |
| `src/demos/my-feature/timeline.ts` | Word-synced frames and captions (from the kit) |
| `src/demos/my-feature/brand.ts` | Logo, chapters, roles, screens folder |
| `src/demos/my-feature/scenes.tsx`, `Demo.tsx` | Scenes and the composition, following [pattern.md](pattern.md) |
| `public/demos/my-feature/{screens,voice,brand}/` | Captured screens, voice WAVs plus `words.json`, logos |

Then follow the workflow:

1. Answer the intake questions: [02-intake.md](02-intake.md).
2. Storyboard: [03-storyboard.md](03-storyboard.md).
3. Script: [04-script.md](04-script.md).
4. Capture: [05-capture.md](05-capture.md).
5. Audio: [06-audio.md](06-audio.md).
6. Build: [07-build.md](07-build.md).
7. QA and render: [08-qa-and-delivery.md](08-qa-and-delivery.md).

Register the demo in `src/demos/index.ts` (`new-demo` prints the lines) only **after** `npm run voiceover` has written its `words.json`. Until then its timeline has no timings, and registering it would break the Studio.

For a demo that must stay off GitHub, see [Private demos](pattern.md#private-demos).

## Commands

| Command | What it does |
|---|---|
| `npm run preflight` | Checks tools, keys, the app and sound effects |
| `npm run sample-app` | Serves the bundled sample app |
| `npm run transcribe -- old.mp4` | Timestamped transcript plus one frame every 5 s from an old video |
| `npm run voices` | Lists ElevenLabs voices |
| `npm run voiceover -- --demo=<slug> [--only=<cue>] [--force]` | Generates, trims, levels and aligns the narration |
| `npm run stt-check -- --demo=<slug>` | Diffs what was heard against the script |
| `npm run score -- plans/<slug>/score.json` | Composes the music bed |
| `npm run sfx [-- --force]` | Generates the four UI sound effects |
| `npm run dev` | Remotion Studio preview |
| `npm run gaps -- --demo=<slug>` | Silence between cues against the pacing targets |
| `npm run stills -- --demo=<slug> [--frames=…]` | Stills at the middle of every cue, in `stills/<slug>/` |
| `npm run render -- --demo=<slug>` | Renders `out/<slug>.mp4` and masters it to −14 LUFS |
| `npm run pace -- out/<slug>.mp4` | Cut and still-stretch report |
| `npm run capture -- <session> <step.mjs>` | Runs a Playwright capture step |
| `node capture/login.mjs <session>` | Logs in with the test account from `.env.local` |
| `node capture/query.mjs "select …"` | Runs one read-only query against the test database |
