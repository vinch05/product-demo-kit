import {ElevenLabsClient} from '@elevenlabs/elevenlabs-js';
import {readFileSync} from 'node:fs';
import {demoArg} from './lib/plan.mts';

const demo = demoArg('usage: npm run stt-check -- --demo=<slug>');
const {ALL_CUES, voiceFile} = await import(`../src/demos/${demo}/narration.ts`);
const client = new ElevenLabsClient();
const norm = (s: string) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

let differences = 0;
await Promise.all(
  (ALL_CUES as {id: string; text: string}[]).map(async (cue) => {
    const audio = new Blob([readFileSync(`public/${voiceFile(cue.id)}`)], {type: 'audio/wav'});
    const heard = (await client.speechToText.convert({file: audio, modelId: 'scribe_v1'} as never)) as {text: string};
    if (norm(cue.text) !== norm(heard.text)) {
      differences++;
      console.log(`${cue.id}\n  script: ${norm(cue.text)}\n  heard:  ${norm(heard.text)}`);
    }
  }),
);
console.log(`\n${ALL_CUES.length} cues checked, ${differences} differ. Digits vs spelled numbers are expected; re-generate any cue whose words differ.`);
