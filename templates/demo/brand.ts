import type {Chapter, Role} from '../../kit';
import {c} from '../../kit';
import type {SceneName} from './timeline';

export const ASSETS = 'demos/__SLUG__';
export const SCREENS = `${ASSETS}/screens`;
export const LOGO = {src: `${ASSETS}/brand/logo.png`, ratio: 553 / 148};
export const BRAND = {icon: `${ASSETS}/brand/icon.png`, eyebrow: '__BRAND__', title: '__TITLE__'};

export const ROLES = {
  advisor: {label: 'ADVISOR VIEW', short: 'ADVISOR', color: c.blue, icon: 'layers'},
  client: {label: 'CLIENT VIEW', short: 'CLIENT', color: c.teal, icon: 'userCheck'},
} as const satisfies Record<string, Role>;

export const CHAPTERS = [{scene: 'open', label: 'Open', title: 'Open __TITLE__', role: 'advisor'}] as const satisfies readonly Chapter<SceneName, keyof typeof ROLES>[];
