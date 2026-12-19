import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844 });
await page.setRequestInterception(true);
page.on('request', (r) => { const u = r.url(); if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) return r.abort(); r.continue(); });
await page.evaluateOnNewDocument(() => {
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01099998888', isAdmin: true, isSubAdmin: true, adminPermissions: ['all'] }));
  localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts', String(Date.now()));
});
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise(r => setTimeout(r, 3500));
const out = await page.evaluate(async () => {
  document.querySelectorAll('[id^=native-splash],#otp-overlay').forEach((e) => { e.style.display = 'none'; });
  if (typeof window._saOpenTab === 'function') window._saOpenTab('ads');
  await new Promise((r) => setTimeout(r, 600));
  const back = document.getElementById('sa-back-btn');
  if (back) back.click();           /* زر الرجوع → renderSubAdminHome */
  await new Promise((r) => setTimeout(r, 600));
  /* فرض إظهار كل الحاويات اللي فوق بطاقة المساعد */
  const card = document.querySelector('.sa-ai-card');
  if (!card) return { err: 'no card' };
  let el = card;
  while (el && el !== document.body) {
    el.style.display = 'block';
    el.classList.remove('hidden');
    el = el.parentElement;
  }
  const ov = document.getElementById('admin-overlay'); if (ov) ov.style.display = 'flex';
  await new Promise((r) => setTimeout(r, 300));
  const r = card.getBoundingClientRect();
  const sub = document.querySelector('.sa-ai-sub');
  const ico = document.querySelector('.sa-ai-ico');
  const title = document.querySelector('.sa-ai-title');
  const cs = getComputedStyle(card);
  return {
    card: { h: Math.round(r.height), w: Math.round(r.width), radius: cs.borderRadius, bg: cs.backgroundImage.slice(0, 40) },
    ico: ico ? ico.textContent : null,
    title: title ? title.textContent : null,
    sub: sub ? sub.textContent : null,
  };
});
console.log(JSON.stringify(out));
await b.close();
