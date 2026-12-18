import type {FC} from 'react';
import {SampleReportsDemo} from './sample-reports/Demo';
import {COMPOSITION_ID as SampleReportsId} from './sample-reports/plan';
import {duration as sampleReportsDuration} from './sample-reports/timeline';

export const DEMOS: {id: string; component: FC; durationInFrames: number}[] = [
  {id: SampleReportsId, component: SampleReportsDemo, durationInFrames: sampleReportsDuration},
];
