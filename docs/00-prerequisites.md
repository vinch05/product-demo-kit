# 0. Prerequisites

Install and gather everything below before starting a demo. Once you're set up, `npm run preflight` checks all of it and prints OK, WARN or FAIL per item, without showing any secret values.

## 1. Software

| Item | Version | Install |
|---|---|---|
| nvm | latest | `curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh \| bash` |
| Node.js + npm | 24.x (tested on 24.22.1) | `nvm install 24.22.1 && nvm use` |
| Git | any | `xcode-select --install` (macOS) or your package manager |
| ffmpeg | bundled with Remotion | Nothing to install. Run it as `npx remotion ffmpeg`. This build lacks some filters (`fps=`, `tile=`, `silenceremove`), so the scripts avoid them. |
| zsh | any | Only for `capture/preflight.sh` and `capture/crop.sh`. It ships with macOS. |

## 2. npm packages

`npm install` installs everything from `package.json`:

| Package | Used for |
|---|---|
| `remotion`, `@remotion/cli`, `@remotion/bundler`, `@remotion/renderer`, `@remotion/media`, `@remotion/google-fonts` (4.0.540) | Building, previewing, stills and rendering |
| `@elevenlabs/elevenlabs-js` (2.75.0) | Voice, word timings, speech-to-text checks, music, sound effects |
| `playwright` (1.60.0) | Capturing real app screens |
| `pg` | Optional read-only lookups in a test database |
| `@supabase/supabase-js` | Optional adapters for Supabase-backed test environments |
| `typescript`, `@types/react` | Type checking |

## 3. Browser downloads

- [ ] `npx playwright install chromium` downloads the browser used to capture screens.
- [ ] `npx remotion browser ensure` downloads the headless Chrome used to render. Otherwise it downloads on the first render (about 140 MB).
- [ ] Internet access at render time, because the Inter font loads from Google Fonts.

## 4. Keys and accounts (`.env.local`)

Copy `.env.example` to `.env.local`. It's git-ignored, so never commit it.

| Key | Needed for | Where to get it |
|---|---|---|
| `ELEVENLABS_API_KEY` | **Required.** Voice, alignment, speech-to-text, music, sound effects | elevenlabs.io → Settings → API Keys. Your plan needs text-to-speech, speech-to-text (`scribe_v1`), forced alignment, Music (`music_v1`) and Sound Effects. One full pass costs about 700 credits (about $0.25) per minute of video, or about 2,800 credits ($1) for a 4-minute demo; see [Credit cost](06-audio.md#credit-cost). |
| `APP_URL` | Capturing | The URL of the app under test. The bundled sample app runs at `http://localhost:4173`. |
| `CAPTURE_EMAIL`, `CAPTURE_PASSWORD` | Apps with a login | A **test** account |

### Optional settings

Add these to `.env.local` only when you need them.

| Key | Default | Purpose |
|---|---|---|
| `LOGIN_PATH` | `/login` | Login page |
| `LOGIN_EMAIL_SELECTOR`, `LOGIN_PASSWORD_SELECTOR`, `LOGIN_SUBMIT_SELECTOR` | `input[type=email]`, `input[type=password]`, `button[type=submit]` | How `capture/login.mjs` fills your login form |
| `LOGIN_SUCCESS_URL` | any page outside `LOGIN_PATH` | Regex for the page you land on after signing in, for example `/dashboard` |
| `CAPTURE_HIDE_SELECTORS` | `nextjs-portal,.tsqd-open-btn-container` | CSS selectors to hide in every screenshot, comma-separated: sandbox banners, dev overlays, chat widgets |
| `CAPTURE_HIDE_TEXT` | none | Hide short elements whose text matches these regexes, separated by `\|` |
| `CAPTURE_VIEWPORT_HEIGHT` | `900` | Browser height while capturing |
| `DATABASE_URL` | none | A **test** database, for read-only lookups (`capture/query.mjs`) |
| `ALLOW_TEST_ADMIN` | `no` | Set to `yes` to allow the Supabase adapters. Test environments only. |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | none | Used by the adapters to mint sessions or build invite links without sending email |
| `INVITE_LINK_TEMPLATE` | `/signup?token={token}&otp={otp}&email={email}&name={first_name}&last_name={last_name}` | Your app's signup link |

Payment flows should use the provider's test mode (for example Stripe's test card `4242 4242 4242 4242`).

## 5. The app you are demoing

- [ ] It runs locally or on a staging URL that points at **test data**, never production.
- [ ] You can sign in with a test account, and you're allowed to create test records (customers, requests, purchases with test cards).
- [ ] Any email the flow sends goes to an inbox you control (for example plus-addresses).
- [ ] If it embeds third-party widgets, check which origins they allow. Some only embed on `https://localhost`. For Next.js, `next dev --experimental-https` gives you a local certificate.

## 6. Assets

- [ ] Brand wordmark and icon (PNG or SVG) in `public/demos/<slug>/brand/`.
- [ ] Sound effects in `public/sfx/` (`click`, `soft`, `whoosh`, `ding`). This repo ships a set generated with ElevenLabs; `npm run sfx -- --force` makes your own.
- [ ] The old demo video or script, if one exists (`npm run transcribe -- old.mp4`).

## 7. Optional

- [ ] Claude Code, to use the bundled skill in `.claude/skills/product-demo-video/`.
- [ ] Remotion's own skills: `npx skills add remotion-dev/skills`.
- [ ] A real phone, for steps that only run on a phone (for example ID verification via QR code). Otherwise illustrate that step and label it.

## Ready check

- [ ] `node -v` prints `v24.x`
- [ ] `npx remotion ffmpeg -version` runs
- [ ] `.env.local` has `ELEVENLABS_API_KEY` and `APP_URL`
- [ ] `npm run preflight` prints **Ready.**
