import {ElevenLabsClient} from '@elevenlabs/elevenlabs-js';
import {spawnSync} from 'node:child_process';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {basename} from 'node:path';

const video = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!video) throw new Error('usage: npm run transcribe -- <old-video.mp4> [--every=5]');
const every = Number(process.argv.find((a) => a.startsWith('--every='))?.slice(8) ?? 5);
const out = `plans/_reference/${basename(video).replace(/\.[^.]+$/, '').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`;
mkdirSync(`${out}/frames`, {recursive: true});

const ffmpeg = (args: string[]) => {
  const r = spawnSync('npx', ['remotion', 'ffmpeg', '-hide_banner', '-y', '-loglevel', 'error', ...args], {encoding: 'utf8'});
  if (r.status !== 0) throw new Error(r.stderr);
};
ffmpeg(['-i', video, '-vn', '-ac', '1', '-ar', '16000', `${out}/audio.mp3`]);
ffmpeg(['-i', video, '-r', String(1 / every), '-s', '960x540', `${out}/frames/f%03d.jpg`]);

const client = new ElevenLabsClient();
const result = (await client.speechToText.convert({file: new Blob([readFileSync(`${out}/audio.mp3`)], {type: 'audio/mpeg'}), modelId: 'scribe_v1', timestampsGranularity: 'word'} as never)) as {text: string; words: {text: string; start: number; end: number; type: string}[]};
writeFileSync(`${out}/transcript.json`, JSON.stringify(result, null, 1));

const lines: string[] = [];
let sentence: string[] = [];
let start: number | null = null;
for (const w of result.words.filter((x) => x.type === 'word')) {
  start ??= w.start;
  sentence.push(w.text);
  if (/[.?!]$/.test(w.text)) {
    lines.push(`${start.toFixed(1).padStart(6)}–${w.end.toFixed(1).padEnd(6)} ${sentence.join(' ')}`);
    sentence = [];
    start = null;
  }
}
if (sentence.length) lines.push(`${(start ?? 0).toFixed(1).padStart(6)}–end    ${sentence.join(' ')}`);
writeFileSync(`${out}/transcript.txt`, `${lines.join('\n')}\n`);
console.log(lines.join('\n'));
console.log(`\nsaved ${out}/transcript.txt and one frame every ${every} s in ${out}/frames`);
