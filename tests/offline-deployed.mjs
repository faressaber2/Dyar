/* شاشة «لا يوجد اتصال» على المعاينة المنشورة نفسها.
   node tests/offline-deployed.mjs "<base url>" "<token>"
   الخطوة ١: نزور رابط set-bypass-cookie (بيحط _vercel_jwt) وبعدها / — زي متصفح عادي.
   الخطوة ٢: نستنى الـSW يتسجل ويعمل precache. الخطوة ٣: نقفل الشبكة ونـreload. */
import puppeteer from 'puppeteer-core';

const [base, token] = process.argv.slice(2);
const out = {};
const kill = setTimeout(() => { console.log(JSON.stringify({ ...out, killed: true }, null, 1)); process.exit(0); }, 95000);

const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844 });
await page.evaluateOnNewDocument(() => {
  try {
    localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678' }));
    localStorage.setItem('diar_push_ask_n', '3');
    localStorage.setItem('diar_push_ask_ts', String(Date.now()));
  } catch (e) {}
});
await page.setRequestInterception(true);
page.on('request', (r) => {
  const u = r.url();
  if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) return r.abort();
  r.continue();
});

/* ١) كوكي البايباس */
out.step = 'cookie';
await page.goto(`${base}/?x-vercel-protection-bypass=${token}&x-vercel-set-bypass-cookie=true`, { waitUntil: 'domcontentloaded', timeout: 40000 });
await new Promise((r) => setTimeout(r, 1500));
out.afterCookieUrl = page.url();
const cookies = await page.cookies();
out.cookies = cookies.map((c) => c.name);

/* ٢) الصفحة نفسها بالكوكي */
out.step = 'app';
await page.goto(`${base}/`, { waitUntil: 'domcontentloaded', timeout: 40000 });
await new Promise((r) => setTimeout(r, 7000));
out.online = await page.evaluate(() => ({
  title: document.title,
  textLen: (document.body.innerText || '').trim().length,
  head: (document.body.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 60),
  hasNav: !!document.querySelector('.bottom-nav'),
}));

/* ٣) الـSW */
out.step = 'sw';
await new Promise((r) => setTimeout(r, 4000));
out.reg = await page.evaluate(async () => {
  const regs = navigator.serviceWorker ? await navigator.serviceWorker.getRegistrations() : [];
  const keys = window.caches ? await caches.keys() : [];
  let cached = [];
  for (const k of keys) { const c = await caches.open(k); cached = cached.concat((await c.keys()).map((x) => x.url.replace(location.origin, ''))); }
  return { count: regs.length, active: regs.map((r) => r.active && r.active.state), script: regs.map((r) => r.active && r.active.scriptURL), caches: keys, cached: cached.slice(0, 30) };
});

/* ٤) أوفلاين */
out.step = 'offline';
await page.setOfflineMode(true);
try { await page.reload({ waitUntil: 'domcontentloaded', timeout: 20000 }); } catch (e) { out.reloadErr = String(e).slice(0, 90); }
await new Promise((r) => setTimeout(r, 3000));
out.after = await page.evaluate(() => {
  const t = (document.body && document.body.innerText || '').replace(/\s+/g, ' ').trim();
  return { len: t.length, head: t.slice(0, 80), offlineText: /لا يوجد اتصال/.test(t), blank: t.length === 0, title: document.title };
});
await page.screenshot({ path: '/downloads/offline-deployed.png' });
clearTimeout(kill);
console.log(JSON.stringify(out, null, 1));
await b.close(); process.exit(0);
