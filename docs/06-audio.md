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

## Mix (`DemoShell` in the kit)

- **Voice:** volume 1.6 (`voiceVolume`).
- **Music:** ducks to 0.10 while anyone is speaking and rises to 0.17 in the gaps, with a 12-frame ramp (`musicUnderVoice`, `musicInBreaks`). It fades in over 1 s and out over 3 s.
- **Whoosh:** volume 0.12, 4 frames before every scene change. This is automatic.
- **Per-demo sound effects** (`sfx` prop, using `SFX.click`, `SFX.soft` and `SFX.ding`):
  - clicks at 0.25–0.35 on each click frame
  - soft pops at 0.25 on slide items
  - dings at about 0.18 on payoffs (Submitted, Ready)

## Master

`npm run render -- --demo=<slug>` masters automatically: −14 LUFS, true peak −1.5 dBTP. To master another file, use `npm run master -- <file.mp4>`.
