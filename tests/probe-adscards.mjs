import puppeteer from 'puppeteer-core';
const [url, nav, block] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844 });
if (block === 'block') {
  await page.setRequestInterception(true);
  page.on('request', (r) => { const u = r.url(); if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) r.abort(); else r.continue(); });
}
await page.evaluateOnNewDocument(() => {
  localStorage.clear();
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678', isAdmin: true }));
  localStorage.setItem('diar_push_ask_n', '3');
  localStorage.setItem('diar_push_ask_ts', String(Date.now()));
  localStorage.setItem('fares_db_cache', JSON.stringify({ pending: [{ id: 'p1', code: '105', propType: 'apt', dealType: 'sale', price: 1200000, size: 120, region: 'المعادي', ownerName: 'أحمد', phone: '01012345678', desc: 'شقة', submittedAt: 'اليوم', photos: [] }], approved: [{ id: 'a1', code: '106', propType: 'villa', price: 4500000, region: 'زايد', ownerName: 'محمود', phone: '01099998888', featured: true, photos: [] }] }));
  localStorage.setItem('fares_users_cache', JSON.stringify([{ phone: '01012345678', name: 'فارس', isAdmin: true, verified: true }]));
  localStorage.setItem('fares_settings_cache', JSON.stringify({ adminPass: '1234', featuredPrice: 50, verifyPrice: 100 }));
});
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
await new Promise((r) => setTimeout(r, 4000));
if (nav) await page.evaluate((e) => { try { (0, eval)(e); } catch (err) {} }, nav);
await new Promise((r) => setTimeout(r, 2500));
const out = await page.evaluate(() => {
  const box = document.querySelector('#admin-overlay .admin-box');
  const pc = document.querySelector('#pending-list .pending-card') || document.querySelector('#pending-list > div:nth-child(2)');
  const btn = document.querySelector('#pending-list button');
  const ac = document.querySelector('#approved-section button');
  const cs = (e) => e ? { bg: getComputedStyle(e).backgroundColor, bgi: getComputedStyle(e).backgroundImage.slice(0, 70), br: getComputedStyle(e).borderRadius, bd: getComputedStyle(e).borderTopWidth, pad: getComputedStyle(e).padding, h: Math.round(e.getBoundingClientRect().height), cls: (typeof e.className === 'string' ? e.className : '').slice(0, 90) } : null;
  return {
    boxH: box ? Math.round(box.getBoundingClientRect().height) : null,
    pendingCount: document.querySelectorAll('#pending-list > div').length,
    approvedCount: document.querySelectorAll('#approved-section > div').length,
    screensActive: document.querySelectorAll('.screen.active').length,
    ovScrollH: (document.getElementById('admin-overlay') || {}).scrollHeight,
    pendingCard: cs(pc), btn: cs(btn), acBtn: cs(ac),
    pendingHtml: (document.getElementById('pending-list') || {}).innerHTML ? document.getElementById('pending-list').innerHTML.slice(0, 300) : null,
  };
});
console.log(JSON.stringify(out, null, 1));
await b.close();
