export const VOICE_ID = 'cjVigY5qzO86Huf0OWal';
export const MODEL_ID = 'eleven_multilingual_v2';
export const VOICE_SETTINGS = {stability: 0.62, similarityBoost: 0.8, style: 0.12, useSpeakerBoost: true};
export const SPEED = 1.0;
export const PAUSE_MAX = 0.45;
export const ALIGN_WORDS = true;

export const voiceFile = (cueId: string) => `demos/sample-reports/voice/${cueId}.wav`;

export const ALL_CUES = [
  {id: 'intro', text: 'Here’s a quick look at the new Reports feature in Acme Books.'},
  {id: 'why', text: 'Reports turns your transactions into a clean summary you can share in seconds.'},
  {id: 'open', text: 'From the dashboard, open Reports in the menu.'},
  {id: 'list', text: 'Every report lives here, with its status at a glance.'},
  {id: 'create', text: 'Click New report, give it a name, pick the period, and select Create.'},
  {id: 'ready', text: 'Your report is ready. Totals and monthly trends are calculated for you.'},
  {id: 'share', text: 'When you’re done, Export sends a polished PDF to your client.'},
  {id: 'close', text: 'That’s Reports in Acme Books. Find it in the menu today.'},
] as const;
