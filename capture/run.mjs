// Playwright harness: npm run capture -- <session> <step-script.mjs>   (sessions in capture/sessions, shots in capture/shots)
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
import {APP_URL, CAPTURE_DIR, HIDE_SELECTORS, HIDE_TEXT, VIEWPORT} from './env.mjs';

const [role, script] = process.argv.slice(2);
if (!role || !script) throw new Error('usage: npm run capture -- <session> <step-script.mjs>');
const sessionFile = `${CAPTURE_DIR}sessions/${role}.json`;
mkdirSync(`${CAPTURE_DIR}sessions`, {recursive: true});
mkdirSync(`${CAPTURE_DIR}shots`, {recursive: true});
if (!existsSync(sessionFile)) writeFileSync(sessionFile, JSON.stringify({cookies: [], origins: []}));

const b = await chromium.launch({args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream']});
const ctx = await b.newContext({viewport: VIEWPORT, deviceScaleFactor: 2, ignoreHTTPSErrors: true, locale: 'en-US', timezoneId: 'America/Chicago', storageState: sessionFile});
await ctx.addInitScript(
  ({selectors, texts}) => {
    const css = `${selectors}{display:none!important} .cap-hide{display:none!important}`;
    const patterns = texts.split('|').filter(Boolean).map((t) => new RegExp(t, 'i'));
    const tick = () => {
      if (document.head && !document.getElementById('cap-css')) {
        const s = document.createElement('style');
        s.id = 'cap-css';
        s.textContent = css;
        document.head.appendChild(s);
      }
      if (!patterns.length) return;
      for (const el of document.querySelectorAll('body *')) {
        const h = el.getBoundingClientRect().height;
        if (el.childElementCount < 6 && h > 0 && h < 50 && patterns.some((p) => p.test(el.textContent || ''))) el.classList.add('cap-hide');
      }
    };
    document.addEventListener('DOMContentLoaded', tick);
    setInterval(tick, 300);
  },
  {selectors: HIDE_SELECTORS, texts: HIDE_TEXT},
);

const p = await ctx.newPage();
const marks = {};
const mark = async (name, loc) => {
  const box = await loc.boundingBox();
  marks[name] = box;
  console.log('mark', name, JSON.stringify(box));
  return box;
};
const shot = (name, opts = {}) => p.screenshot({path: `${CAPTURE_DIR}shots/${name}.png`, ...opts});
const go = async (path, wait = 1500) => {
  await p.goto(APP_URL + path, {waitUntil: 'domcontentloaded', timeout: 180000});
  await p.waitForTimeout(wait);
};
const top = () => p.evaluate(() => {
  for (const el of document.querySelectorAll('*')) if (el.scrollTop > 0) el.scrollTop = 0;
  window.scrollTo(0, 0);
});
const text = async () => (await p.locator('body').innerText()).slice(0, 3000);

try {
  await (await import(pathToFileURL(resolve(script)).href)).default({p, shot, go, text, ctx, mark, marks, b, top});
} catch (e) {
  console.error('ERR', e.message);
  await shot('error');
  process.exitCode = 1;
}
if (Object.keys(marks).length) {
  const f = `${CAPTURE_DIR}marks.json`;
  const all = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {};
  writeFileSync(f, JSON.stringify(Object.assign(all, marks), null, 1));
}
await ctx.storageState({path: sessionFile});
await b.close();
