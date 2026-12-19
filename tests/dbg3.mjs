import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.setViewport({ width: 1280, height: 900 });
await page.setRequestInterception(true);
page.on('request', (r) => { const u = r.url(); if (/firestore\.googleapis\.com/.test(u) || /onesignal\.com/.test(u)) return r.abort(); r.continue(); });
await page.evaluateOnNewDocument(() => {
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678' }));
  localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts', String(Date.now()));
  localStorage.setItem('fares_db_cache', JSON.stringify({ approved: [{ id: 't1', propType: 'apt', region: 'مطروح', photos: ['https://picsum.photos/800/600?1','https://picsum.photos/800/600?2'], price: '1000', phone: '01012345678', ownerName: 'تست' }], pending: [] }));
});
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise(r => setTimeout(r, 4000));
const diag = await page.evaluate(() => ({
  fn: typeof window.openPropModal,
  cache: (localStorage.getItem('fares_db_cache') || '').slice(0, 120),
  cards: document.querySelectorAll('.prop-card, .ad-card').length,
  bodyStart: document.body.innerText.slice(0, 80).replace(/\n/g, ' | '),
}));
let callResult = 'not-called';
if (diag.fn === 'function') {
  callResult = await page.evaluate(() => { try { window.openPropModal('t1'); return 'called'; } catch (e) { return 'err:' + e.message; } });
  await new Promise(r => setTimeout(r, 1200));
}
const after = await page.evaluate(() => ({ overlay: !!document.getElementById('prop-modal-overlay'), wrap: !!document.getElementById('modal-imgs-wrap'), count: (document.getElementById('modal-img-count')||{}).innerText || null }));
console.log(JSON.stringify({ diag, callResult, after }));
await b.close();
