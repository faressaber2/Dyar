import puppeteer from 'puppeteer-core';
const [url, nav, out] = process.argv.slice(2);
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-device-scale-factor=2', '--font-render-hinting=none'],
});
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await page.evaluateOnNewDocument(() => {
  localStorage.clear();
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678', isAdmin: false }));
  localStorage.setItem('diar_push_ask_n', '3');
  localStorage.setItem('diar_push_ask_ts', String(Date.now()));
  localStorage.setItem('fares_favs', JSON.stringify(['dummy_1793777101496_196']));
});
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise((r) => setTimeout(r, 2500));
if (nav) await page.evaluate((e) => { try { (0, eval)(e); } catch (err) {} }, nav);
await new Promise((r) => setTimeout(r, 1500));
await page.addStyleTag({ content: '#ai-fab,#ai-welcome-bubble,#ai-chat-panel,#otp-overlay,[id^="native-splash"]{display:none !important}' });
await page.evaluate(() => (document.fonts ? document.fonts.ready : null));
await new Promise((r) => setTimeout(r, 500));
await page.screenshot({ path: out });
await browser.close();
console.log('saved', out);
