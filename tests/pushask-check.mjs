import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const ctx = browser.defaultBrowserContext();
await ctx.overridePermissions('http://localhost:4180', []); // إشعارات = default (لسه مش متقرر)
const page = await browser.newPage();
await page.setViewport({ width: 420, height: 900, deviceScaleFactor: 2 });
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warn') console.log('PAGE:', m.text().slice(0, 120)); });
await page.evaluateOnNewDocument(() => {
  localStorage.clear();
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678', name: 'فارس صابر' }));
});
await page.goto('http://localhost:4180/', { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 1200));
const perm = await page.evaluate(() => (window.Notification ? Notification.permission : 'none'));
await page.evaluate(() => { window._showPushAskSheet(); });
await new Promise((r) => setTimeout(r, 900));
const shown = await page.evaluate(() => {
  const ov = document.getElementById('push-ask-overlay');
  const box = document.getElementById('push-ask-box');
  return {
    overlay: !!ov,
    hasShow: ov ? ov.classList.contains('show') : false,
    cssInjected: !!document.getElementById('push-ask-css'),
    title: document.querySelector('.pa-title')?.textContent || '',
    items: Array.from(document.querySelectorAll('.pa-list li')).map((l) => l.textContent),
    buttons: Array.from(document.querySelectorAll('#push-ask-box button')).map((b) => b.textContent),
    boxTransform: box ? getComputedStyle(box).transform : 'MISSING',
  };
});
await page.screenshot({ path: '/downloads/shots/push-ask-sheet.png' });
await page.evaluate(() => { document.querySelector('.pa-no')?.click(); });
await new Promise((r) => setTimeout(r, 700));
const afterLater = await page.evaluate(() => ({
  overlayGone: !document.getElementById('push-ask-overlay'),
  n: localStorage.getItem('diar_push_ask_n'),
  ts: !!localStorage.getItem('diar_push_ask_ts'),
  canShowAgain: window._pushAskCanShow(),
}));
console.log(JSON.stringify({ perm, shown, afterLater }, null, 1));
await browser.close();
