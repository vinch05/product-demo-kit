import {ElevenLabsClient} from '@elevenlabs/elevenlabs-js';
import {spawnSync} from 'node:child_process';
import {createWriteStream, existsSync, mkdirSync, readFileSync} from 'node:fs';
import {dirname, relative} from 'node:path';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';

type Section = {name: string; ms: number; styles: string[]; avoid?: string[]};
type Plan = {out: string; seed?: number; styles: string[]; avoid: string[]; sections: Section[]};

const planPath = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!planPath) throw new Error('usage: npm run score -- plans/<slug>/score.json [--dry] [--force]');
const dry = process.argv.includes('--dry');
const force = process.argv.includes('--force');

const plan: Plan = JSON.parse(readFileSync(planPath, 'utf8'));
const short = plan.sections.filter((s) => s.ms < 3000 || s.ms > 120000);
if (short.length) throw new Error(`sections must be 3000–120000 ms: ${short.map((s) => s.name).join(', ')}`);

let at = 0;
for (const s of plan.sections) {
  console.log(`${(at / 1000).toFixed(1).padStart(5)}–${((at + s.ms) / 1000).toFixed(1).padEnd(5)} ${s.name}: ${s.styles.join(', ')}`);
  at += s.ms;
}
console.log(`total ${(at / 1000).toFixed(1)} s → ${plan.out}`);
if (dry) process.exit(0);

const raw = `assets/music-raw/${relative('plans', dirname(planPath)).replaceAll('/', '-')}.mp3`;
mkdirSync(dirname(raw), {recursive: true});
mkdirSync(dirname(plan.out), {recursive: true});

if (force || !existsSync(raw)) {
  const client = new ElevenLabsClient();
  const audio = await client.music.compose({
    modelId: 'music_v1',
    outputFormat: 'mp3_44100_128',
    respectSectionsDurations: true,
    seed: plan.seed,
    compositionPlan: {
      positiveGlobalStyles: [...plan.styles, 'instrumental'],
      negativeGlobalStyles: [...plan.avoid, 'vocals', 'singing', 'lyrics'],
      sections: plan.sections.map((s) => ({
        sectionName: s.name,
        positiveLocalStyles: s.styles,
        negativeLocalStyles: s.avoid ?? [],
        durationMs: s.ms,
        lines: [],
      })),
    },
  });
  await pipeline(Readable.fromWeb(audio as never), createWriteStream(raw));
  console.log(`generated ${raw}`);
}

const result = spawnSync('npx', ['remotion', 'ffmpeg', '-hide_banner', '-y', '-loglevel', 'error', '-i', raw, '-af', 'loudnorm=I=-20:TP=-3:LRA=9,aresample=48000', '-ac', '2', '-c:a', 'pcm_s16le', plan.out], {encoding: 'utf8'});
if (result.status !== 0) throw new Error(`processing ${raw} failed: ${result.stderr}`);
console.log(`wrote ${plan.out}`);
