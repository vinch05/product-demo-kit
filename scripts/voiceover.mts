import {ElevenLabsClient} from '@elevenlabs/elevenlabs-js';
import {spawnSync} from 'node:child_process';
import {createWriteStream, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync} from 'node:fs';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {dirname} from 'node:path';
import type {Short} from '../src/kit/short-plan.ts';

const demo = process.argv.find((a) => a.startsWith('--demo='))?.slice('--demo='.length);
const shortSlug = process.argv.find((a) => a.startsWith('--short='))?.slice('--short='.length);
if (!demo && !shortSlug) throw new Error('usage: npm run voiceover -- --demo=<slug>|--short=<slug> [--only=<cue>] [--force] [--dry]');

// Reads a short's narration in the shape a demo's narration.ts exports.
const shortNarration = async (slug: string) => {
  const spec = [`src/shorts/${slug}.ts`, `src/shorts/private/${slug}.ts`].find((f) => existsSync(f));
  if (!spec) throw new Error(`no short at src/shorts/${slug}.ts`);
  const {short} = (await import(`../${spec}`)) as {short: Short};
  const {voice} = short;
  if (!voice) throw new Error(`${spec} has no voice; add voice: {files, words}`);
  return {
    ALL_CUES: short.beats.flatMap((beat) => (beat.say ? [beat.say] : [])),
    ALIGN_WORDS: true,
    MODEL_ID: 'eleven_multilingual_v2',
    PAUSE_MAX: voice.pauseMax ?? 0.45,
    SPEED: voice.speed ?? 1,
    VOICE_ID: voice.id ?? 'cjVigY5qzO86Huf0OWal',
    VOICE_SETTINGS: voice.settings ?? {stability: 0.42, similarityBoost: 0.8, style: 0.35, useSpeakerBoost: true},
    voiceFile: (id: string) => `${voice.files}/${id}.wav`,
    WORDS_FILE: spec.replace(/\.ts$/, '.words.ts'),
  };
};

const {ALL_CUES, ALIGN_WORDS, MODEL_ID, PAUSE_MAX = 0.4, SPEED, VOICE_ID, VOICE_SETTINGS, voiceFile, WORDS_FILE} = shortSlug ? await shortNarration(shortSlug) : await import(`../src/demos/${demo}/narration.ts`);

const RAW_DIR = `assets/voice-raw/${shortSlug ? `shorts-${shortSlug}` : demo}`;
const PAD = 0.08;
const VOICE_LUFS = -22;
const VOICE_PEAK = -1.5;

const ffmpeg = (ffmpegArgs: string[]) => spawnSync('npx', ['remotion', 'ffmpeg', '-hide_banner', ...ffmpegArgs], {encoding: 'utf8'});

const speechBounds = (file: string) => {
  const {stderr} = ffmpeg(['-i', file, '-af', 'silencedetect=noise=-45dB:d=0.05', '-f', 'null', '-']);
  const [h, m, sec] = stderr.match(/Duration: (\d+):(\d+):([\d.]+)/)!.slice(1).map(Number);
  const total = h * 3600 + m * 60 + sec;
  const starts = [...stderr.matchAll(/silence_start: ([\d.]+)/g)].map((x) => Number(x[1]));
  const ends = [...stderr.matchAll(/silence_end: ([\d.]+)/g)].map((x) => Number(x[1]));
  const lead = starts[0] === 0 ? ends[0] : 0;
  const lastEnd = ends.at(-1) ?? 0;
  const tail = starts.length > 0 && total - lastEnd < 0.05 ? starts.at(-1)! : total;
  return {start: Math.max(0, lead - PAD), end: Math.min(total, tail + PAD)};
};

const tightenPauses = (file: string) => {
  const {stdout, stderr} = ffmpeg(['-i', file, '-af', `silencedetect=noise=-35dB:d=${PAUSE_MAX}`, '-f', 'null', '-']);
  const text = `${stdout}${stderr}`;
  const starts = [...text.matchAll(/silence_start: ([\d.]+)/g)].map((x) => Number(x[1]));
  const ends = [...text.matchAll(/silence_end: ([\d.]+)/g)].map((x) => Number(x[1]));
  const cuts = ends.map((end, i) => [starts[i] + PAUSE_MAX / 2, end - PAUSE_MAX / 2] as const).filter(([a, b]) => b - a > 0.02);
  if (cuts.length === 0) return 0;
  const bounds = [0, ...cuts.flat(), Infinity];
  const keep = Array.from({length: cuts.length + 1}, (_, i) => [bounds[i * 2], bounds[i * 2 + 1]] as const);
  const graph = keep.map(([a, b], i) => `[0:a]atrim=start=${a}${Number.isFinite(b) ? `:end=${b}` : ''},asetpts=PTS-STARTPTS[s${i}]`).join(';');
  const tmp = file.replace(/\.wav$/, '.tight.wav');
  const result = ffmpeg(['-y', '-loglevel', 'error', '-i', file, '-filter_complex', `${graph};${keep.map((_, i) => `[s${i}]`).join('')}concat=n=${keep.length}:v=0:a=1[out]`, '-map', '[out]', '-c:a', 'pcm_s16le', tmp]);
  if (result.status !== 0) throw new Error(`tightening ${file} failed: ${result.stderr}`);
  renameSync(tmp, file);
  return cuts.reduce((sum, [a, b]) => sum + b - a, 0);
};

