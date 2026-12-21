---
name: video-review
description: Check a promo or demo video before handing it over - stills and moving frames, privacy, true claims, sound-off story, captions, audio levels - then render, deliver and write the post. Use when a video is nearly done, before rendering the final, before anything is posted publicly, or when the user asks if a video is ready.
---

# Video review

Look at the finished file, not just the code or the stills.

## 1. Automatic checks

```bash
npm run typecheck
npm run short -- check <slug>      # shorts
npm run gaps -- --demo=<slug>      # demos
```

Fix every ERROR. Fix every WARN, or say why it's fine.

## 2. Stills

`npm run short -- stills <slug>` or `npm run stills -- --demo=<slug>`. Look at every one, in both sizes.

- [ ] The first frame works alone as a thumbnail.
- [ ] With the sound off, the story and the purpose are clear.
- [ ] Nothing is cut through a word, wrapped badly or left mostly empty (`video-layout`).
- [ ] App text that matters is readable on a phone (`video-screenshots`).
- [ ] No ring, note or cursor covers what it points to.
- [ ] Labels match what the screenshot shows.

## 3. Render and look at moving frames

```bash
npm run short -- render <slug>
mkdir -p stills/frames && npx remotion ffmpeg -i out/shorts/<slug>-wide.mp4 -r 2 stills/frames/%03d.jpg
```

Do the same for the phone file. Look around every cut for flashes, jumping headlines, and private data that shows for a moment.

## 4. Privacy

- [ ] No real names, emails, account numbers, live QR codes, test banners or unreleased features. Be stricter for public posts.
- [ ] Before a commit: `git status` and `git add -An` list nothing from a private demo or short, and no screenshots of real accounts.

## 5. Claims

- [ ] Every number and promise has a source in `post.md`.
- [ ] Redrawn or illustrated screens are listed for the user.

## 6. Audio

- [ ] The master reads about −14 LUFS, with a peak below −1 dBTP.
- [ ] The speech matches the script (`video-voice`). If you couldn't check it, say so.

## 7. Hand over

Shorts are in `out/shorts/`: both videos, a cover for each, and an `.srt` file if there's a voice.

| Where | File |
|---|---|
| Slack, LinkedIn, X, email, website | wide |
| TikTok, Instagram Reels and Stories, YouTube Shorts | phone |

Give the user the videos, what changed, the post copy, and anything they need to check themselves. For demos, use the list in `docs/08-qa-and-delivery.md`.

**Never post, upload or send a video** unless the user asks for that specific post.
