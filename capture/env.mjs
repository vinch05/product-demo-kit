import {existsSync, readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

export const CAPTURE_DIR = fileURLToPath(new URL('.', import.meta.url));
export const REPO_DIR = fileURLToPath(new URL('..', import.meta.url));

const parse = (file) =>
  existsSync(file)
    ? Object.fromEntries(
        readFileSync(file, 'utf8')
          .split('\n')
          .filter((l) => /^[A-Z_]+=/.test(l))
          .map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).replace(/^"|"$/g, '').trim()]),
      )
    : {};

const local = parse(`${REPO_DIR}.env.local`);
export const env = (key, fallback = '') => process.env[key] || local[key] || fallback;

export const APP_URL = env('APP_URL', 'http://localhost:4173');
export const VIEWPORT = {width: 1600, height: Number(env('CAPTURE_VIEWPORT_HEIGHT', '900'))};
export const HIDE_SELECTORS = env('CAPTURE_HIDE_SELECTORS', 'nextjs-portal,.tsqd-open-btn-container');
export const HIDE_TEXT = env('CAPTURE_HIDE_TEXT', '');

export const requireOptIn = () => {
  if (env('ALLOW_TEST_ADMIN') !== 'yes') throw new Error('refusing: set ALLOW_TEST_ADMIN=yes in .env.local, and only when APP_URL points at a test environment');
};
