import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844 });
await page.setRequestInterception(true);
page.on('request', (r) => { const u = r.url(); if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) return r.abort(); r.continue(); });
await page.evaluateOnNewDocument(() => { localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678' })); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts', String(Date.now())); });
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise(r => setTimeout(r, 3500));
const out = await page.evaluate(() => {
  const el = document.getElementById('home-featured-scroll');
  if (!el) return null;
  const cs = getComputedStyle(el);
  return { touchAction: cs.touchAction, overscroll: cs.overscrollBehavior, overscrollX: cs.overscrollBehaviorX, overscrollY: cs.overscrollBehaviorY, overflowX: cs.overflowX, scrollSnap: cs.scrollSnapType, webkitOverflow: cs.webkitOverflowScrolling, scrollBehavior: cs.scrollBehavior };
});
console.log(JSON.stringify(out));
await b.close();
