import puppeteer from 'puppeteer-core';
const [url, nav] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844 });
await page.setRequestInterception(true);
page.on('request', (r) => { const u = r.url(); if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) return r.abort(); r.continue(); });
await page.evaluateOnNewDocument(() => {
  localStorage.clear();
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678', isAdmin: true }));
  localStorage.setItem('diar_push_ask_n', '3');
  localStorage.setItem('diar_push_ask_ts', String(Date.now()));
});
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise((r) => setTimeout(r, 3000));
if (nav) await page.evaluate((e) => { try { (0, eval)(e); } catch (err) {} }, nav);
await new Promise((r) => setTimeout(r, 3000));
const out = await page.evaluate(() => {
  const asec = document.getElementById('approved-section');
  const kids = [...asec.children];
  const hs = kids.map((c) => Math.round(c.getBoundingClientRect().height));
  const sum = hs.reduce((a, b) => a + b, 0);
  const cs = getComputedStyle(asec);
  return { n: kids.length, sum, container: Math.round(asec.getBoundingClientRect().height), disp: cs.display, gap: cs.rowGap,
    sample: [0, 1, 50, 100, 150, 202].filter((i) => i < hs.length).map((i) => [i, hs[i]]),
    lastTop: Math.round(kids[kids.length - 1].getBoundingClientRect().top - asec.getBoundingClientRect().top) };
});
console.log(JSON.stringify(out));
await b.close();
