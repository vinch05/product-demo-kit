import {spawnSync} from 'node:child_process';

const file = process.argv[2];
if (!file) throw new Error('usage: npm run loudness -- public/shorts/<slug>.wav');

const RATE = 8000;
const STEP = RATE / 2;
const {stdout, stderr, status} = spawnSync('npx', ['--silent', 'remotion', 'ffmpeg', '-loglevel', 'error', '-i', file, '-ac', '1', '-ar', String(RATE), '-f', 'wav', '-'], {maxBuffer: 1 << 28});
if (status !== 0) throw new Error(stderr.toString());

const pcm = new Uint8Array(stdout.subarray(stdout.indexOf('data') + 8));
const samples = new Int16Array(pcm.buffer, 0, Math.floor(pcm.byteLength / 2));
const db = (sum: number) => 10 * Math.log10(sum / STEP / 32768 ** 2 + 1e-9);
const smooth = 1 - Math.exp((-2 * Math.PI * 120) / RATE);
const rows: {at: number; all: number; bass: number}[] = [];
let low = 0;
for (let i = 0; i + STEP <= samples.length; i += STEP) {
  let all = 0;
  let bass = 0;
  for (const x of samples.subarray(i, i + STEP)) {
    low += (x - low) * smooth;
    all += x * x;
    bass += low * low;
  }
  rows.push({at: i / RATE, all: db(all), bass: db(bass)});
}

const mean = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length;
const jump = (i: number) => (i < 4 || i > rows.length - 4 ? 0 : mean(rows.slice(i, i + 4).map((r) => r.bass)) - mean(rows.slice(i - 4, i).map((r) => r.bass)));
const jumps = rows.map((_, i) => jump(i));

console.log('   sec  level   bass');
rows.forEach(({at, all, bass}, i) => {
  const drop = jumps[i] > 4 && jumps[i] === Math.max(...jumps.slice(Math.max(0, i - 4), i + 5));
  console.log(`${at.toFixed(1).padStart(6)} ${all.toFixed(1).padStart(6)} ${bass.toFixed(1).padStart(6)}  ${'#'.repeat(Math.max(0, Math.round((bass + 50) / 2)))}${drop ? `  <- drop, +${jumps[i].toFixed(0)} dB of bass` : ''}`);
});
