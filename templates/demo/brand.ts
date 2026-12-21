import type {Chapter, Role} from '../../kit';
import {c} from '../../kit';
import type {SceneName} from './timeline';

export const ASSETS = 'demos/__SLUG__';
export const SCREENS = `${ASSETS}/screens`;
export const LOGO = {src: `${ASSETS}/brand/logo.png`, ratio: 553 / 148};
export const BRAND = {icon: `${ASSETS}/brand/icon.png`, eyebrow: '__BRAND__', title: '__TITLE__'};

export const ROLES = {
  admin: {label: 'ADMIN VIEW', short: 'ADMIN', color: c.blue, icon: 'layers'},
  customer: {label: 'CUSTOMER VIEW', short: 'CUSTOMER', color: c.teal, icon: 'userCheck'},
} as const satisfies Record<string, Role>;

export const CHAPTERS = [
  {scene: 'open', label: 'Open', title: 'Open __TITLE__', role: 'admin'},
  {scene: 'use', label: 'Use', title: 'Fill it in and save', role: 'admin'},
] as const satisfies readonly Chapter<SceneName, keyof typeof ROLES>[];
