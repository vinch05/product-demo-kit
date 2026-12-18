import type {Chapter, Role} from '../../kit';
import {c} from '../../kit';
import type {SceneName} from './timeline';

export const ASSETS = 'demos/sample-reports';
export const SCREENS = `${ASSETS}/screens`;
export const LOGO = {src: `${ASSETS}/brand/logo.svg`, ratio: 553 / 148};
export const BRAND = {icon: `${ASSETS}/brand/icon.svg`, eyebrow: 'ACME BOOKS', title: 'Reports'};

export const ROLES = {
  owner: {label: 'OWNER VIEW', short: 'OWNER', color: c.blue, icon: 'layers'},
} as const satisfies Record<string, Role>;

export const CHAPTERS = [
  {scene: 'open', label: 'Open', title: 'Open Reports', role: 'owner'},
  {scene: 'review', label: 'Review', title: 'See every report', role: 'owner'},
  {scene: 'create', label: 'Create', title: 'Create a report', role: 'owner'},
  {scene: 'share', label: 'Share', title: 'Review and export', role: 'owner'},
] as const satisfies readonly Chapter<SceneName, keyof typeof ROLES>[];
