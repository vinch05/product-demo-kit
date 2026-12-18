export const VOICE_ID = 'cjVigY5qzO86Huf0OWal';
export const MODEL_ID = 'eleven_multilingual_v2';
export const VOICE_SETTINGS = {stability: 0.62, similarityBoost: 0.8, style: 0.12, useSpeakerBoost: true};
export const SPEED = 1.0;
export const PAUSE_MAX = 0.45;
export const ALIGN_WORDS = true;

export const voiceFile = (cueId: string) => `demos/__SLUG__/voice/${cueId}.wav`;

export const ALL_CUES = [
  {id: 'intro', text: 'Today, I’ll walk you through our new __TITLE__ feature.'},
  {id: 'open', text: 'We start on the dashboard. From the menu, open __TITLE__.'},
  {id: 'close', text: 'And that’s __TITLE__, all in one place.'},
] as const;
