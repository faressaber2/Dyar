import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.setViewport({ width: 1280, height: 900 });
await page.setRequestInterception(true);
page.on('request', (r) => { const u = r.url(); if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) return r.abort(); r.continue(); });
await page.evaluateOnNewDocument(() => { localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678' })); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts', String(Date.now())); });
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise(r => setTimeout(r, 4000));
const info = await page.evaluate(() => {
  let cache = null; try { cache = JSON.parse(localStorage.getItem('fares_db_cache') || 'null'); } catch (e) {}
  const list = (cache && cache.approved) || [];
  const ad = list.find((a) => (a.photos || []).length > 1);
  if (!ad) return { err: 'no ad' };
  window.openPropModal(ad.id);
  return { id: ad.id, photos: (ad.photos || []).length };
});
await new Promise(r => setTimeout(r, 900));
const dup = await page.evaluate(() => ({ wraps: document.querySelectorAll('#modal-imgs-wrap').length, tracks: document.querySelectorAll('#modal-slides-track').length }));
const box = await page.evaluate(() => { const ws = [...document.querySelectorAll('#modal-imgs-wrap')]; const w = ws[ws.length - 1].getBoundingClientRect(); return { x: w.x + w.width/2, y: w.y + w.height/2, w: Math.round(w.width) }; });
await page.mouse.move(box.x, box.y); await page.mouse.down();
await page.mouse.move(box.x + 120, box.y, { steps: 6 });
const mid = await page.evaluate(() => { const ts = [...document.querySelectorAll('#modal-slides-track')]; return ts.map(t => t.style.transform); });
await page.mouse.up();
await new Promise(r => setTimeout(r, 700));
const after = await page.evaluate(() => ({ counts: [...document.querySelectorAll('#modal-img-count')].map(e => e.innerText), tracks: [...document.querySelectorAll('#modal-slides-track')].map(t => t.style.transform) }));
console.log(JSON.stringify({ info, dup, box, mid, after }));
await b.close();
