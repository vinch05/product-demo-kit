# product-demo-kit

Make narrated **product demo and feature walkthrough videos** from real screenshots of your app. You get:

- camera moves, an animated cursor and highlight rings
- a chapter tracker and word-synced captions
- an AI narrator, a music bed that ducks under the voice, and UI sound effects

It's built on [Remotion](https://www.remotion.dev), [Playwright](https://playwright.dev) and [ElevenLabs](https://elevenlabs.io).

| Animated explainer slide | Walkthrough on real screens | Highlights and breadcrumbs |
|---|---|---|
| ![Title slide](docs/images/title-slide.jpg) | ![Walkthrough](docs/images/walkthrough.jpg) | ![Highlight](docs/images/highlight.jpg) |

## What's inside

| Folder | Contents |
|---|---|
| `src/kit/` | Reusable Remotion components:<br>• `Screen`: browser frame with camera, cursor, click ripples, highlight rings, blur masks and a breadcrumb<br>• `Header`: chapter tracker, role pill and chapter toast<br>• `Captions`, `Stage`, `Tag`, `Icon`<br>• `DemoShell`: crossfades, voice, sound effects and ducked music<br>• `createTimeline`: word-synced frames and captions |
| `scripts/` | Voiceover (generate, trim, level, align), speech-to-text check, voice list, old-video transcription, music, sound effects, pacing gaps, stills, render and master, pace report, new-demo scaffold |
| `capture/` | Playwright capture harness, login helper, test-UI hiding, vendor-branding hider, crop, read-only DB lookup, optional Supabase test adapters, preflight |
| `templates/` | Demo scaffold, storyboard, music plan |
| `examples/` | A small sample app ("Acme Books") and its finished example demo |
| `docs/` | The full guide, from prerequisites to delivery |
| `.claude/skills/product-demo-video/` | A Claude Code skill that runs the whole workflow |
| `public/sfx/` | Click, soft pop, whoosh and ding, generated with ElevenLabs for this repo |

## Quick start

```bash
git clone https://github.com/vinch05/product-demo-kit.git && cd product-demo-kit
nvm use && npm install && npx playwright install chromium
cp .env.example .env.local        # add your ELEVENLABS_API_KEY
npm run preflight
npm run dev                       # open the SampleReports composition
npm run render -- --demo=sample-reports
```

## Prerequisites

| Need | Notes |
|---|---|
| Node.js 24 (via nvm) and npm | `nvm install 24.22.1` |
| Git, zsh | macOS has both |
| ffmpeg | Bundled with Remotion: `npx remotion ffmpeg` |
| Chromium for capture | `npx playwright install chromium` |
| Headless Chrome for render | `npx remotion browser ensure`, or it downloads on the first render |
| **ElevenLabs API key** | Text-to-speech, forced alignment, speech-to-text, Music and Sound Effects. About 700 credits, or $0.25, per minute of finished video ([Credit cost](docs/06-audio.md#credit-cost)) |
| A test environment of your app | Test accounts and test data only; payments in test mode |

Details: [docs/00-prerequisites.md](docs/00-prerequisites.md).

## Keys

All keys go in `.env.local`, which is git-ignored. [`.env.example`](.env.example) lists every one:

| Key | Required | Purpose |
|---|---|---|
| `ELEVENLABS_API_KEY` | yes | Voice, word timings, pronunciation check, music, sound effects |
| `APP_URL` | yes | The app to capture. The sample app runs at `http://localhost:4173`. |
| `CAPTURE_EMAIL`, `CAPTURE_PASSWORD`, `LOGIN_*` | if your app has a login | Test account and login form selectors |
| `CAPTURE_HIDE_SELECTORS`, `CAPTURE_HIDE_TEXT` | optional | Hide sandbox banners, dev overlays and chat widgets in every screenshot |
| `DATABASE_URL` | optional | Read-only lookups in a test database |
| `ALLOW_TEST_ADMIN`, `SUPABASE_*` | optional | Supabase test-environment adapters (off by default) |

## Workflow

| Step | Guide |
|---|---|
| 0. Prerequisites | [docs/00-prerequisites.md](docs/00-prerequisites.md) |
| 1. Getting started | [docs/01-getting-started.md](docs/01-getting-started.md) |
| 2. Intake: what to ask | [docs/02-intake.md](docs/02-intake.md) |
| 3. Storyboard | [docs/03-storyboard.md](docs/03-storyboard.md) |
| 4. Script | [docs/04-script.md](docs/04-script.md) |
| 5. Capture real screens | [docs/05-capture.md](docs/05-capture.md) |
| 6. Voice, music, sound effects | [docs/06-audio.md](docs/06-audio.md) |
| 7. Build in Remotion | [docs/07-build.md](docs/07-build.md) |
| 8. QA, pacing, delivery | [docs/08-qa-and-delivery.md](docs/08-qa-and-delivery.md) |

## Principles

1. **Real app screens for anything the viewer will do.** Animated slides are only for the title, "what it does", the steps overview, recap and end card, and those should be lively.
2. **Hide third-party branding and test-only UI** inside the page before each screenshot. Blur private data, and use sample data.
3. **Pacing follows the voice.** Clicks land on the spoken word, scenes crossfade the same way every time, and chapter breaks are 1.3–1.8 s.
4. **Show where things are**, with breadcrumbs and a chapter tracker.
5. **Illustrate only what can't be captured,** and label it.

## License

MIT; see [LICENSE](LICENSE). Remotion has its own license: companies with 4 or more people need a [Remotion company license](https://www.remotion.dev/license). Voices, music and sound effects you generate are covered by your ElevenLabs plan's terms.
