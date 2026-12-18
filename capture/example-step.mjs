// Example step script for run.mjs: capture a list, ring targets, click, capture the result.
import {hideBranding} from './hide-branding.js';

export default async ({p, shot, go, mark, top}) => {
  await go('/v2/portal/irs-transcripts');
  for (let i = 0; i < 3; i++) {
    const skip = p.getByText('Skip Tour');
    if (await skip.count()) {
      await skip.first().click();
      await p.waitForTimeout(800);
    }
  }
  await p.mouse.move(5, 880);
  await top();
  await p.waitForTimeout(600);
  await shot('list');

  const row = p.locator('tr', {hasText: 'Jane Doe'}).first();
  await mark('list.row', row);
  await mark('list.request', row.getByRole('button', {name: /Request Transcript/}));
  await row.getByRole('button', {name: /Request Transcript/}).click();
  await p.waitForTimeout(4000);
  await top();
  await shot('list-waiting');

  for (const frame of p.frames()) await frame.evaluate(hideBranding).catch(() => {});
};
