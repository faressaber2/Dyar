import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await browser.newPage();
await page.setViewport({ width: 420, height: 900, deviceScaleFactor: 2 });
await page.evaluateOnNewDocument(() => {
  localStorage.clear();
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678', name: 'فارس صابر' }));
  /* محاكاة OneSignal: نفس العقد اللي الكود بيستخدمه */
  window.OneSignalDeferred = { push: (cb) => cb({
    Notifications: { isPushSupported: () => true, permission: false, requestPermission: async () => {} },
    User: { PushSubscription: { optedIn: false, optIn: async () => {} } },
  }) };
});
await page.goto('http://localhost:4180/', { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 1000));
await page.evaluate(() => { window.maybeAskPushPermission(); });
await new Promise((r) => setTimeout(r, 900));
const shown = await page.evaluate(() => {
  const ov = document.getElementById('push-ask-overlay');
  const box = document.getElementById('push-ask-box');
  const css = document.getElementById('push-ask-css');
  return {
    overlay: !!ov,
    hasShow: ov ? ov.classList.contains('show') : false,
    cssInjected: !!css,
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
}));
console.log(JSON.stringify({ shown, afterLater }, null, 1));
await browser.close();
