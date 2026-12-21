// Example step script for run.mjs: skip a tour, capture a list, mark targets, click, capture the result.
import {hideBranding} from './hide-branding.js';

export default async ({p, shot, go, mark, top}) => {
  const clean = async () => {
    for (const frame of p.frames()) await frame.evaluate(hideBranding, ['VendorName', 'Powered by']).catch(() => {});
  };

  await go('/customers');
  const skip = p.getByText('Skip tour');
  if (await skip.count()) await skip.first().click();
  await p.mouse.move(5, 880);
  await top();
  await clean();
  await shot('list');

  const row = p.locator('tr', {hasText: 'Jane Doe'}).first();
  const send = row.getByRole('button', {name: 'Send request'});
  await mark('list.row', row);
  await mark('list.send', send);
  await send.click();
  await p.waitForTimeout(4000);
  await top();
  await clean();
  await shot('list-sent');
};
