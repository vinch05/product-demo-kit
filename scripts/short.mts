import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import type {Mark, Short} from '../src/kit/short-plan.ts';
import {beatFrames, shortFrames, speech} from '../src/kit/short-plan.ts';

const USAGE = `usage:
  npm run short -- new <slug> "<Title>" [--screens=<demo slug>] [--brand="ACME"] [--private]
  npm run short -- check|stills|render <slug> [--size=phone|wide]`;
const SIZES = [['Wide', 'wide'], ['Phone', 'phone']] as const;

const [command, slug, title] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const flag = (name: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
if (!['new', 'check', 'stills', 'render'].includes(command) || !/^[a-z0-9-]+$/.test(slug ?? '') || slug === 'index' || (command === 'new' && !title)) throw new Error(USAGE);

const sizes = SIZES.filter(([, size]) => (flag('size') ?? size) === size);
if (!sizes.length) throw new Error(USAGE);

const run = (cmd: string, args: string[]) => {
  if (spawnSync(cmd, args, {stdio: 'inherit'}).status !== 0) throw new Error(`${cmd} ${args.join(' ')} failed`);
};

const create = () => {
  const hidden = process.argv.includes('--private');
  const file = `src/shorts/${hidden ? 'private/' : ''}${slug}.ts`;
  if (existsSync(`src/shorts/${slug}.ts`) || existsSync(`src/shorts/private/${slug}.ts`)) throw new Error(`a short called ${slug} already exists`);
  const plans = `plans/shorts${hidden ? '-private' : ''}/${slug}`;
  const tokens: Record<string, string> = {__SLUG__: hidden ? `private/${slug}` : slug, __TITLE__: title, __BRAND__: flag('brand') ?? 'ACME', __SCREENS__: flag('screens') ?? slug, __ID__: slug.replace(/(^|-)([a-z0-9])/g, (_, __, ch: string) => ch.toUpperCase()), __KIT__: hidden ? '../../kit' : '../kit'};
  const fill = (name: string) => Object.entries(tokens).reduce((t, [k, v]) => t.replaceAll(k, v), readFileSync(`templates/short/${name}`, 'utf8'));
  mkdirSync(`src/shorts/${hidden ? 'private' : ''}`, {recursive: true});
  mkdirSync(plans, {recursive: true});
  writeFileSync(file, fill('short.ts'));
  writeFileSync(`${plans}/score.json`, fill('score.json'));
  writeFileSync(`${plans}/post.md`, fill('post.md'));
  console.log(`Created ${file} and ${plans}/ (score.json, post.md)`);
};

const load = async () => {
  const file = [`src/shorts/${slug}.ts`, `src/shorts/private/${slug}.ts`].find((f) => existsSync(f));
  if (!file) throw new Error(`no short at src/shorts/${slug}.ts`);
  return ((await import(`../${file}`)) as {short: Short}).short;
};

const check = (short: Short) => {
  const errors: string[] = [];
  const warnings: string[] = [];
  const total = shortFrames(short) / 30;
  const reveal = short.beats.slice(0, short.beats.findIndex((b) => b.kind === 'show')).reduce((sum, b) => sum + b.seconds, 0);
  const lines = speech(short);
  const said = short.beats.flatMap((b) => (b.say ? [b.say] : []));
  const [least, most, goal] = said.length ? [25, 65, '30–60 s with a voice'] : [8, 20, '12–15 s, 20 at most'];
  if (total < least || total > most) warnings.push(`${total.toFixed(1)} s long; aim for ${goal}`);
  for (const {id, text} of said) {
    const spoken = short.voice?.words[id]?.map((w) => w.text).join(' ');
    if (!spoken) errors.push(`"${id}" has no voice yet; run npm run voiceover -- --short=${slug}`);
    else if (spoken !== text.trim().replace(/\s+/g, ' ')) errors.push(`the text of "${id}" changed after it was voiced; run npm run voiceover -- --short=${slug} --only=${id}`);
    else if (!existsSync(`public/${short.voice!.files}/${id}.wav`)) errors.push(`missing public/${short.voice!.files}/${id}.wav`);
  }
  lines.forEach((line, i) => {
    const next = lines[i + 1]?.from ?? total;
    if (line.to > next - 0.1) warnings.push(`"${line.id}" runs until ${line.to.toFixed(1)} s, into ${lines[i + 1] ? `"${lines[i + 1].id}"` : 'the end'} at ${next.toFixed(1)} s`);
  });
  if (!said.length && reveal > 3.5) warnings.push(`the product first appears at ${reveal.toFixed(1)} s; show it by 3 s`);
  if (short.beats[0]?.kind !== 'hook') warnings.push('the first beat is not a hook');
  if (short.beats.at(-1)?.kind !== 'cta') warnings.push('the last beat is not a cta');
  for (const file of [short.brand.icon, short.brand.logo.src, short.music]) if (file && !existsSync(`public/${file}`)) errors.push(`missing public/${file}`);
  short.beats.forEach((beat, i) => {
    const where = `beat ${i + 1} (${beat.kind})`;
    const words = beat.text.split(' ').length;
    const read = words / 3.5 + 0.5;
    const limit = beat.kind === 'hook' && beat.turn ? 10 : 8;
    if (words > limit) warnings.push(`${where}: ${words} words on screen; aim for 7 or fewer`);
    if (beat.seconds < read) warnings.push(`${where}: ${beat.seconds} s is too short to read; give it ${read.toFixed(1)} s`);
    if (beat.seconds > (said.length ? 6.5 : 4.5)) warnings.push(`${where}: holds ${beat.seconds} s; split it or shorten it`);
    const shots = beat.kind === 'show' ? beat.looks.map((l) => l.src) : (beat.kind === 'hook' || beat.kind === 'reveal') && beat.shot ? [beat.shot] : [];
    for (const shot of shots) {
      const file = shot.includes('/') ? shot : `${short.screens}/${shot}.jpg`;
      if (!existsSync(`public/${file}`)) errors.push(`${where}: missing public/${file}`);
    }
    if (beat.kind === 'cta' && /^(learn more|find out more|click here)\b/i.test(beat.action)) warnings.push(`${where}: "${beat.action}" is vague; name the action and where it is`);
    if ((beat.kind === 'show' || beat.kind === 'hook') && beat.note?.at !== undefined && beat.seconds - beat.note.at < 1.2) warnings.push(`${where}: the note at ${beat.note.at} s leaves under 1.2 s to read it`);
    if (beat.kind !== 'show') return;
    for (const look of beat.looks) if (look.text && look.text.split(' ').length > 8) warnings.push(`${where}: "${look.text}" is over 8 words`);
    const marks = [beat.ring ?? []].flat() as Mark[];
    for (const [what, at] of [['click', beat.click?.at], ...marks.map((mark) => ['ring', mark.at] as const)] as const) if (at !== undefined && at > beat.seconds - 0.4) warnings.push(`${where}: the ${what} at ${at} s is too close to the cut`);
  });
  if (!short.music) warnings.push('no music; compose one with npm run score, or set music to an existing track');
  console.log(`${short.id}: ${short.beats.length} beats, ${total.toFixed(1)} s`);
  for (const w of warnings) console.log(`  WARN  ${w}`);
  for (const e of errors) console.log(`  ERROR ${e}`);
  if (errors.length) process.exit(1);
};

const stills = async (short: Short) => {
  const out = `stills/shorts/${slug}`;
  rmSync(out, {recursive: true, force: true});
  mkdirSync(out, {recursive: true});
  const frames: [string, number][] = [['0-poster', 0]];
  let from = 0;
  short.beats.forEach((beat, i) => {
    frames.push([`${i + 1}-${beat.kind}`, from + Math.round(beatFrames(beat) * 0.75)]);
    from += beatFrames(beat);
  });
  const serveUrl = await bundle({entryPoint: 'src/index.ts'});
  for (const [suffix, size] of sizes) {
    const composition = await selectComposition({serveUrl, id: `${short.id}-${suffix}`});
    for (const [name, frame] of frames) {
      const output = `${out}/${size}-${name}.jpg`;
      await renderStill({serveUrl, composition, frame, output, imageFormat: 'jpeg', jpegQuality: 80, scale: 0.5});
      console.log(output);
    }
  }
};

const stamp = (s: number) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23).replace('.', ',');

