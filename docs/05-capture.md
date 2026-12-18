# 5. Capture real screens from the app

Drive the app with Playwright and screenshot every state the storyboard needs. Screens are 1600×900 CSS pixels at deviceScaleFactor 2 (3200×1800), which leaves room to zoom about 2× in the video and stay sharp.

## Run the app

- Point it at **test data**, never production.
- Keep it running for the whole capture session. In Claude Code, run it as a background task with a long timeout.
- If it embeds third-party widgets, check which origins they allow. Some only embed on `https://localhost`. For Next.js, `next dev --experimental-https` gives you a local certificate. The harness ignores certificate errors.
- When you're done, stop the server and revert any files the dev server rewrote in the app's repo.

## Sessions

Sessions are stored in `capture/sessions/<name>.json`.

| Who | How |
|---|---|
| A test user with a login | Set `CAPTURE_EMAIL`, `CAPTURE_PASSWORD` and the `LOGIN_*` selectors in `.env.local`, then run `node capture/login.mjs <session>`. |
| A user invited during the demo | On Supabase test environments, run `node capture/adapters/supabase-invite-link.mjs <email>` (with `ALLOW_TEST_ADMIN=yes`). It writes the signup link the invite email would carry; open it from a step script with a fresh, empty session. |
| An existing test user, read-only | Run `node capture/adapters/supabase-session.mjs <email> <session>` on Supabase test environments only. Tell the app owner you did. |
| A record that already has the state you need | Run `node capture/query.mjs "select …"`. It runs one read-only SELECT against `DATABASE_URL`. |

## The harness

Run `npm run capture -- <session> path/to/step.mjs`. A step script exports `async ({p, shot, go, text, mark, top, ctx, b}) => {}`. See `examples/sample-reports/capture.mjs` and `capture/example-step.mjs`.

| Helper | What it does |
|---|---|
| `go(path)` | Opens `APP_URL + path` and waits for it to settle |
| `shot(name)` | Saves `capture/shots/<name>.png` |
| `mark(name, locator)` | Records the element's box in CSS px to `capture/marks.json`. Use it for camera, cursor and ring positions. |
| `top()` | Scrolls every scroll container to the top. Many apps scroll an inner container, not the window. |
| `text()` | Returns page text, to check state |

The harness hides `CAPTURE_HIDE_SELECTORS` (CSS) and any short element matching `CAPTURE_HIDE_TEXT` (regex, `|`-separated) on every page and frame. Use these for sandbox banners, dev overlays, devtools buttons and chat bubbles.

## Crop into demo screens

```bash
zsh capture/crop.sh <slug> shot-name:screen-name [more pairs…]
```

This writes 3200×1752 JPGs to `public/demos/<slug>/screens/`. The video uses a 1600×876 CSS coordinate space.

- If hiding a sticky banner leaves a 24 px gap at the top, keep the default `CROP_TOP=48`. Positions in the video are then the `mark()` values with 24 subtracted from y.
- If hiding leaves no gap (as in the sample app), use `CROP_TOP=0`. Positions equal the `mark()` values.

## Third-party branding

Keep a vendor's UI when it's part of the flow, but hide its logo, badges, sandbox toggles and footers inside the page, right before each screenshot:

```js
import {hideBranding} from '../../capture/hide-branding.js';

for (const frame of p.frames()) await frame.evaluate(hideBranding, ['VendorName', 'SOC 2', 'Powered by']).catch(() => {});
```

It collapses each matching row with `display: none`, so the layout closes up instead of leaving a gap. It also works inside cross-origin iframes, because Playwright can evaluate in every frame.

Also:
- Blur live QR codes, session links, real emails and card names in the video (`blurs` on `Screen`).
- Type sample data into forms (`jane.doe@example.com`, SSN `123-45-6789`).

## Lessons from real captures

- **Order captures by state.** Capture "before" states before the action that removes them (for example a "Get the add-on" banner that disappears after purchase).
- **Onboarding tours** pop up on first visits. Dismiss them before every shot; a tour left open ruins a capture.
- **Hosted checkout pages** (Stripe and similar):
  - They localise currency by IP; pick USD and a US billing country.
  - Card fields live in iframes; use frame locators.
  - Use test cards only.
- **Emails go out for real.** Create demo customers on addresses you control.
- **Magic links** often redirect to a deployed site, not your local app. Build the link yourself (adapter) and open it locally.
- **Phone-only steps.** Some steps run only on a real phone, such as an identity check started from a QR code; emulated devices and fake cameras don't get past them. Capture the hand-off screen, then illustrate the next step and label it "Illustration".
- **States that take days** (approvals, syncs): find a test record that already has the state (`query.mjs`), or show the real status filter or counter plus an animated tracker slide.
- **Viewing changes data.** Opening a record can mark its notifications as read. Capture list screens first, and make labels match what the screenshot actually shows.
- **Form quirks.** Fields that load async (city after state) can reset checkboxes. Fill dependent fields first and tick consent boxes last.