const args = process.argv.slice(2);
const force = args.includes('--force');
const dry = args.includes('--dry');
const only = args.find((a) => a.startsWith('--only='))?.slice('--only='.length);

const cues = (ALL_CUES as readonly {id: string; text: string}[]).map((cue, i) => ({cue, i, raw: `${RAW_DIR}/${cue.id}.mp3`, out: `public/${voiceFile(cue.id)}`}));
const pending = cues.filter(({cue, raw}) => (only ? cue.id === only : force || !existsSync(raw)));

const characters = pending.reduce((sum, {cue}) => sum + cue.text.length, 0);
console.log(`${pending.length} of ${ALL_CUES.length} cues to generate, ${characters} characters`);

if (dry) {
  for (const {cue, raw} of pending) console.log(`  ${raw}  "${cue.text}"`);
  process.exit(0);
}

mkdirSync(RAW_DIR, {recursive: true});
mkdirSync(dirname(cues[0].out), {recursive: true});

if (pending.length > 0) {
  const client = new ElevenLabsClient();
  for (const {cue, i, raw} of pending) {
    const audio = await client.textToSpeech.convert(VOICE_ID, {
      text: cue.text,
      modelId: MODEL_ID,
      voiceSettings: VOICE_SETTINGS,
      previousText: ALL_CUES[i - 1]?.text,
      nextText: ALL_CUES[i + 1]?.text,
      outputFormat: 'mp3_44100_128',
    });
    await pipeline(Readable.fromWeb(audio), createWriteStream(raw));
    console.log(`generated ${raw}`);
  }
}

let tightened = 0;
for (const {raw, out} of cues) {
  if (!existsSync(raw)) continue;
  const {start, end} = speechBounds(raw);
  const result = ffmpeg(['-y', '-loglevel', 'error', '-ss', String(start), '-t', String(end - start), '-i', raw, '-af', `atempo=${SPEED}`, '-c:a', 'pcm_s16le', out]);
  if (result.status !== 0) throw new Error(`trimming ${raw} failed: ${result.stderr}`);
  tightened += tightenPauses(out);
  const level = ffmpeg(['-i', out, '-af', 'loudnorm=print_format=json', '-f', 'null', '-']);
  const report = `${level.stdout}${level.stderr}`;
  const measured = JSON.parse(report.slice(report.lastIndexOf('{'), report.lastIndexOf('}') + 1));
  const db = Math.min(VOICE_LUFS - Number(measured.input_i), VOICE_PEAK - Number(measured.input_tp));
  const tmp = out.replace(/\.wav$/, '.level.wav');
  const gain = ffmpeg(['-y', '-loglevel', 'error', '-i', out, '-af', `volume=${db.toFixed(2)}dB`, '-c:a', 'pcm_s16le', tmp]);
  if (gain.status !== 0) throw new Error(`levelling ${out} failed: ${gain.stderr}`);
  renameSync(tmp, out);
}
console.log(`trimmed ${cues.length} cues into ${dirname(cues[0].out)} at ${SPEED}x, levelled to ${VOICE_LUFS} LUFS, ${tightened.toFixed(2)}s of pauses over ${PAUSE_MAX}s removed`);

if (ALIGN_WORDS && !dry) {
  const client = new ElevenLabsClient();
  const words: Record<string, {text: string; start: number; end: number}[]> = {};
  for (const {cue, out} of cues) {
    if (!existsSync(out)) continue;
    const result = await client.forcedAlignment.create({file: new Blob([readFileSync(out)], {type: 'audio/wav'}), text: cue.text});
    words[cue.id] = result.words.filter((w) => w.text.trim() !== '').map((w) => ({text: w.text.trim(), start: Number(w.start.toFixed(3)), end: Number(w.end.toFixed(3))}));
  }
  const file = WORDS_FILE ?? `${dirname(cues[0].out)}/words.json`;
  writeFileSync(file, WORDS_FILE ? `export const words: Record<string, {text: string; start: number; end: number}[]> = ${JSON.stringify(words)};\n` : `${JSON.stringify(words, null, 1)}\n`);
  console.log(`aligned ${Object.keys(words).length} cues into ${file}`);
}
