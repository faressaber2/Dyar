import puppeteer from 'puppeteer-core';
const [url, nav, block] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844 });
if (block === 'block') {
  await page.setRequestInterception(true);
  page.on('request', (r) => { const u = r.url(); if (u.startsWith('http://localhost:4301') || /fonts\.(googleapis|gstatic)\.com|www\.gstatic\.com/.test(u)) r.continue(); else r.abort(); });
}
await page.evaluateOnNewDocument(() => {
  localStorage.clear();
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678', isAdmin: true }));
  localStorage.setItem('diar_push_ask_n', '3');
  localStorage.setItem('diar_push_ask_ts', String(Date.now()));
  localStorage.setItem('fares_users_cache', JSON.stringify([{ phone: '01012345678', name: 'فارس', isAdmin: true, verified: true }]));
  localStorage.setItem('fares_settings_cache', JSON.stringify({ adminPass: '1234', featuredPrice: 50, verifyPrice: 100 }));
});
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
await new Promise((r) => setTimeout(r, 4000));
if (nav) await page.evaluate((e) => { try { (0, eval)(e); } catch (err) {} }, nav);
await new Promise((r) => setTimeout(r, 2000));
const out = await page.evaluate(() => ({
  cache: localStorage.getItem('fares_users_cache'),
  statUsers: (document.getElementById('stat-users') || {}).textContent,
  statRevenue: (document.getElementById('stat-revenue') || {}).textContent,
}));
console.log(JSON.stringify(out));
await b.close();
