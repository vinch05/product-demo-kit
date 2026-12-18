// Read-only lookup in a test database (find a record that already has the state you need): node capture/query.mjs "select ..."
import pg from 'pg';
import {env} from './env.mjs';

const sql = process.argv[2];
if (!sql || !/^\s*(select|with)\b/i.test(sql) || /;\s*\S/.test(sql)) throw new Error('usage: node capture/query.mjs "select …"  (a single SELECT only)');
const url = env('DATABASE_URL');
if (!url) throw new Error('set DATABASE_URL (a test database) in .env.local');
const client = new pg.Client({connectionString: url, ssl: /localhost|127\.0\.0\.1/.test(url) ? false : {rejectUnauthorized: false}});
await client.connect();
try {
  await client.query('begin read only');
  console.table((await client.query(sql)).rows);
} finally {
  await client.query('rollback').catch(() => {});
  await client.end();
}
