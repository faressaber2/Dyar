import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844 });
await page.setRequestInterception(true);
page.on('request', (r) => { const u = r.url(); if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) return r.abort(); r.continue(); });
await page.evaluateOnNewDocument(() => {
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01099998888', isAdmin: true, adminPermissions: ['all'] }));
  localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts', String(Date.now()));
});
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise(r => setTimeout(r, 3500));
const out = await page.evaluate(() => {
  document.querySelectorAll('[id^=native-splash],#otp-overlay').forEach((e) => { e.style.display = 'none'; });
  const ov = document.getElementById('admin-overlay'); if (ov) ov.style.display = 'flex';
  const l = document.getElementById('admin-login-sec'); if (l) l.style.display = 'none';
  const c = document.getElementById('admin-content'); if (c) c.style.display = 'block';
  const home = document.getElementById('subadmin-home'); if (home) { home.style.display = ''; home.classList.remove('hidden'); }
  document.querySelectorAll('.admin-tab-content').forEach((x) => x.classList.remove('active'));
  const card = document.querySelector('.sa-ai-card');
  const sub = document.querySelector('.sa-ai-sub');
  const r = card ? card.getBoundingClientRect() : null;
  return { hasCard: !!card, sub: sub ? sub.textContent : null, box: r ? { h: Math.round(r.height), w: Math.round(r.width), y: Math.round(r.y) } : null, homeText: home ? home.innerText.slice(0, 60) : null };
});
console.log(JSON.stringify(out));
await b.close();
