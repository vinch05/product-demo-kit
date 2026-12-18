# 4. Script

The script lives in `src/demos/<slug>/narration.ts` ([template](../templates/demo/narration.ts)), and the scene order in `plan.ts` ([template](../templates/demo/plan.ts)). Each cue is one or two sentences with a short id. The timeline is built from the cue order in `plan.ts`, and visuals sync to *words* inside cues.

## Writing rules

- **Keep the user's script** when one exists. Add lines only where viewers need extra insight. Tell the user exactly what changed.
- **Plain words, the app's own labels.** Say button and status names exactly as the UI shows them, so viewers can find them.
- **One cue per beat.** Split a long sentence when two different things need to happen on screen.
- **Spoken numbers in the cue, written numbers in the captions.** Write "twenty twenty-six" or "two to ten" in the cue; `SPELLED` in `plan.ts` converts them back to 2026 and 2 to 10 for the captions. Add new pairs there.
- **Spell brand names the way they're said** ("Acme Books", not "AcmeBooks"), so the voice says them clearly.
- **Keywords.** Every action needs a distinct spoken word to land on ("click **New** report", "select **Create**"). If a word repeats in a cue, `at(cue, word, nth)` picks the occurrence.

## Voice settings that worked

```ts
export const VOICE_ID = 'cjVigY5qzO86Huf0OWal';
export const MODEL_ID = 'eleven_multilingual_v2';
export const VOICE_SETTINGS = {stability: 0.62, similarityBoost: 0.8, style: 0.12, useSpeakerBoost: true};
export const SPEED = 1.0;
export const PAUSE_MAX = 0.45;
export const ALIGN_WORDS = true;
```

`VOICE_ID` is Eric (smooth, trustworthy, middle-aged American). Other good fits on this account:

- Sarah (`EXAVITQu4vr4xnSDxMaL`): reassuring, confident.
- Matilda (`XrExE9yKIg1WjnnlVkGX`): professional, upbeat.
- Bill (`pqHfZKP75CvOlQylNhV4`): mature, crisp.

List all voices with `npm run voices`.
