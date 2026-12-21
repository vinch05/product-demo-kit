import {ElevenLabsClient} from '@elevenlabs/elevenlabs-js';
import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, writeFileSync} from 'node:fs';

const EFFECTS = [
  {name: 'click', seconds: 0.5, text: 'Single soft UI mouse click, clean, short, subtle, no reverb'},
  {name: 'soft', seconds: 0.5, text: 'Gentle soft UI pop, bubbly and light, short notification tick'},
  {name: 'whoosh', seconds: 1, text: 'Smooth subtle air whoosh transition, soft and quick, modern product video'},
  {name: 'ding', seconds: 1.2, text: 'Bright friendly success chime, single soft bell ding, clean'},
  {name: 'impact', seconds: 1.5, text: 'Deep cinematic bass impact hit, tight punch with a short clean tail, modern product trailer'},
  {name: 'riser', seconds: 2, text: 'Short smooth synth riser building tension upward, ends abruptly at the peak, modern product trailer'},
];

const force = process.argv.includes('--force');
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7);
const client = new ElevenLabsClient();
mkdirSync('assets/sfx-raw', {recursive: true});
mkdirSync('public/sfx', {recursive: true});

for (const effect of EFFECTS.filter((e) => !only || e.name === only)) {
  const raw = `assets/sfx-raw/${effect.name}.mp3`;
  if (force || !existsSync(raw)) {
    const stream = await client.textToSoundEffects.convert({text: effect.text, durationSeconds: effect.seconds, promptInfluence: 0.6});
    const chunks: Buffer[] = [];
    for await (const chunk of stream as AsyncIterable<Uint8Array>) chunks.push(Buffer.from(chunk));
    writeFileSync(raw, Buffer.concat(chunks));
  }
  const out = `public/sfx/${effect.name}.wav`;
  const r = spawnSync('npx', ['remotion', 'ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', 'loudnorm=I=-20:TP=-2,aresample=48000', '-ac', '2', out], {encoding: 'utf8'});
  if (r.status !== 0) throw new Error(r.stderr);
  console.log(`wrote ${out}`);
}
