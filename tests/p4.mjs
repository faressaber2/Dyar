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
await page.evaluate(() => { document.querySelectorAll('#admin-tabs-bar button')[3].click(); });
await new Promise(r => setTimeout(r, 1600));
const dump = await page.evaluate(() => {
  const stack = [];
  let e = document.elementFromPoint(200, 200);
  while (e && stack.length < 8) { const cs = getComputedStyle(e); stack.push({ tag: e.tagName, id: e.id, cls: (typeof e.className === 'string' ? e.className : '').slice(0, 60), bg: cs.backgroundColor, op: cs.opacity, z: cs.zIndex, pos: cs.position, bf: cs.backdropFilter }); e = e.parentElement; }
  const ov = document.getElementById('admin-overlay');
  const fixed = [...document.querySelectorAll('body *')].filter((el) => { const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); return cs.position === 'fixed' && r.width > 300 && r.height > 400 && cs.display !== 'none'; }).map((el) => ({ tag: el.tagName, id: el.id, cls: (typeof el.className === 'string' ? el.className : '').slice(0, 50), bg: getComputedStyle(el).backgroundColor, z: getComputedStyle(el).zIndex }));
  return { at200: stack, ovScroll: ov.scrollTop, fixed: fixed.slice(0, 6) };
});
console.log(JSON.stringify(dump, null, 1));
await b.close();
