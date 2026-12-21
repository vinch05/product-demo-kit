---
name: video-screenshots
description: Capture, crop and use real app screenshots in a video - choosing the screens, what area to zoom to, readable phone crops, hiding private data, and what to do when a screen cannot be captured. Use when screenshots look small, blurry, cut off, empty or unreadable, when adding a product screen to a video, or before publishing one that shows real accounts.
---

# Screenshots in video

Show the real app, large, cropped to the part that proves the line being spoken.

## Capture

Follow `docs/05-capture.md`: test data only, twice the pixel density, vendor and test banners hidden before the shot. Final screens are 3200×1752, positioned in a 1600×876 space.

## Choose the crop

A short's card takes the shape of `focus`, so the crop decides the layout.

- **Fill it.** Crop to content. A crop with a blank half looks like a mistake.
- **Landscape:** a crop about 1.5 times as wide as it is tall fills the most room.
- **Phone:** close to square, 450–550 wide. If the text would still be small, crop to the one column or row that matters.
- **Cut in the gaps.** Start and end between columns or at a panel's edge, never through a word. Leave 10–20 px around text.
- **Show less, larger.** If a viewer needs to read it, it should be readable in a phone screenshot of the video.
- **Leave the bottom left quiet** when the beat has a `note`, because the note covers it.
- After a click, show the thing that changed, not the whole page again.

Measure positions instead of guessing them. Use `mark()` while capturing, or draw a grid of lines every 50 px over the screenshot and read them off.

## Highlights

- `ring` takes one mark or a list. In a list, each ring ends when the next begins, so time them to the words.
- The ring adds 6 px on every side. For a table row, use the height of the text (about 13), not the row, or it covers its neighbours.
- Ring only what has data in it. A tall ring around empty cells points at nothing.

## Privacy

- Blur emails, real names, account numbers, card data, QR codes and links with `blurs`. They're painted onto the screenshot, so they stay in place while the camera moves.
- `blurs` hide data in the video, **not in the image file**. Keep the screenshots themselves out of Git unless they contain only sample data.
- Check moving frames in the finished video, not just stills. A zoom or a cut can show an area you didn't plan to.

## When you can't capture a screen

1. Look for a test record that's already in that state.
2. Ask the user for a clean capture. Don't sign in to live accounts, or start paid or AI jobs there, without asking.
3. As a last resort in a promo, redraw the screen from a real capture: same layout, labels and figures, with a sample name. **Tell the user it's a redraw, and offer to swap in the real one.** Never invent a screen or a result the product doesn't have.

In a walkthrough, never redraw app screens. Use a labelled illustration (`docs/05-capture.md`).
