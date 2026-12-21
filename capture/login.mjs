// Sign in through the app's login form and save the session: node capture/login.mjs <session>
import {mkdirSync} from 'node:fs';
import {chromium} from 'playwright';
import {APP_URL, CAPTURE_DIR, env, VIEWPORT} from './env.mjs';

const [role] = process.argv.slice(2);
if (!role) throw new Error('usage: node capture/login.mjs <session>');
const email = env('CAPTURE_EMAIL');
const password = env('CAPTURE_PASSWORD');
if (!email || !password) throw new Error('set CAPTURE_EMAIL and CAPTURE_PASSWORD (a test account) in .env.local');

const b = await chromium.launch();
const ctx = await b.newContext({viewport: VIEWPORT, deviceScaleFactor: 2, ignoreHTTPSErrors: true});
const p = await ctx.newPage();
const loginPath = env('LOGIN_PATH', '/login');
const successUrl = env('LOGIN_SUCCESS_URL');
await p.goto(APP_URL + loginPath, {waitUntil: 'domcontentloaded', timeout: 180000});
await p.locator(env('LOGIN_EMAIL_SELECTOR', 'input[type=email]')).fill(email);
await p.locator(env('LOGIN_PASSWORD_SELECTOR', 'input[type=password]')).fill(password);
await p.locator(env('LOGIN_SUBMIT_SELECTOR', 'button[type=submit]')).click();
await p.waitForURL(successUrl ? new RegExp(successUrl) : (url) => !url.pathname.startsWith(loginPath), {timeout: 180000});
await p.waitForTimeout(3000);
mkdirSync(`${CAPTURE_DIR}sessions`, {recursive: true});
await ctx.storageState({path: `${CAPTURE_DIR}sessions/${role}.json`});
console.log(`signed in, landed on ${p.url()}`);
await b.close();
