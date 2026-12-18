# 8. QA, pacing and delivery

## Stills before the full render

```bash
npm run stills -- --demo=<slug>                  # a still at the middle of every cue
npm run stills -- --demo=<slug> --frames=2340,3350
```

Stills land in `stills/<slug>/`, named by frame and cue. A full render takes about 5 minutes; stills catch most problems in seconds. Look at every still and check:

- [ ] The highlight is on the right element. Its label is readable and doesn't cover the target.
- [ ] The camera shows context (you can tell which page this is), not just a crop.
- [ ] No private data: emails, card names and live QR codes are blurred, and no stray real names remain.
- [ ] No vendor branding, test banners, dev indicators, tours or chat bubbles.
- [ ] The breadcrumb matches the screen. The tracker and role pill match the chapter.
- [ ] Captions sit on one or two lines, aren't clipped, and don't cover the action.
- [ ] Slides have no big empty areas, and cards don't overlap.

## Pacing

- [ ] `npm run gaps -- --demo=<slug>` shows 1.3–1.8 s between scenes and 0.3–1.0 s inside a scene.
- [ ] Every click lands on its keyword, and the screen changes 8–10 frames after.
- [ ] Payoffs land on their word.
- [ ] Every scene change is the same crossfade (`DemoShell` does this; scenes shouldn't fade themselves).
- [ ] Optional: `npm run pace -- out/<slug>.mp4`. Its 2-second "still" threshold is tuned for short social reels; in a demo, 2–3 s holds for reading are fine. Fix only long dead stretches.

## Render

```bash
npm run render -- --demo=<slug>     # out/<slug>.mp4, mastered to −14 LUFS
```

In Claude Code, run it as a background task and wait for the notification.

## Deliver

Give the user:

- [ ] The video path, with an inline video embed.
- [ ] What changed from the old version, or what's new.
- [ ] Which screens are illustrations, and why.
- [ ] Anything shown from a different test firm or account, and any real names still visible.
- [ ] Every change made in the test environment:
  - agreements signed
  - add-ons bought with test cards
  - clients created
  - emails sent
  - sessions minted
- [ ] Confirmation that the app repo is back to its previous state (dev server stopped, generated files reverted), and that nothing is committed.
