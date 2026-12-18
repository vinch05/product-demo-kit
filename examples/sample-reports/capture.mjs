// Captures the sample app for the example demo: npm run capture -- sample examples/sample-reports/capture.mjs
import {hideBranding} from '../../capture/hide-branding.js';

const clean = async (p) => {
  for (const frame of p.frames()) await frame.evaluate(hideBranding, ['VendorPay', 'SOC 2']).catch(() => {});
  await p.mouse.move(1590, 890);
  await p.waitForTimeout(300);
};

export default async ({p, shot, go, mark, top}) => {
  await go('/#/dashboard');
  await top();
  await clean(p);
  await shot('dashboard');
  await mark('dashboard.reports', p.locator('[data-nav=reports]'));

  await go('/#/reports');
  await clean(p);
  await shot('reports');
  await mark('reports.new', p.locator('#new'));
  await mark('reports.status', p.locator('tr[data-row=q3] .pill'));
  await mark('reports.table', p.locator('.panel'));

  await p.locator('#new').click();
  await p.waitForTimeout(400);
  await clean(p);
  await shot('new-report');
  await mark('dialog', p.locator('.dialog'));
  await mark('dialog.name', p.locator('#name'));
  await mark('dialog.period', p.locator('#period'));
  await mark('dialog.create', p.locator('#create'));

  await p.locator('#name').fill('Q4 Summary');
  await clean(p);
  await shot('new-report-filled');

  await p.locator('#create').click();
  await p.waitForTimeout(600);
  await clean(p);
  await shot('report');
  await mark('report.summary', p.locator('.summary'));
  await mark('report.chart', p.locator('.bars'));
  await mark('report.export', p.locator('#export'));
  await mark('report.status', p.locator('.panel-head .pill').first());
};
