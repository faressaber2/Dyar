import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844, hasTouch: true, isMobile: true });
await page.setRequestInterception(true);
page.on('request', (r) => { const u = r.url(); if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) return r.abort(); r.continue(); });
await page.evaluateOnNewDocument(() => {
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678' }));
  localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts', String(Date.now()));
});
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise(r => setTimeout(r, 4000));
const box = await page.evaluate(() => {
  document.querySelectorAll('[id^=native-splash],#otp-overlay').forEach((e) => { e.style.display = 'none'; });
  window.scrollTo(0, 0);
  const el = document.getElementById('home-featured-scroll');
  if (!el) return null;
  el.scrollIntoView({ block: 'center' });
  const r = el.getBoundingClientRect();
  const card = el.querySelector('.hf-card');
  const cr = card ? card.getBoundingClientRect() : r;
  return { x: Math.round(cr.x + cr.width / 2), y: Math.round(cr.y + cr.height / 2), rowY: Math.round(r.y), rowH: Math.round(r.height) };
});
if (!box) { console.log(JSON.stringify({ err: 'no offers row' })); await b.close(); process.exit(0); }
const client = await page.target().createCDPSession();
async function gesture(x, y, dy) {
  const a = await page.evaluate(() => window.scrollY);
  const steps = 10;
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let i = 1; i <= steps; i++) {
    await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + (dy * i) / steps }] });
    await new Promise((r) => setTimeout(r, 16));
  }
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await new Promise(r => setTimeout(r, 600));
  const bY = await page.evaluate(() => window.scrollY);
  return bY - a;
}
const overRow = await gesture(box.x, box.y, -260);
const overPage = await gesture(195, 120, -260);
console.log(JSON.stringify({ box, overRow, overPage }));
await b.close();
