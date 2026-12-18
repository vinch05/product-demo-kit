// Test environments on Supabase only: build an invite/signup link without sending email. node capture/adapters/supabase-invite-link.mjs <email>
import {writeFileSync} from 'node:fs';
import {createClient} from '@supabase/supabase-js';
import {CAPTURE_DIR, env, requireOptIn} from '../env.mjs';

requireOptIn();
const [email] = process.argv.slice(2);
if (!email) throw new Error('usage: node capture/adapters/supabase-invite-link.mjs <email>');
const admin = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), {auth: {persistSession: false}});
const {data, error} = await admin.auth.admin.generateLink({type: 'magiclink', email});
if (error) throw error;
const meta = data.user.user_metadata ?? {};
const template = env('INVITE_LINK_TEMPLATE', '/signup?token={token}&otp={otp}&email={email}&name={first_name}&last_name={last_name}');
const link = template
  .replace('{token}', data.properties.hashed_token)
  .replace('{otp}', data.properties.email_otp)
  .replace('{email}', encodeURIComponent(data.user.email))
  .replace('{first_name}', encodeURIComponent(meta.first_name ?? ''))
  .replace('{last_name}', encodeURIComponent(meta.last_name ?? ''));
const file = `${CAPTURE_DIR}invite-${email.replace(/[^a-z0-9]+/gi, '-')}.txt`;
writeFileSync(file, link);
console.log(`invite link written to ${file}; open it in a step script with go(readFileSync(file, 'utf8'))`);
