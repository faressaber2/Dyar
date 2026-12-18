import puppeteer from 'puppeteer-core';
const url = process.argv[2] || 'http://localhost:4301/index.html';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=2'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
const blocked = [];
await page.setRequestInterception(true);
page.on('request', (req) => {
  const u = req.url();
  const ok = u.startsWith('http://localhost:4301') || /fonts\.googleapis\.com|fonts\.gstatic\.com|www\.gstatic\.com/.test(u);
  if (!ok) { blocked.push(u.slice(0, 80)); return req.abort(); }
  req.continue();
});
const errs = [];
page.on('pageerror', (e) => errs.push(String(e).slice(0, 160)));
await page.evaluateOnNewDocument(() => {
  try {
    localStorage.clear();
    localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678', isAdmin: true }));
    localStorage.setItem('diar_push_ask_n', '3');
    localStorage.setItem('diar_push_ask_ts', String(Date.now()));
    localStorage.setItem('fares_db_cache', JSON.stringify({
      pending: [{ code: '105', name: 'شقة تجريبية', price: 1200000, area: 120, beds: 3, phone: '01012345678', type: 'شقة', deal: 'بيع', _ts: Date.now() }],
      approved: [{ code: '106', name: 'فيلا تجريبية', price: 4500000, area: 300, beds: 5, phone: '01012345678', type: 'فيلا', deal: 'بيع', featured: true, _ts: Date.now() }],
    }));
    localStorage.setItem('fares_users_cache', JSON.stringify([{ phone: '01012345678', name: 'فارس', isAdmin: true, verified: true }]));
    localStorage.setItem('fares_settings_cache', JSON.stringify({ adminPass: '1234', featuredPrice: 50, verifyPrice: 100 }));
  } catch (e) {}
});
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
await new Promise((r) => setTimeout(r, 4000));
const opened = await page.evaluate(() => {
  const out = { renderAdminPanel: typeof window.renderAdminPanel, adminLogin: typeof window.adminLogin, switchAdminTab: typeof window.switchAdminTab };
  try {
    document.querySelectorAll('[id^=native-splash],#otp-overlay').forEach((e) => (e.style.display = 'none'));
    const ov = document.getElementById('admin-overlay');
    if (ov) ov.classList.remove('hidden');
    const login = document.getElementById('admin-login-sec');
    if (login) login.style.display = 'none';
    const c = document.getElementById('admin-content');
    if (c) c.classList.remove('hidden');
    if (typeof window.renderAdminPanel === 'function') window.renderAdminPanel();
    else if (typeof window.switchAdminTab === 'function') window.switchAdminTab('ads', document.querySelector('.atab'));
  } catch (e) { out.err = String(e).slice(0, 120); }
  return out;
});
await new Promise((r) => setTimeout(r, 1500));
const state = await page.evaluate(() => {
  const has = (id) => !!document.getElementById(id);
  const count = (id) => { const e = document.getElementById(id); return e ? e.children.length : -1; };
  return {
    hasOverlay: has('admin-overlay'), hasGo: typeof window.go, hasOpenAdmin: typeof window.openAdmin,
    pending: count('pending-list'), approved: count('approved-section'),
    screens: document.querySelectorAll('.screen').length,
  };
});
console.log(JSON.stringify({ opened, state, blocked: blocked.filter((u) => !u.startsWith('data:')).slice(0, 6), errs: errs.slice(0, 6) }, null, 1));
await b.close();
