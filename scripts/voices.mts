import {ElevenLabsClient} from '@elevenlabs/elevenlabs-js';

const client = new ElevenLabsClient();
const result = (await client.voices.search({pageSize: 100} as never)) as {voices: {voiceId: string; name: string; category: string; labels?: Record<string, string>}[]};
for (const v of result.voices) {
  const l = v.labels ?? {};
  console.log(`${v.voiceId}  ${v.name.padEnd(42)} ${[l.gender, l.age, l.accent, l.descriptive, l.use_case].filter(Boolean).join(' · ')}`);
}
console.log('\nDemo narration picks: Eric cjVigY5qzO86Huf0OWal (smooth, trustworthy), Sarah EXAVITQu4vr4xnSDxMaL (reassuring), Matilda XrExE9yKIg1WjnnlVkGX (professional), Bill pqHfZKP75CvOlQylNhV4 (mature).');
