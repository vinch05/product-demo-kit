import type {FC} from 'react';
import {SampleReportsDemo} from './sample-reports/Demo';
import {COMPOSITION_ID as SampleReportsId} from './sample-reports/plan';
import {duration as sampleReportsDuration} from './sample-reports/timeline';

export type DemoEntry = {id: string; component: FC; durationInFrames: number};

declare const require: {context: (dir: string, deep: boolean, filter: RegExp) => {(key: string): {DEMOS: DemoEntry[]}; keys: () => string[]}};

const local = require.context('./', false, /^\.\/local\.ts$/);

export const DEMOS: DemoEntry[] = [
  {id: SampleReportsId, component: SampleReportsDemo, durationInFrames: sampleReportsDuration},
  ...local.keys().flatMap((key) => local(key).DEMOS),
];
