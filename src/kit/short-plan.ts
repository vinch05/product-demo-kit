import type {IconName} from './icons';
import type {Rect} from './screen';
import type {Word} from './timeline';

export type Look = {src: string; at?: number; focus: Rect; phoneFocus?: Rect; blurs?: readonly Rect[]; text?: string; accent?: string};

export type Note = {icon: IconName; title: string; line?: string; color?: string; at?: number};

export type Mark = {at: number; r: Rect; label?: string; side?: 'top' | 'bottom' | 'left' | 'right'; color?: string};
export type Letter = {title: string; tag: string; rows: readonly (readonly [string, string])[]};

export type Say = {id: string; text: string; at?: number};
export type Hit = {sound: 'impact' | 'riser' | 'whoosh' | 'soft' | 'ding'; at: number; volume?: number};
export type Voice = {files: string; words: Record<string, readonly Word[]>; id?: string; settings?: {stability: number; similarityBoost: number; style: number; useSpeakerBoost: boolean}; speed?: number; pauseMax?: number};

export type Beat = {seconds: number; text: string; accent?: string; say?: Say; hits?: readonly Hit[]} & (
  | {kind: 'hook'; shot?: string; blurs?: readonly Rect[]; note?: Note; letter?: Letter; turn?: number}
  | {kind: 'reveal'; shot: string; focus: Rect; phoneFocus?: Rect; blurs?: readonly Rect[]}
  | {kind: 'show'; looks: readonly Look[]; note?: Note; click?: {at: number; x: number; y: number}; ring?: Mark | readonly Mark[]}
  | {kind: 'stack'; notes: readonly Note[]}
  | {kind: 'line'}
  | {kind: 'payoff'; value: string; icon?: IconName}
  | {kind: 'cta'; action: string; actionAt?: number; points?: readonly string[]}
);

export type Short = {
  id: string;
  brand: {icon: string; name: string; logo: {src: string; ratio: number}};
  screens: string;
  music?: string;
  musicLevel?: {under: number; open: number};
  voice?: Voice;
  musicFrom?: number;
  beats: readonly Beat[];
};

export const FPS = 30;
export const beatFrames = (beat: Beat) => Math.round(beat.seconds * FPS);
export const shortFrames = (short: Short) => short.beats.reduce((sum, beat) => sum + beatFrames(beat), 0);

const SAY_AT = 0.2;
const bare = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, '');

// Finds when a word is spoken, in seconds from the start of the beat that says it.
export const spokenAt = (words: Voice['words']) => (id: string, word: string, nth = 0, at = SAY_AT) => {
  if (!words[id]) return at;
  const hit = words[id].filter((w) => bare(w.text) === bare(word))[nth];
  if (!hit) throw new Error(`"${word}" (#${nth}) is not spoken in ${id}`);
  return Number((at + hit.start).toFixed(2));
};

// Lists every narration line with its start and end in seconds from the start of the short.
export const speech = (short: Short) => {
  let start = 0;
  return short.beats.flatMap((beat, i) => {
    const from = start + (beat.say?.at ?? SAY_AT);
    start += beat.seconds;
    const words = beat.say && short.voice?.words[beat.say.id];
    return beat.say && words?.length ? [{beat: i, id: beat.say.id, words, from, to: from + words.at(-1)!.end}] : [];
  });
};
