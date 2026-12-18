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
await new Promise((r) => setTimeout(r, 2500));
const out = await page.evaluate(() => {
  const asec = document.getElementById('approved-section');
  const first = asec && asec.children[1];
  const cards = asec ? [...asec.children].filter((c) => c.getBoundingClientRect().height > 0) : [];
  return {
    asecKids: asec ? asec.children.length : null,
    heights: cards.slice(0, 5).map((c) => Math.round(c.getBoundingClientRect().height)),
    firstHtml: first ? first.outerHTML.slice(0, 600) : null,
    firstKids: first ? first.children.length : null,
  };
});
console.log(JSON.stringify(out, null, 1));
await b.close();
