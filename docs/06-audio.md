# 6. Voice, music and mix

## Voice

```bash
npm run voiceover -- --demo=<slug> --only=intro   # one sample first, and listen to it
npm run voiceover -- --demo=<slug>                # all cues
npm run stt-check -- --demo=<slug>                # pronunciation check
```

`voiceover` does the following for each cue:
1. generates it with ElevenLabs
2. trims the edges and shortens pauses longer than `PAUSE_MAX`
3. levels it to −22 LUFS
4. force-aligns the words into `public/demos/<slug>/voice/words.json`

Raw MP3s are cached in `assets/voice-raw/<slug>/`. Use `--force` to regenerate all of them, or `--only=<cue>` for one.

The timeline reads cue lengths and word times from `words.json`, so **regenerate the voice before tuning any timing**.

`stt-check` transcribes each cue and diffs it against the script. Differences that are only digits against spelled numbers are expected; re-generate any cue whose words differ.

## Music

Edit `plans/<slug>/score.json` (see [../templates/score.json](../templates/score.json)), then:

```bash
npm run score -- plans/<slug>/score.json
```

- Use a calm corporate underscore: soft piano, warm pads, a light pulse, around 92 bpm, no busy melody.
- Make it about 30 s longer than the video.
- Sections are 3–120 s each.
- The output is levelled to −20 LUFS in `public/demos/<slug>/music.wav`.

`npm run loudness -- <file.wav>` prints a track's level every half second and marks the drops.

## Mix (`DemoShell` in the kit)

- **Voice:** volume 1.6 (`voiceVolume`).
- **Music:** ducks to 0.10 while anyone is speaking and rises to 0.17 in the gaps, with a 12-frame ramp (`musicUnderVoice`, `musicInBreaks`). It fades in over 1 s and out over 3 s.
- **Whoosh:** volume 0.12, 4 frames before every scene change. This is automatic.
- **Per-demo sound effects** (`sfx` prop, using `SFX.click`, `SFX.soft` and `SFX.ding`):
  - clicks at 0.25–0.35 on each click frame
  - soft pops at 0.25 on slide items
  - dings at about 0.18 on payoffs (Submitted, Ready)

## Credit cost

These figures were measured on an ElevenLabs pay-as-you-go account in December 2026, using the account's usage stats. Other plans count credits differently, so after your first sample, check your own numbers with the command below.

The dollar figures use the list prices on [elevenlabs.io/pricing/api](https://elevenlabs.io/pricing/api) in December 2026. They match the credits on this account at about $0.00036 per credit, or about 2,750 credits per dollar. Prices change, so check that page before you budget.

### Per demo

| | Sample Reports (this repo): 40 s, 8 lines | A 4-minute feature walkthrough: 38 lines |
|---|---|---|
| Voice (`eleven_multilingual_v2`) | 108 (494 characters) | 812 (3,693 characters) |
| Music (`music_v1`) | 371 (54 s track) | 1,937 (4.7-minute track) |
| Word timings and pronunciation check (speech-to-text) | 8 | about 80 |
| **One full pass** | **about 490** | **about 2,830** |
| **In dollars, at list prices** | **about $0.18** | **about $1.02** |
| Sound effects (`npm run sfx`, once per repo) | 18 for the 4 in `public/sfx/` | reused, so 0 |
| Transcribing an old video (`npm run transcribe`, optional) | none | about 36 for a 4-minute video |

One full pass costs **about 700 credits, or about $0.25, per minute of finished video**, and music is about two-thirds of that. Budget about twice that for a first demo, to allow for retakes.

### Rates

| Step | Credits | List price | Billed on |
|---|---|---|---|
| Voice | about 0.22 per character, which is about 230 per minute of narration | $0.08 per 1,000 characters | the script text, for every cue generated |
| Music | about 6.9 per second, which is about 410 per minute | $0.15 per minute | the full track length, including the extra 30 s |
| Speech-to-text | about 9 per minute of audio, per pass | $0.20 per hour | `voiceover` re-aligns every cue on each run; `stt-check` and `transcribe` are one pass each |
| Sound effects | about 4–5 per short effect | $0.12 per minute | each effect generated |

### Keeping it down

- Lock the script before generating the voice, and sample one cue first with `--only=intro` (about 15 credits).
- `voiceover`, `score` and `sfx` cache their raw MP3s in `assets/`, so a rerun without `--force` costs only the re-alignment. Re-voicing one line with `--only=<cue>` costs 10–40 credits.
- Music is the big cost, and every new take costs the whole track again. Lock the video's length and check the plan with `npm run score -- <plan> --dry` before composing.
- Keep the music's extra length at about 30 s; every extra minute costs about 410 credits.

### Check your balance

```bash
node --env-file=.env.local -e "fetch('https://api.elevenlabs.io/v1/user/subscription',{headers:{'xi-api-key':process.env.ELEVENLABS_API_KEY}}).then(r=>r.json()).then(s=>console.log(s.tier, s.character_count, '/', s.character_limit))"
```

This prints the plan, the credits used this period and the period's limit. The ElevenLabs dashboard's usage page shows the same numbers broken down by product.

## Master

`npm run render -- --demo=<slug>` masters automatically: −14 LUFS, true peak −1.5 dBTP. To master another file, use `npm run master -- <file.mp4>`.
