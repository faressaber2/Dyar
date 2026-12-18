import puppeteer from 'puppeteer-core';
const [url, nav] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=2'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise(r => setTimeout(r, 2000));
await page.evaluate((e) => { try { (0, eval)(e); } catch (err) {} }, nav);
await page.addStyleTag({ content: '#ai-fab,#ai-welcome-bubble,#ai-chat-panel,#otp-overlay,[id^="native-splash"]{display:none !important}' });
await new Promise(r => setTimeout(r, 1000));
const info = await page.evaluate(() => {
  const btns = [...document.querySelectorAll('#admin-tabs-bar button')];
  btns[2].click();
  return 'clicked';
});
await new Promise(r => setTimeout(r, 1200));
const dump = await page.evaluate(() => {
  const bar = document.getElementById('admin-tabs-bar');
  const r = bar.getBoundingClientRect();
  const mid = document.elementFromPoint(200, Math.max(0, r.y + 10));
  const ov = document.getElementById('admin-overlay');
  const stack = [];
  let e = mid;
  while (e && stack.length < 6) { const cs = getComputedStyle(e); stack.push({ tag: e.tagName, cls: (typeof e.className === 'string' ? e.className : '').slice(0, 70), bg: cs.backgroundColor, bf: cs.backdropFilter, op: cs.opacity, z: cs.zIndex, pos: cs.position }); e = e.parentElement; }
  return { barRect: r.toJSON(), at: stack, ovCls: ov.className, ovScroll: ov.scrollTop, bodyH: document.body.scrollHeight };
});
console.log(JSON.stringify(dump, null, 1));
await page.screenshot({ path: 'tests/shots/debug-tab2-full.png' });
await b.close();
