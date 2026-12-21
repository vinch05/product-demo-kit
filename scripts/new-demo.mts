import {copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync} from 'node:fs';

const [slug, title] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const flag = (name: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
if (!slug || !title || !/^[a-z0-9-]+$/.test(slug)) throw new Error('usage: npm run new-demo -- <slug> "<Feature title>" [--brand="ACME"] [--logo=path.png] [--icon=path.png]');
if (existsSync(`src/demos/${slug}`)) throw new Error(`src/demos/${slug} already exists`);

const pascal = slug.replace(/(^|-)([a-z0-9])/g, (_, __, ch: string) => ch.toUpperCase());
const tokens: Record<string, string> = {__SLUG__: slug, __TITLE__: title, __ID__: pascal, __COMPONENT__: `${pascal}Demo`, __BRAND__: flag('brand') ?? 'ACME'};
const fill = (text: string) => Object.entries(tokens).reduce((t, [k, v]) => t.replaceAll(k, v), text);

mkdirSync(`src/demos/${slug}`, {recursive: true});
for (const file of readdirSync('templates/demo')) writeFileSync(`src/demos/${slug}/${file}`, fill(readFileSync(`templates/demo/${file}`, 'utf8')));

for (const dir of ['screens', 'voice', 'brand']) mkdirSync(`public/demos/${slug}/${dir}`, {recursive: true});
writeFileSync(`public/demos/${slug}/voice/words.json`, '{}\n');
if (flag('logo')) copyFileSync(flag('logo')!, `public/demos/${slug}/brand/logo.png`);
if (flag('icon')) copyFileSync(flag('icon')!, `public/demos/${slug}/brand/icon.png`);

mkdirSync(`plans/${slug}`, {recursive: true});
writeFileSync(`plans/${slug}/storyboard.md`, fill(readFileSync('templates/storyboard.md', 'utf8')));
writeFileSync(`plans/${slug}/score.json`, fill(readFileSync('templates/score.json', 'utf8')));

console.log(`Created src/demos/${slug}, public/demos/${slug} and plans/${slug}.

Next:
  1. Read docs/pattern.md, fill plans/${slug}/storyboard.md and show it to the user.
  2. Write src/demos/${slug}/narration.ts and plan.ts from the storyboard.
  3. Capture screens into public/demos/${slug}/screens (see docs/05-capture.md).
  4. npm run voiceover -- --demo=${slug}   then   npm run stt-check -- --demo=${slug}
  5. npm run score -- plans/${slug}/score.json
  6. Register it in src/demos/index.ts (only after step 4, so its timings exist):
       import {${pascal}Demo} from './${slug}/Demo';
       import {COMPOSITION_ID as ${pascal}Id} from './${slug}/plan';
       import {duration as ${pascal}Duration} from './${slug}/timeline';
       {id: ${pascal}Id, component: ${pascal}Demo, durationInFrames: ${pascal}Duration},
  7. Build scenes, then npm run stills -- --demo=${slug}, npm run gaps -- --demo=${slug}, npm run render -- --demo=${slug}`);
