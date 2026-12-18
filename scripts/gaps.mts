import {demoArg, loadPlan} from './lib/plan.mts';

const demo = demoArg('usage: npm run gaps -- --demo=<slug>');
const {cues, duration, fps} = await loadPlan(demo);

const CHAPTER = [1.3, 1.8];
const INSIDE = [0.3, 1.0];

for (let i = 1; i < cues.length; i++) {
  const gap = (cues[i].start - cues[i - 1].end) / fps;
  const chapter = cues[i].first;
  const [lo, hi] = chapter ? CHAPTER : INSIDE;
  const flag = gap < lo ? '  ← tight' : gap > hi ? '  ← long' : '';
  console.log(`${chapter ? 'SCENE' : '     '} ${cues[i - 1].id.padStart(10)} → ${cues[i].id.padEnd(10)} ${gap.toFixed(2)} s${flag}`);
}
console.log(`\ntotal ${(duration / fps).toFixed(1)} s · targets: between scenes ${CHAPTER.join('–')} s, inside a scene ${INSIDE.join('–')} s`);
