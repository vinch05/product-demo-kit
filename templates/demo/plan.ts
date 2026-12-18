export const SLUG = '__SLUG__';
export const COMPOSITION_ID = '__ID__';
export const OVERLAP = 16;

export const SCENES = [
  {name: 'title', lead: 30, tail: 22, cues: [['intro', 0]]},
  {name: 'open', lead: 30, tail: 22, cues: [['open', 0]]},
  {name: 'end', lead: 24, tail: 120, cues: [['close', 0]]},
] as const;

export const SPELLED = [[/two to ten/g, '2 to 10']] as const;
