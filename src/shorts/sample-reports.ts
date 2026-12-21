import type {Short} from '../kit';

export const short: Short = {
  id: 'SampleReportsShort',
  brand: {icon: 'demos/sample-reports/brand/icon.svg', name: 'Acme Books', logo: {src: 'demos/sample-reports/brand/logo.svg', ratio: 553 / 148}},
  screens: 'demos/sample-reports/screens',
  music: 'demos/sample-reports/music.wav',
  beats: [
    {kind: 'hook', seconds: 3, text: 'Client wants a report. There goes Friday.', accent: 'Friday', turn: 1.2, note: {icon: 'mail', title: 'Can I get the report?', line: 'Needed by end of day', color: '#d97706'}},
    {kind: 'show', seconds: 3, text: 'Now just name it.', accent: 'name it', looks: [{src: 'new-report-filled', focus: [530, 270, 540, 370], phoneFocus: [530, 330, 540, 300]}], click: {at: 1.6, x: 1012, y: 596}, ring: {at: 0.7, r: [548, 375, 504, 42]}},
    {kind: 'show', seconds: 3, text: 'Totals and trends, done.', accent: 'done', looks: [{src: 'report', focus: [290, 90, 1160, 560], phoneFocus: [300, 90, 560, 400]}], ring: {at: 0.8, r: [436, 118, 72, 36], color: '#16a34a'}, note: {at: 1.1, icon: 'check', title: 'Ready to share', line: 'Built from your transactions', color: '#16a34a'}},
    {kind: 'payoff', seconds: 2, value: '3 clicks', text: 'Keep your Friday.', accent: 'Friday'},
    {kind: 'cta', seconds: 2, text: 'Acme Reports', accent: 'Reports', action: 'Open Reports in the menu'},
  ],
};
