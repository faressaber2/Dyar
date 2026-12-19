import puppeteer from 'puppeteer-core';
const [url, nav] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844 });
await page.setRequestInterception(true);
page.on('request', (r) => { const u = r.url(); if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) return r.abort(); r.continue(); });
await page.evaluateOnNewDocument(() => { localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678', isAdmin: true })); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts', String(Date.now())); });
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise(r => setTimeout(r, 3000));
await page.evaluate((e) => { try { (0, eval)(e); } catch (err) {} }, nav);
await new Promise(r => setTimeout(r, 2500));
const out = await page.evaluate(() => {
  const fnType = typeof (window).clearAllData;
  const btn = [...document.querySelectorAll('#atab-settings button')].find(b => (b.textContent||'').includes('مسح الكل'));
  return { fnType, hasButton: !!btn, onclick: btn ? btn.getAttribute('onclick') : null };
});
/* اضغط الزرار وشوف هل نافذة التأكيد الأصلية ظهرت — من غير تأكيد */
await page.evaluate(() => { const btn = [...document.querySelectorAll('#atab-settings button')].find(b => (b.textContent||'').includes('مسح الكل')); if (btn) btn.click(); });
await new Promise(r => setTimeout(r, 1200));
const dlg = await page.evaluate(() => {
  const ov = [...document.querySelectorAll('[id*=confirm], .confirm-overlay, #cm-overlay, [class*=confirm]')].filter(e => e.offsetParent !== null);
  const t = document.body.innerText;
  return { visibleConfirm: ov.length, hasTitle: t.includes('مسح كل البيانات'), hasOk: t.includes('امسح كل حاجة') };
});
console.log(JSON.stringify({ ...out, ...dlg }));
await b.close();
