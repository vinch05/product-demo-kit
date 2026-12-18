import WORDS from '../../../public/demos/sample-reports/voice/words.json';
import {createTimeline, type Word} from '../../kit';
import type {ALL_CUES} from './narration';
import {OVERLAP, SCENES, SPELLED} from './plan';

export type CueId = (typeof ALL_CUES)[number]['id'];
export type SceneName = (typeof SCENES)[number]['name'];

export const timeline = createTimeline<CueId, SceneName>({words: WORDS as Record<CueId, Word[]>, scenes: SCENES, overlap: OVERLAP, spelled: SPELLED});
export const {at, local, localEnd, sceneAt, cueStart, duration} = timeline;
