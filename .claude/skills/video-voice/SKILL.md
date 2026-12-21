---
name: video-voice
description: Generate and edit the narrator for a promo or demo video with ElevenLabs - voice choice, settings, delivery, word timings, checking pronunciation, reusing lines and what to do when credits run out. Use when adding or changing narration, when a line sounds flat or wrong, or when voice generation fails.
---

# Video voice

## Check the balance first

Running out halfway leaves some lines recorded and no word timings. Compare the characters needed with what's left before you start:

```bash
npm run voiceover -- --short=<slug> --dry      # or --demo=<slug>
```

Balance command, prices and credits per character: `docs/06-audio.md`. Keep some spare, because **every run aligns every line again**, even lines that didn't change. Tell the user the cost before generating.

## Set up a short

In the spec, put `say: {id, text}` on each beat and set `voice: {files: 'shorts/<slug>/voice', words}`. Next to the spec, create `<slug>.words.ts`:

```ts
export const words: Record<string, {text: string; start: number; end: number}[]> = {};
```

For a private short, the files go in `shorts/private/<slug>/voice`. Demos use `narration.ts` (`docs/04-script.md`).

## Generate

```bash
npm run voiceover -- --short=<slug> --only=hook   # sample one line and listen
npm run voiceover -- --short=<slug>               # the rest; fills in the word timings
```

- Recordings are cached by line id. If you change a line's text, use `--only=<id>`, or give it a new id to keep the old take.
- `check` reports lines whose text no longer matches the recording.

## Delivery

| | `stability` | `style` | Sounds |
|---|---|---|---|
| Promo (the default for shorts) | 0.42 | 0.35 | Expressive, more variation |
| Walkthrough | 0.62 | 0.12 | Calm and even |

- Use one voice throughout. The default is Eric; `npm run voices` lists others.
- Shape the delivery with punctuation: a period for weight, `...` for suspense, a comma for a breath.
- If a line is wrong, change its wording before its settings. Then try a new take.

## Reuse and cut lines

Reusing a recorded line costs nothing. This works when the voice is the same and the cut falls in a silence:

- Find the silence in the word timings or the waveform, and cut there. Keep about 0.3 s between sentences.
- Don't start on a line whose rise or fall belongs to a longer sentence.
- Level the piece to −22 LUFS like the others, and shift its word timings by the amount you cut.
- A walkthrough line sounds calmer than promo lines. Tell the user if you mix them.

## If credits run out

Say so. Don't switch accounts, keys or voices on your own. Use what was recorded, reuse approved lines, or ask the user to top up. If alignment failed, set word times from the pauses in the waveform and tell the user which lines were done that way.

## Check

- Demos: `npm run stt-check -- --demo=<slug>` compares the speech with the script. Brand names are often misheard by the checker, so listen before you re-record.
- You can't hear the result. Say what you verified, and ask the user to listen once.
