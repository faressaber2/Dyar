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
await page.evaluate(() => (document.fonts ? document.fonts.ready : null));
await new Promise((r) => setTimeout(r, 4000));
const out = await page.evaluate(() => {
  const h = (sel) => { const e = document.querySelector(sel); return e ? Math.round(e.getBoundingClientRect().height) : null; };
  const tabs = [...document.querySelectorAll('.admin-tab-content')].map((e) => ({ id: e.id, disp: getComputedStyle(e).display, h: Math.round(e.getBoundingClientRect().height), kids: e.children.length }));
  return {
    ads: h('#atab-ads'), pending: h('#pending-list'), approved: h('#approved-section'), search: h('#admin-search-results'),
    featured: h('#featured-list'), tabs: tabs,
    total: Math.round(document.querySelector('.admin-box').getBoundingClientRect().height),
  };
});
console.log(JSON.stringify(out));
await b.close();
