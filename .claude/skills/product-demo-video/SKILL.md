---
name: product-demo-video
description: Make a narrated product demo or feature walkthrough video (1920x1080) from real screenshots of a web app using this repo's kit. Covers prerequisites, intake questions, storyboarding, script, capturing clean screens, voice and music, the Remotion build (camera moves, cursor, highlights, breadcrumbs, animated explainer slides), QA, pacing and the final render. Use when the user asks for a demo, walkthrough or feature video of an app, or shares an old demo recording to improve.
---

# Product demo video

Use this repo's kit and scripts. The guides live in `docs/` at the repo root; read each one when you reach that step.

| Step | Guide | Output |
|---|---|---|
| 0. Prerequisites | `docs/00-prerequisites.md`, then `npm run preflight` | Every check passes |
| 1. Getting started | `docs/01-getting-started.md` | `npm run new-demo -- <slug> "<Title>"` |
| 2. Intake | `docs/02-intake.md` | Answers. Ask only what you can't look up. |
| 3. Storyboard | `docs/03-storyboard.md` | `plans/<slug>/storyboard.md`, shown to the user before capturing |
| 4. Script | `docs/04-script.md` | `src/demos/<slug>/narration.ts`, `plan.ts` |
| 5. Capture | `docs/05-capture.md` | `public/demos/<slug>/screens/*.jpg` and positions from `capture/marks.json` |
| 6. Audio | `docs/06-audio.md` | `npm run voiceover`, `stt-check`, `score` |
| 7. Build | `docs/07-build.md` | Scenes wired to word timings; the demo registered in `src/demos/index.ts` |
| 8. QA and render | `docs/08-qa-and-delivery.md` | `npm run stills`, `gaps`, `render` |

Go deeper on one part with its own skill: `video-storyboard`, `video-script`, `video-screenshots`, `video-voice`, `video-music`, `video-sound`, `video-pacing`, `video-animation`, `video-review`. Where a skill gives separate numbers for shorts and demos, use the demo ones. For a change to an existing demo, go straight to the skill it concerns, then review and render.

## Pattern

Follow `docs/pattern.md` for structure, scene lengths and pacing, unless the user asks for something different.

If `src/demos/local.ts` exists, it lists private baseline demos that were finished and approved. Before the storyboard, read the baseline's `plans/<slug>/storyboard.md`; before building, read its `scenes.tsx` and `plan.ts`. Copy its structure, timing and visual treatment, never its content, screenshots or names. Never commit or publish anything from a private demo.

## Rules

1. **Real app screens** for everything the viewer will do; never mock up app UI. Animated slides only for the title, "what it does", steps overview, recap and end card, and keep those lively.
2. **Keep vendor UI that's part of the flow, but hide its branding** inside the page before the screenshot (`capture/hide-branding.js`). Hide test-only UI with `CAPTURE_HIDE_*`.
3. **Keep the user's existing script** when there is one; say exactly what you changed.
4. **Breadcrumb on every screen** and a chapter tracker with a role pill.
5. **Pacing:**
   - clicks on the spoken word, with the next screen 8–10 frames later
   - highlights on their keyword
   - payoffs on their word
   - chapter breaks of 1.3–1.8 s (`npm run gaps`)
6. **Labels must match what the screenshot shows,** for example notice counts and statuses.
7. **Blur private data** (emails, card names, live QR codes and links). Use sample data in forms.
8. **Illustrate only what can't be captured,** and label it "Illustration".
9. **Test environments only.** Tell the user every change you made there (records created, emails sent, sessions minted).
10. **Render one full version, then stop.** Never publish or share the video unless asked.
