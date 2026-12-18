import {spawnSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import {demoArg, loadPlan} from './lib/plan.mts';

const demo = demoArg('usage: npm run render -- --demo=<slug> [--no-master]');
const {id} = await loadPlan(demo);
const out = `out/${demo}.mp4`;
mkdirSync('out', {recursive: true});

const run = (cmd: string, args: string[]) => {
  const r = spawnSync(cmd, args, {stdio: 'inherit'});
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')} failed`);
};

run('npx', ['remotion', 'render', id, out, '--codec=h264', '--crf=18']);
if (!process.argv.includes('--no-master')) run('node', ['scripts/master.mts', out]);
console.log(`\nfinished ${out}`);
