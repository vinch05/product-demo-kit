export const SLUG = 'sample-reports';
export const COMPOSITION_ID = 'SampleReports';
export const OVERLAP = 16;

export const SCENES = [
  {name: 'title', lead: 30, tail: 22, cues: [['intro', 14], ['why', 0]]},
  {name: 'open', lead: 28, tail: 20, cues: [['open', 0]]},
  {name: 'review', lead: 24, tail: 20, cues: [['list', 0]]},
  {name: 'create', lead: 24, tail: 22, cues: [['create', 0]]},
  {name: 'share', lead: 20, tail: 24, cues: [['ready', 18], ['share', 0]]},
  {name: 'end', lead: 24, tail: 100, cues: [['close', 0]]},
] as const;

export const SPELLED = [] as const;
