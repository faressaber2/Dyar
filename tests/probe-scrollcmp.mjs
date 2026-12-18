import puppeteer from 'puppeteer-core';
const [url, nav, prefix] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=2','--font-render-hinting=none'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await page.setRequestInterception(true);
page.on('request', (r) => { const u = r.url(); if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) return r.abort(); r.continue(); });
await page.evaluateOnNewDocument(() => {
  localStorage.clear();
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678', isAdmin: true }));
  localStorage.setItem('diar_push_ask_n', '3');
  localStorage.setItem('diar_push_ask_ts', String(Date.now()));
});
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise((r) => setTimeout(r, 3000));
await page.addStyleTag({ content: '*,*::before,*::after{animation-duration:0s !important;animation-delay:0s !important;transition:none !important}' });
if (nav) await page.evaluate((e) => { try { (0, eval)(e); } catch (err) {} }, nav);
await page.addStyleTag({ content: '#ai-fab,#ai-welcome-bubble,#ai-chat-panel,#otp-overlay,[id^="native-splash"]{display:none !important}' });
await new Promise((r) => setTimeout(r, 2000));
await page.evaluate(() => (document.fonts ? document.fonts.ready : null));
await new Promise((r) => setTimeout(r, 2500));
const info = await page.evaluate(() => {
  const ov = document.getElementById('admin-overlay');
  return { scrollH: ov.scrollHeight, clientH: ov.clientHeight, boxH: Math.round(ov.querySelector('.admin-box').getBoundingClientRect().height) };
});
console.log(prefix, JSON.stringify(info));
for (const y of [0, 900, 4000, 12000, 30000]) {
  await page.evaluate((yy) => { const ov = document.getElementById('admin-overlay'); ov.scrollTop = yy; }, y);
  await new Promise((r) => setTimeout(r, 700));
  await page.screenshot({ path: `tests/shots/${prefix}-scroll${y}.png` });
}
await b.close();
