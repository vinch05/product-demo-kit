# 3. Storyboard

Write the storyboard before capturing anything. It decides which app states you need, and some states take real setup (an active add-on, a client invited, a request signed). Save it as `plans/<slug>/storyboard.md` (`npm run new-demo` creates it from [../templates/storyboard.md](../templates/storyboard.md)). The filled reference is [../examples/sample-reports/storyboard.md](../examples/sample-reports/storyboard.md).

Start from [pattern.md](pattern.md): the scene order, lengths and pacing to follow.

## Process

1. **List the outcome and the path.** Write the one-sentence outcome (from intake), then the click path in the real app, from the entry point to the payoff. Walk the app or read the routes to confirm every step exists.
2. **Cut it into chapters.** One chapter per job the viewer must learn. Each chapter has one role (for example admin or customer), so the role pill switches cleanly. A typical feature has 4–7: for example Open, Create, Review, Share. Each chapter name becomes a step in the header tracker.
3. **Bookend with explainer slides.** Before the walkthrough: title, then "what it does" (three benefits at most) and an "N simple steps" overview. After it: a recap of the chapters with real-screen thumbnails, then an end card that says where to start in the app. These are animated slides, not app screens.
4. **Write beats.** A beat is one narration line plus what the viewer sees. For each beat record:
   - the narration line (cue id plus text)
   - the screen (screenshot id) and its breadcrumb
   - the action: click target, typed text, or none
   - the highlight: which element gets a ring, and its label
   - the camera: full screen, or zoom to a region
   - the keyword: the spoken word the click, highlight or screen change lands on
5. **Mark every screen as capture, illustration or slide.**
   - Capture is the default for anything the viewer will do in the app.
   - Illustration only when the app can't reach that state (for example a step that needs a real phone). Label it on screen.
   - Slide for the bookends only.
6. **List the states to capture.** Turn the beats into a capture list: the screen, the account, the data needed, and the setup that produces it (for example "add-on not purchased" must be captured *before* buying it). Order it so each capture happens before the action that destroys that state.
7. **Flag privacy and branding** per screen: emails, names, card data, live QR codes and links (blur these), and vendor logos or test banners (hide them in the DOM before capture).
8. **Show the user the storyboard** (chapters, beats and the illustration list) before capturing.

## Rules of thumb

- **One focus per beat.** Each beat gets one highlight and one action; if a screen needs two, split the beat.
- **Lead the eye.** Zoom from full screen (so viewers learn where they are) to the target region, then ring the element.
- **Make each click visible.** Cursor travels about 20–28 frames, lands on the keyword, a ripple plays, and the next screenshot crossfades in 8–10 frames later.
- **Label the payoff state** with a short ring label: "Waiting on client", "Active · 3 new notices", "$4,109.45 balance due".
- **Keep label text short:** 2–6 words, the app's own wording where possible.
- **Long waits** (2–10 business days) become a status change on the real list, not a countdown slide.
- **Length:** about 4 minutes for a full feature walkthrough with an overview. Cut beats before speeding up the voice.