// Writes the narration as an .srt file for the caption upload on LinkedIn, YouTube and others.
const writeSubtitles = (short: Short) => {
  const chunks = speech(short).flatMap(({words, from}) => {
    const groups: (typeof words)[number][][] = [[]];
    words.forEach((word, i) => {
      const group = groups.at(-1)!;
      group.push(word);
      if (i < words.length - 1 && (/[.?!,]$/.test(word.text) ? group.length >= 3 : group.length >= 9)) groups.push([]);
    });
    return groups.map((group) => ({text: group.map((w) => w.text).join(' '), from: from + group[0].start, to: from + group.at(-1)!.end + 0.2}));
  });
  writeFileSync(`out/shorts/${slug}.srt`, chunks.map((chunk, i) => `${i + 1}\n${stamp(chunk.from)} --> ${stamp(Math.min(chunk.to, chunks[i + 1]?.from ?? chunk.to))}\n${chunk.text}\n`).join('\n'));
};

const render = (short: Short) => {
  mkdirSync('out/shorts', {recursive: true});
  for (const [suffix, size] of sizes) {
    const base = `out/shorts/${slug}-${size}`;
    run('npx', ['remotion', 'render', `${short.id}-${suffix}`, `${base}.mp4`, '--codec=h264', '--crf=18', '--pixel-format=yuv420p']);
    run('node', ['scripts/master.mts', `${base}.mp4`]);
    run('npx', ['remotion', 'still', `${short.id}-${suffix}`, `${base}-cover.png`, '--frame=0', '--log=error']);
  }
  if (short.voice) writeSubtitles(short);
  console.log(`\nfinished ${sizes.map(([, size]) => `out/shorts/${slug}-${size}.mp4`).join(' and ')}`);
};

if (command === 'new') create();
else {
  const short = await load();
  check(short);
  if (command === 'stills') await stills(short);
  if (command === 'render') render(short);
}
