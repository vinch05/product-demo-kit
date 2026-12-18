import {existsSync, readFileSync} from 'node:fs';

type Word = {text: string; start: number; end: number};
type Scene = {name: string; lead: number; tail: number; cues: readonly (readonly [string, number])[]};

export const demoArg = (usage: string) => {
  const demo = process.argv.find((a) => a.startsWith('--demo='))?.slice('--demo='.length);
  if (!demo) throw new Error(usage);
  if (!existsSync(`src/demos/${demo}/plan.ts`)) throw new Error(`no demo at src/demos/${demo}`);
  return demo;
};

// Rebuilds the cue and scene frames the same way the timeline does, from plan.ts and words.json.
export const loadPlan = async (demo: string, fps = 30) => {
  const plan = (await import(`../../src/demos/${demo}/plan.ts`)) as {SCENES: readonly Scene[]; COMPOSITION_ID: string};
  const words = JSON.parse(readFileSync(`public/demos/${demo}/voice/words.json`, 'utf8')) as Record<string, Word[]>;
  const cues: {id: string; scene: string; first: boolean; start: number; end: number}[] = [];
  const scenes: {name: string; from: number; duration: number}[] = [];
  let cursor = 0;
  for (const scene of plan.SCENES) {
    const from = cursor;
    cursor += scene.lead;
    scene.cues.forEach(([id, gap], i) => {
      if (!words[id]) throw new Error(`no voice timings for "${id}"; run npm run voiceover -- --demo=${demo}`);
      const start = cursor;
      cursor += Math.ceil(words[id].at(-1)!.end * fps);
      cues.push({id, scene: scene.name, first: i === 0, start, end: cursor});
      cursor += gap;
    });
    cursor += scene.tail;
    scenes.push({name: scene.name, from, duration: cursor - from});
  }
  return {id: plan.COMPOSITION_ID, cues, scenes, duration: cursor, fps};
};
