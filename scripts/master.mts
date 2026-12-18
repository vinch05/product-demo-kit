import {spawnSync} from 'node:child_process';
import {renameSync} from 'node:fs';

const TARGET = {I: -14, TP: -1.5, LRA: 11};

const file = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!file) throw new Error('usage: npm run master -- out/<id>.mp4');

const ffmpeg = (args: string[]) => {
  const r = spawnSync('npx', ['remotion', 'ffmpeg', '-hide_banner', ...args], {encoding: 'utf8', maxBuffer: 64 * 1024 * 1024});
  if (r.status !== 0) throw new Error(`ffmpeg failed: ${r.stderr}`);
  return `${r.stdout}${r.stderr}`;
};

const measure = (path: string, filter = `loudnorm=I=${TARGET.I}:TP=${TARGET.TP}:LRA=${TARGET.LRA}:print_format=json`) => {
  const out = ffmpeg(['-i', path, '-vn', '-af', filter, '-f', 'null', '-']);
  return JSON.parse(out.slice(out.lastIndexOf('{'), out.lastIndexOf('}') + 1)) as Record<string, string>;
};

const before = measure(file);
const second = [
  `loudnorm=I=${TARGET.I}:TP=${TARGET.TP}:LRA=${TARGET.LRA}`,
  `measured_I=${before.input_i}:measured_TP=${before.input_tp}:measured_LRA=${before.input_lra}:measured_thresh=${before.input_thresh}`,
  `offset=${before.target_offset}:linear=true`,
].join(':');
const tmp = file.replace(/\.mp4$/, '.mastering.mp4');
ffmpeg(['-y', '-loglevel', 'error', '-i', file, '-c:v', 'copy', '-af', `${second},aresample=48000`, '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', tmp]);
renameSync(tmp, file);

const after = measure(file);
console.log(`${file}: ${before.input_i} → ${after.input_i} LUFS, true peak ${before.input_tp} → ${after.input_tp} dBTP`);
