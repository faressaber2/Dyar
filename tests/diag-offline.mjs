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
await page.evaluate(async () => { if (navigator.serviceWorker) await navigator.serviceWorker.ready.catch(() => {}); });
await new Promise(r => setTimeout(r, 3000));
const pre = await page.evaluate(async () => {
  const names = await caches.keys();
  const out = {};
  for (const n of names) { const c = await caches.open(n); out[n] = (await c.keys()).map((r) => new URL(r.url).pathname).slice(0, 20); }
  return { names, keys: out, controller: !!(navigator.serviceWorker && navigator.serviceWorker.controller), regScope: (await navigator.serviceWorker.getRegistration())?.scope };
});
await page.setOfflineMode(true);
let err = null;
try { await page.reload({ waitUntil: 'domcontentloaded', timeout: 15000 }); } catch (e) { err = String(e).slice(0, 60); }
await new Promise(r => setTimeout(r, 2000));
const post = await page.evaluate(() => ({
  path: location.pathname, ready: document.readyState,
  bodyLen: (document.body?.innerText || '').trim().length,
  head: (document.body?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80),
  scripts: document.querySelectorAll('script').length,
  title: document.title,
}));
console.log(JSON.stringify({ pre, err, post }));
await b.close();
