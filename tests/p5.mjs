import puppeteer from 'puppeteer-core';
const [url, nav] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=2'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise(r => setTimeout(r, 2000));
await page.evaluate((e) => { try { (0, eval)(e); } catch (err) {} }, nav);
await page.addStyleTag({ content: '#ai-fab,#ai-welcome-bubble,#ai-chat-panel,#otp-overlay,[id^="native-splash"]{display:none !important}' });
const probe = () => page.evaluate(() => {
  const el = document.getElementById('broker-ads-overlay');
  if (!el) return { missing: true };
  const cs = getComputedStyle(el);
  return { cls: el.className, disp: cs.display, vis: cs.visibility, op: cs.opacity, z: cs.zIndex, bg: cs.backgroundColor, at200: (document.elementFromPoint(200, 200) || {}).id || (document.elementFromPoint(200, 200) || {}).tagName };
});
const out = [];
for (const t of [1000, 3000, 5000, 8000, 12000]) { await new Promise(r => setTimeout(r, t - (out.length ? [1000,3000,5000,8000,12000][out.length-1] : 0))); out.push({ t, ...(await probe()) }); }
console.log(JSON.stringify(out, null, 1));
await b.close();
