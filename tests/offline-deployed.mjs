/* شاشة «لا يوجد اتصال» على المعاينة المنشورة نفسها (مش محليًا).
   node tests/offline-deployed.mjs "<bypass url>"
   البداية domcontentloaded + استناهات ثابتة، ومؤقّت قاتل 75 ثانية عشان ميعلقش. */
import puppeteer from 'puppeteer-core';

const [url] = process.argv.slice(2);
const out = { step: 'start' };
const kill = setTimeout(() => { console.log(JSON.stringify({ ...out, killed: true }, null, 1)); process.exit(0); }, 75000);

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

out.step = 'goto';
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
await new Promise((r) => setTimeout(r, 6000));
out.online = await page.evaluate(() => ({ title: document.title, hasRoot: !!document.getElementById('root'), text: (document.body.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 70) }));

out.step = 'sw';
await page.evaluate(async () => { try { await navigator.serviceWorker.ready; } catch (e) {} });
await new Promise((r) => setTimeout(r, 4000));
out.reg = await page.evaluate(async () => {
  const r = navigator.serviceWorker ? await navigator.serviceWorker.getRegistration() : null;
  const keys = window.caches ? await caches.keys() : [];
  let cached = [];
  for (const k of keys) { const c = await caches.open(k); cached = cached.concat((await c.keys()).map((x) => x.url)); }
  return { hasSW: !!r, active: !!(r && r.active), script: r && r.active ? r.active.scriptURL : null, caches: keys, cached: cached.map((u) => u.replace(/^https?:\/\/[^/]+/, '')).slice(0, 25) };
});

out.step = 'offline';
await page.setOfflineMode(true);
try { await page.reload({ waitUntil: 'domcontentloaded', timeout: 20000 }); } catch (e) { out.reloadErr = String(e).slice(0, 100); }
await new Promise((r) => setTimeout(r, 3500));
out.after = await page.evaluate(() => {
  const t = (document.body && document.body.innerText || '').replace(/\s+/g, ' ').trim();
  return { len: t.length, head: t.slice(0, 90), offlineText: /لا يوجد اتصال/.test(t), blank: t.length === 0 };
});
await page.screenshot({ path: '/downloads/offline-deployed.png' });
clearTimeout(kill);
console.log(JSON.stringify(out, null, 1));
await b.close();
process.exit(0);
