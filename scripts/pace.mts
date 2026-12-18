import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';

const file = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!file) throw new Error('usage: npm run pace -- <video.mp4> [--cut=0.03] [--still=2] [--retention=<csv>] [--json]');
const arg = (name: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const CUT = Number(arg('cut') ?? 0.03);
const STILL = Number(arg('still') ?? 2);
const retentionFile = arg('retention');
const W = 108;
const H = 192;
const SPAN = 6;

const {stdout, stderr, status} = spawnSync(
  'npx',
  ['remotion', 'ffmpeg', '-hide_banner', '-i', file, '-an', '-vf', `scale=${W}:${H}`, '-pix_fmt', 'gray', '-c:v', 'rawvideo', '-f', 'avi', '-'],
  {maxBuffer: 1 << 30},
);
if (status !== 0) throw new Error(stderr.toString());

const size = W * H;
const images: Buffer[] = [];
for (let i = stdout.indexOf('movi'); i >= 0 && i < stdout.length - 8; ) {
  const id = stdout.toString('latin1', i, i + 4);
  if (id === '00db' || id === '00dc') {
    const len = stdout.readUInt32LE(i + 4);
    if (len === size) images.push(stdout.subarray(i + 8, i + 8 + len));
    i += 8 + len + (len % 2);
  } else i = id === 'movi' ? i + 4 : i + 1;
}
const fps = Number(stderr.toString().match(/(\d+(?:\.\d+)?) fps/)?.[1] ?? 30);
const duration = images.length / fps;
if (!images.length) throw new Error('no frames decoded');

const diff = (a: Buffer, b: Buffer) => {
  let sum = 0;
  for (let k = 0; k < size; k++) sum += Math.abs(a[k] - b[k]);
  return sum / size / 255;
};
const step = images.map((img, i) => (i ? diff(img, images[i - 1]) : 0));
const span = images.map((img, i) => (i >= SPAN ? diff(img, images[i - SPAN]) : 0));

const cuts: number[] = [];
const sizes: number[] = [];
for (let i = SPAN; i < images.length; i++) {
  const isPeak = span[i] >= CUT && span[i] >= (span[i - 1] ?? 0) && span[i] > (span[i + 1] ?? 0);
  if (!isPeak) continue;
  let hit = i;
  for (let j = i - SPAN + 1; j <= i; j++) if (step[j] > step[hit]) hit = j;
  const t = hit / fps;
  if (!cuts.length || t - cuts.at(-1)! >= 0.5) {
    cuts.push(t);
    sizes.push(span[i]);
  } else if (span[i] > sizes.at(-1)!) sizes[sizes.length - 1] = span[i];
}

const bounds = [0, ...cuts, duration];
const shots = bounds.slice(1).map((end, i) => ({n: i + 1, start: bounds[i], end, len: end - bounds[i], into: i ? sizes[i - 1] : 0}));
const lens = shots.map((s) => s.len).sort((a, b) => a - b);
const median = lens[Math.floor(lens.length / 2)];

const nearCut = (t: number) => cuts.some((c) => Math.abs(c - t) < 0.3);
const seconds = Array.from({length: Math.ceil(duration)}, (_, sec) => {
  const vals = step.filter((_, i) => i / fps >= sec && i / fps < sec + 1 && !nearCut(i / fps));
  return vals.length ? vals.reduce((a, v) => a + v, 0) / vals.length : 0;
});
const sorted = [...seconds].sort((a, b) => a - b);
const typical = sorted[Math.floor(sorted.length / 2)] || 1e-6;
const stillFloor = typical * 0.5;

const stills: {from: number; to: number}[] = [];
let runStart: number | null = null;
seconds.forEach((m, sec) => {
  const quiet = m < stillFloor && !cuts.some((c) => c >= sec && c < sec + 1);
  if (quiet && runStart === null) runStart = sec;
  if (!quiet && runStart !== null) {
    if (sec - runStart >= STILL) stills.push({from: runStart, to: sec});
    runStart = null;
  }
});
if (runStart !== null && seconds.length - runStart >= STILL) stills.push({from: runStart, to: seconds.length});

const retention = retentionFile
  ? readFileSync(retentionFile, 'utf8').trim().split('\n').map((l) => l.split(/[,\t]/).map(Number)).filter(([t, p]) => Number.isFinite(t) && Number.isFinite(p))
  : null;
const at = (t: number) => {
  if (!retention) return NaN;
  const after = retention.findIndex(([x]) => x >= t);
  if (after <= 0) return after === 0 ? retention[0][1] : retention.at(-1)![1];
  const [t0, p0] = retention[after - 1];
  const [t1, p1] = retention[after];
  return p0 + ((p1 - p0) * (t - t0)) / (t1 - t0 || 1);
};

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({file, duration, fps, cuts, sizes, shots, stills, motion: seconds}, null, 1));
  process.exit(0);
}

const f2 = (n: number) => n.toFixed(2).padStart(6);
console.log(`${file}\n${duration.toFixed(1)} s · ${shots.length} shots · avg shot ${(duration / shots.length).toFixed(2)} s · median ${median.toFixed(2)} s · shortest ${lens[0].toFixed(2)} s · longest ${lens.at(-1)!.toFixed(2)} s`);
console.log(`change = picture differs ≥ ${CUT} over ${SPAN} frames (scene ≥ 0.07, beat below) · still = motion under half the typical level for ${STILL}+ s\n`);

const bar = ' ▁▂▃▄▅▆▇█';
const peak = Math.max(...seconds) || 1;
console.log('motion per second (| = change)');
console.log(seconds.map((m, sec) => (cuts.some((c) => c >= sec && c < sec + 1) ? '|' : bar[Math.min(8, Math.round((m / peak) * 8))])).join(''));
console.log(seconds.map((_, sec) => (sec % 10 === 0 ? String(sec).padEnd(10) : '')).join('').slice(0, seconds.length));
console.log();

const kind = (v: number) => (v === 0 ? 'open' : v >= 0.07 ? 'scene' : 'beat');
console.log(retention ? '   #  start    end    len  in     kept→   drop/s' : '   #  start    end    len  in');
for (const s of shots) {
  const row = `${String(s.n).padStart(4)} ${f2(s.start)} ${f2(s.end)} ${f2(s.len)}  ${kind(s.into).padEnd(5)}`;
  if (!retention) console.log(row);
  else {
    const a = at(s.start);
    const b = at(s.end);
    console.log(`${row} ${a.toFixed(0).padStart(4)}→${b.toFixed(0).padEnd(4)} ${((a - b) / s.len).toFixed(2).padStart(6)}`);
  }
}

console.log(stills.length ? `\nstill stretches: ${stills.map((x) => `${x.from}–${x.to} s`).join(', ')}` : '\nno still stretches');
const long = shots.filter((s) => s.len > 4);
if (long.length) console.log(`shots over 4 s: ${long.map((s) => `#${s.n} (${s.len.toFixed(1)} s @ ${s.start.toFixed(1)})`).join(', ')}`);

if (retention) {
  const worst = shots.map((s) => ({...s, rate: (at(s.start) - at(s.end)) / s.len})).filter((s) => s.start >= 1).sort((a, b) => b.rate - a.rate).slice(0, 5);
  console.log(`\nfastest drop (after 1 s): ${worst.map((s) => `#${s.n} @ ${s.start.toFixed(1)} s (${s.rate.toFixed(2)}%/s)`).join(', ')}`);
}
