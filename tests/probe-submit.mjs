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
const nav = await page.evaluate(() => {
  document.querySelectorAll('[id^=native-splash],#otp-overlay').forEach((e) => { e.style.display = 'none'; });
  const s = document.getElementById('s-add');
  if (s) { document.querySelectorAll('.screen').forEach((x) => x.classList.remove('active')); s.classList.add('active'); return true; }
  return false;
});
await new Promise(r => setTimeout(r, 800));
const before = await page.evaluate(() => { const o = document.getElementById('preview-overlay'); return { hidden: o ? o.classList.contains('hidden') : null, btn: !!document.getElementById('submit-ad-btn') }; });
await page.evaluate(() => { const btn = document.getElementById('submit-ad-btn'); if (btn) btn.click(); });
await new Promise(r => setTimeout(r, 1200));
const after = await page.evaluate(() => {
  const o = document.getElementById('preview-overlay');
  const t = document.querySelector('.toast, #toast, .toast-msg');
  return { hidden: o ? o.classList.contains('hidden') : null, toast: (document.body.innerText.match(/الاسم مطلوب|اختر نوع العقار|اختر المنطقة|من فضلك/) || [])[0] || null, active: document.querySelector('.screen.active')?.id };
});
console.log(JSON.stringify({ nav, before, after }));
await b.close();
