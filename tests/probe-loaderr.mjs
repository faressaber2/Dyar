import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844 });
await page.setRequestInterception(true);
page.on('request', (r) => { const u = r.url(); if (/firestore\.googleapis\.com/.test(u) || /onesignal\.com/.test(u)) return r.abort(); r.continue(); });
await page.evaluateOnNewDocument(() => {
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678' }));
  localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts', String(Date.now()));
  localStorage.removeItem('fares_db_cache');
});
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise(r => setTimeout(r, 5000));
const out = await page.evaluate(async () => {
  document.querySelectorAll('[id^=native-splash],#otp-overlay').forEach((e) => { e.style.display = 'none'; });
  if (typeof window.showListings === 'function') window.showListings('يومي', 'tourist');
  await new Promise((r) => setTimeout(r, 2500));
  const g = document.getElementById('listings-grid');
  const t = g ? g.innerText.replace(/\n+/g, ' | ') : '';
  return { hasErr: t.includes('تعذّر تحميل الإعلانات'), hasRetry: t.includes('إعادة المحاولة'), sample: t.slice(0, 100) };
});
console.log(JSON.stringify(out));
await b.close();
