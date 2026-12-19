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
await page.evaluate(() => { let c=null; try{c=JSON.parse(localStorage.getItem('fares_db_cache')||'null');}catch(e){} const l=(c&&c.approved)||[]; const a=l.find(x=>(x.photos||[]).length>1); if(a) window.openPropModal(a.id); });
await new Promise(r => setTimeout(r, 900));
const box = await page.evaluate(() => { const w = document.getElementById('modal-imgs-wrap').getBoundingClientRect(); return { x: w.x + w.width/2, y: w.y + w.height/2 }; });
async function drag(dx, steps = 6) {
  await page.mouse.move(box.x, box.y); await page.mouse.down();
  await page.mouse.move(box.x + dx, box.y, { steps });
  const mid = await page.evaluate(() => document.getElementById('modal-slides-track').style.transform);
  await page.mouse.up(); await new Promise(r => setTimeout(r, 600));
  const after = await page.evaluate(() => ({ c: document.getElementById('modal-img-count').innerText, t: document.getElementById('modal-slides-track').style.transform }));
  return { dx, mid, after };
}
const r1 = await drag(120);      /* يمين من 0 → 2/5 */
const r2 = await drag(-120);     /* شمال من 1 → 1/5 */
const r3 = await drag(-120);     /* شمال عند 0 → مقاومة حافة، يفضل 1/5 */
const r4 = await drag(20);       /* أقل من العتبة → يفضل مكانه */
console.log(JSON.stringify([r1, r2, r3, r4]));
await b.close();
