import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844 });
await page.setRequestInterception(true);
let held = 0;
page.on('request', (r) => {
  const u = r.url();
  if (/firestore\.googleapis\.com/.test(u) && r.method() === 'POST') { held++; return; } /* نسيبها معلقة */
  if (/onesignal\.com/.test(u)) return r.abort();
  r.continue();
});
await page.evaluateOnNewDocument(() => {
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678' }));
  localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts', String(Date.now()));
  localStorage.setItem('fares_favs', JSON.stringify(['ad_any']));
  localStorage.removeItem('fares_db_cache');
});
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
await new Promise(r => setTimeout(r, 2500));
const out = await page.evaluate(async () => {
  document.querySelectorAll('[id^=native-splash],#otp-overlay').forEach((e) => { e.style.display = 'none'; });
  if (typeof window.go === 'function') window.go('favs');
  await new Promise((r) => setTimeout(r, 800));
  const g = document.getElementById('favs-grid');
  return { text: g ? g.innerText.replace(/\n+/g, ' | ').slice(0, 70) : null };
});
console.log(JSON.stringify({ held, ...out }));
await b.close();
