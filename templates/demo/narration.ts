export const VOICE_ID = 'cjVigY5qzO86Huf0OWal';
export const MODEL_ID = 'eleven_multilingual_v2';
export const VOICE_SETTINGS = {stability: 0.62, similarityBoost: 0.8, style: 0.12, useSpeakerBoost: true};
export const SPEED = 1.0;
export const PAUSE_MAX = 0.45;
export const ALIGN_WORDS = true;

export const voiceFile = (cueId: string) => `demos/__SLUG__/voice/${cueId}.wav`;

export const ALL_CUES = [
  {id: 'intro', text: 'Today, I’ll walk you through our new __TITLE__ feature.'},
  {id: 'promise', text: 'You’ll see how to open it, use it, and get the result you need.'},
  {id: 'what', text: 'Here’s what __TITLE__ does for you.'},
  {id: 'benefit1', text: 'First, the main outcome, and what makes it possible.'},
  {id: 'benefit2', text: 'Second, the work it takes off your plate.'},
  {id: 'benefit3', text: 'And third, the problem it helps you catch early.'},
  {id: 'steps', text: 'Getting started takes three simple steps.'},
  {id: 'step1', text: 'One, you open it from the menu.'},
  {id: 'step2', text: 'Two, you fill in the details.'},
  {id: 'step3', text: 'Three, you review the result.'},
  {id: 'open', text: 'We start on the dashboard, already signed in. From the menu, open __TITLE__.'},
  {id: 'use', text: 'Fill in the details, and select Save.'},
  {id: 'result', text: 'Your result is ready, with its status at a glance.'},
  {id: 'recap', text: 'And that’s __TITLE__. Finding it, filling it in, and reviewing the result.'},
  {id: 'close', text: 'It’s all in one place, so give it a try today.'},
] as const;
