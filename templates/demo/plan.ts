export const SLUG = '__SLUG__';
export const COMPOSITION_ID = '__ID__';
export const OVERLAP = 16;

export const SCENES = [
  {name: 'title', lead: 30, tail: 22, cues: [['intro', 14], ['promise', 0]]},
  {name: 'benefits', lead: 18, tail: 24, cues: [['what', 14], ['benefit1', 16], ['benefit2', 16], ['benefit3', 0]]},
  {name: 'steps', lead: 16, tail: 24, cues: [['steps', 12], ['step1', 12], ['step2', 12], ['step3', 0]]},
  {name: 'open', lead: 30, tail: 20, cues: [['open', 0]]},
  {name: 'use', lead: 24, tail: 22, cues: [['use', 24], ['result', 0]]},
  {name: 'recap', lead: 24, tail: 120, cues: [['recap', 22], ['close', 0]]},
] as const;

export const SPELLED = [[/two to ten/g, '2 to 10']] as const;
