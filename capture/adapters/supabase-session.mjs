// Test environments on Supabase only: mint a signed-in session for a user. node capture/adapters/supabase-session.mjs <email> <session> [cookieDomain]
import {mkdirSync, writeFileSync} from 'node:fs';
import {createClient} from '@supabase/supabase-js';
import {CAPTURE_DIR, env, requireOptIn} from '../env.mjs';

requireOptIn();
const [email, role, domain] = process.argv.slice(2);
if (!email || !role) throw new Error('usage: node capture/adapters/supabase-session.mjs <email> <session> [cookieDomain]');
const url = env('SUPABASE_URL');
const admin = createClient(url, env('SUPABASE_SERVICE_ROLE_KEY'), {auth: {persistSession: false}});
const {data, error} = await admin.auth.admin.generateLink({type: 'magiclink', email});
if (error) throw error;
const anon = createClient(url, env('SUPABASE_ANON_KEY'), {auth: {persistSession: false}});
const verified = await anon.auth.verifyOtp({token_hash: data.properties.hashed_token, type: 'magiclink'});
if (verified.error) throw verified.error;
const value = 'base64-' + Buffer.from(JSON.stringify(verified.data.session)).toString('base64url');
const name = 'sb-' + new URL(url).host.split('.')[0] + '-auth-token';
const chunks = [];
for (let i = 0; i < value.length; i += 3180) chunks.push(value.slice(i, i + 3180));
const cookies = chunks.map((chunk, i) => ({name: `${name}.${i}`, value: chunk, domain: domain || 'localhost', path: '/', expires: Math.floor(Date.now() / 1000) + 86400 * 30, httpOnly: false, secure: Boolean(domain), sameSite: 'Lax'}));
mkdirSync(`${CAPTURE_DIR}sessions`, {recursive: true});
writeFileSync(`${CAPTURE_DIR}sessions/${role}.json`, JSON.stringify({cookies, origins: []}));
console.log(`session "${role}" ready for ${verified.data.user.email}`);
