import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.setViewport({ width: 1280, height: 900 });
await page.setRequestInterception(true);
page.on('request', (r) => { const u = r.url(); if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) return r.abort(); r.continue(); });
await page.evaluateOnNewDocument(() => {
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678' }));
  localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts', String(Date.now()));
  localStorage.setItem('fares_db_cache', JSON.stringify({ approved: [{ id: 't1', propType: 'apt', region: 'مطروح', subRegion: 'العلمين', photos: ['https://picsum.photos/800/600?1','https://picsum.photos/800/600?2'], price: '1000', phone: '01012345678', ownerName: 'تست' }], pending: [] }));
});
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise(r => setTimeout(r, 4000));
/* افتح المودال */
const picked = await page.evaluate(() => {
  let cache = null;
  try { cache = JSON.parse(localStorage.getItem('fares_db_cache') || 'null'); } catch (e) {}
  const list = (cache && cache.approved) || [];
  const ad = list.find((a) => (a.photos || []).length > 1) || list[0];
  if (!ad) return null;
  window.openPropModal(ad.id);
  return { id: ad.id, photos: (ad.photos || []).length };
});
await new Promise(r => setTimeout(r, 800));
await new Promise(r => setTimeout(r, 1200));
const before = await page.evaluate(() => { const c = document.getElementById('modal-img-count'); const w = document.getElementById('modal-imgs-wrap'); return { count: c ? c.innerText : null, open: !!w }; });
if (!before.open) { console.log(JSON.stringify({ before, error: 'modal did not open' })); await b.close(); process.exit(0); }
const box = await page.evaluate(() => { const w = document.getElementById('modal-imgs-wrap').getBoundingClientRect(); return { x: w.x + w.width/2, y: w.y + w.height/2 }; });
await page.mouse.move(box.x, box.y);
await page.mouse.down();
await page.mouse.move(box.x + 40, box.y, { steps: 5 });
await page.mouse.move(box.x + 120, box.y, { steps: 8 });
const mid = await page.evaluate(() => { const t = document.getElementById('modal-slides-track'); const w = document.getElementById('modal-imgs-wrap'); return { transform: t ? t.style.transform : null, draggingClass: w ? w.classList.contains('modal-imgs-dragging') : null, wrapW: w ? Math.round(w.getBoundingClientRect().width) : null }; });
await page.mouse.up();
await new Promise(r => setTimeout(r, 600));
const after = await page.evaluate(() => { const c = document.getElementById('modal-img-count'); const t = document.getElementById('modal-slides-track'); return { count: c ? c.innerText : null, transform: t ? t.style.transform : null }; });
console.log(JSON.stringify({ before: before.count, mid, after }));
await b.close();
