import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844 });
await page.evaluateOnNewDocument(() => {
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678' }));
  localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts', String(Date.now()));
});
await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
/* استنى الـSW يتسجل ويكنترول */
await page.evaluate(async () => { if (navigator.serviceWorker) { await navigator.serviceWorker.ready.catch(() => {}); } });
await new Promise(r => setTimeout(r, 3000));
const reg = await page.evaluate(async () => {
  const r = navigator.serviceWorker ? await navigator.serviceWorker.getRegistration() : null;
  const keys = (window.caches ? await caches.keys() : []);
  return { hasSW: !!r, active: !!(r && r.active), caches: keys };
});
/* اقطع الشبكة فعليًا وأعد التحميل */
await page.setOfflineMode(true);
let reloadErr = null;
try { await page.reload({ waitUntil: 'domcontentloaded', timeout: 20000 }); } catch (e) { reloadErr = String(e).slice(0, 80); }
await new Promise(r => setTimeout(r, 2500));
const after = await page.evaluate(() => {
  const t = (document.body && document.body.innerText || '').replace(/\s+/g, ' ').trim();
  return { url: location.pathname, len: t.length, head: t.slice(0, 100), hasApp: !!document.getElementById('s-home'), hasOffline: /offline|لا يوجد اتصال|غير متصل/i.test(t) };
});
console.log(JSON.stringify({ reg, reloadErr, after }));
await b.close();
