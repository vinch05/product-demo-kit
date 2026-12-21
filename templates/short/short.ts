import type {Short} from '__KIT__';

export const short: Short = {
  id: '__ID__Short',
  brand: {icon: 'demos/__SCREENS__/brand/icon.png', name: '__BRAND__', logo: {src: 'demos/__SCREENS__/brand/logo.png', ratio: 553 / 148}},
  screens: 'demos/__SCREENS__/screens',
  beats: [
    {kind: 'hook', seconds: 3, text: 'The bad moment happened. You heard last.', accent: 'last', turn: 1.2, note: {icon: 'mail', title: 'What went wrong', line: 'Who it happened to'}},
    {kind: 'show', seconds: 2.5, text: 'Now you see it first.', accent: 'first', looks: [{src: 'result', focus: [300, 90, 1200, 600], phoneFocus: [300, 90, 480, 300]}], ring: {at: 0.8, r: [436, 118, 72, 36]}, note: {at: 1, icon: 'bell', title: 'The one fact', line: 'That matters most'}},
    {kind: 'show', seconds: 3, text: 'Set it up in one click.', accent: 'one click', looks: [{src: 'dashboard', focus: [0, 60, 700, 400], phoneFocus: [0, 60, 460, 300]}], click: {at: 1.2, x: 120, y: 183}},
    {kind: 'payoff', seconds: 2, value: 'You know first.', text: 'What that lets you do.', accent: 'you'},
    {kind: 'cta', seconds: 2, text: '__TITLE__', action: 'Turn it on in the menu'},
  ],
};
