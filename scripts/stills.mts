import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {mkdirSync} from 'node:fs';
import {demoArg, loadPlan} from './lib/plan.mts';

const demo = demoArg('usage: npm run stills -- --demo=<slug> [--frames=120,480] [--scale=0.5]');
const arg = (name: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const {id, cues} = await loadPlan(demo);
const frames = arg('frames')?.split(',').map(Number) ?? cues.map((cue) => Math.round((cue.start + cue.end) / 2));
const scale = Number(arg('scale') ?? 0.5);
const out = `stills/${demo}`;
mkdirSync(out, {recursive: true});

const serveUrl = await bundle({entryPoint: 'src/index.ts'});
const composition = await selectComposition({serveUrl, id});
for (const frame of frames) {
  const cue = cues.find((c) => frame >= c.start && frame < c.end)?.id ?? 'gap';
  const file = `${out}/f${String(frame).padStart(5, '0')}-${cue}.jpg`;
  await renderStill({serveUrl, composition, frame, output: file, imageFormat: 'jpeg', jpegQuality: 80, scale});
  console.log(file);
}
