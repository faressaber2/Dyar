/* فحص شاشة «لا يوجد اتصال» على المعاينة المنشورة نفسها (مش محليًا).
   node tests/offline-deployed.mjs "<bypass url>"
   - يمنع أي كتابة على Firestore أثناء التحميل (قراءة بس).
   - يستنى الـSW يتسجل ويعمل precache.
   - بعدين يقطع الشباك ويـreload ويشوف الشاشة. */
import puppeteer from 'puppeteer-core';

const [url] = process.argv.slice(2);
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844 });
await page.evaluateOnNewDocument(() => {
  try {
    localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678' }));
    localStorage.setItem('diar_push_ask_n', '3');
    localStorage.setItem('diar_push_ask_ts', String(Date.now()));
  } catch (e) {}
});
await page.setRequestInterception(true);
page.on('request', (req) => {
  const u = req.url();
  if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) return req.abort();
  req.continue();
});

await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
const online = await page.evaluate(() => ({
  title: document.title,
  hasRoot: !!document.getElementById('root'),
  html: (document.body.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80),
}));

/* SW + precache */
await page.evaluate(async () => { if (navigator.serviceWorker) await navigator.serviceWorker.ready.catch(() => {}); });
await new Promise((r) => setTimeout(r, 4000));
const reg = await page.evaluate(async () => {
  const r = navigator.serviceWorker ? await navigator.serviceWorker.getRegistration() : null;
  const keys = window.caches ? await caches.keys() : [];
  let cached = [];
  for (const k of keys) {
    const c = await caches.open(k);
    cached = cached.concat((await c.keys()).map((x) => x.url));
  }
  return { hasSW: !!r, active: !!(r && r.active), scriptURL: r && r.active ? r.active.scriptURL : null, caches: keys, cached };
});

/* افصل الشبكة وأعد التحميل */
await page.setOfflineMode(true);
let reloadErr = null;
try { await page.reload({ waitUntil: 'domcontentloaded', timeout: 25000 }); } catch (e) { reloadErr = String(e).slice(0, 120); }
await new Promise((r) => setTimeout(r, 3000));
const after = await page.evaluate(() => {
  const t = (document.body && document.body.innerText || '').replace(/\s+/g, ' ').trim();
  return {
    path: location.pathname + location.search.slice(0, 40),
    len: t.length,
    head: t.slice(0, 120),
    hasOfflineText: /لا يوجد اتصال/.test(t),
    hasTitle: /ديار|Diar/.test(t) || /ديار/.test(document.title),
    blank: t.length === 0,
  };
});
await page.screenshot({ path: '/tmp/offline-deployed.png' });
console.log(JSON.stringify({ online, reg, reloadErr, after }, null, 1));
await browser.close();
