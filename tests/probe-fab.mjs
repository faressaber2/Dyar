import puppeteer from 'puppeteer-core';
const [url, out] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=2','--font-render-hinting=none'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await page.setRequestInterception(true);
page.on('request', (r) => { const u = r.url(); if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) return r.abort(); r.continue(); });
await page.evaluateOnNewDocument(() => {
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678', isAdmin: true }));
  localStorage.setItem('diar_push_ask_n', '3');
  localStorage.setItem('diar_push_ask_ts', String(Date.now()));
});
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise(r => setTimeout(r, 3500));
const before = await page.evaluate(() => { const e = document.getElementById('admin-fab'); return e ? { disp: getComputedStyle(e).display, rect: e.getBoundingClientRect().toJSON() } : null; });
const after = await page.evaluate(async () => {
  const fab = document.getElementById('admin-fab');
  if (fab) fab.style.display = 'flex';
  if (fab) { const dot = document.getElementById('notif-dot'); if (dot) dot.textContent = '0'; }
  await new Promise(r => setTimeout(r, 400));
  const e = document.getElementById('admin-fab');
  if (!e) return null;
  const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
  return { disp: cs.display, x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1),
    bg: cs.backgroundImage.slice(0,80), br: cs.borderRadius, fs: cs.fontSize, z: cs.zIndex, shadow: cs.boxShadow.slice(0,60), txt: e.textContent.trim() };
});
if (out) await page.screenshot({ path: out });
console.log(JSON.stringify({ before: before && { disp: before.disp, w: before.rect.width }, after }));
await b.close();
