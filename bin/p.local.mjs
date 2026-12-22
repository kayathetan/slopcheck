import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' });
for (const u of ['https://www.dscubed.org.au/projects','http://localhost:3000/projects']) {
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('requestfailed', r => errs.push('FAILED ' + r.url().slice(0,90)));
  try { await p.goto(u, { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(8000); } catch (e) { errs.push('nav: ' + e.message.slice(0,80)); }
  console.log(u, JSON.stringify(errs.slice(0,6)));
  await p.close();
}
await b.close();
