import puppeteer from 'puppeteer-core';
const [url, mode, out] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=2','--font-render-hinting=none'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await page.setRequestInterception(true);
page.on('request', (r) => { const u = r.url(); if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) return r.abort(); r.continue(); });
await page.evaluateOnNewDocument((standalone) => {
  const orig = window.matchMedia.bind(window);
  window.matchMedia = (q) => (standalone && /standalone|fullscreen/.test(q)) ? { matches: true, media: q, addListener(){}, removeListener(){}, addEventListener(){}, removeEventListener(){} } : orig(q);
  if (standalone) window.navigator.standalone = true;
  localStorage.setItem('diar_push_ask_n', '3');
  localStorage.setItem('diar_push_ask_ts', String(Date.now()));
}, mode === 'standalone');
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
const sample = async (t) => { await new Promise(r => setTimeout(r, t)); return page.evaluate(() => { const e = document.getElementById('native-splash-2'); return e ? { disp: getComputedStyle(e).display, cls: e.className, op: getComputedStyle(e).opacity } : null; }); };
await page.evaluate(async () => {
  const img = document.querySelector('#native-splash-2 img');
  if (img && !img.complete) await new Promise((r) => { img.onload = r; img.onerror = r; });
  if (document.fonts) await document.fonts.ready;
});
const a = await sample(200);
if (out) await page.screenshot({ path: out });
const b2 = await sample(1800);
const c = await sample(1500);
console.log(JSON.stringify({ at700: a, at2500: b2, at4000: c }));
await b.close();
