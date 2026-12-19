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

/* 1) نص تأكيد خروج المكتب */
const brokerMsg = await page.evaluate(async () => {
  if (typeof window.logoutBroker !== 'function') return 'no-fn';
  window.logoutBroker();
  await new Promise((r) => setTimeout(r, 600));
  const t = document.body.innerText;
  const m = t.includes('حساب المكتب') ? 'حساب المكتب' : (t.includes('حسابك الحالي') ? 'حسابك الحالي' : 'none');
  /* اقفل التأكيد من غير خروج */
  const btns = [...document.querySelectorAll('button')];
  const cancel = btns.find((b) => (b.textContent || '').trim() === 'إلغاء');
  if (cancel) cancel.click();
  return m;
});
await new Promise(r => setTimeout(r, 500));

/* 2) رسالة النطاق السعري الفاضي */
const priceMsg = await page.evaluate(async () => {
  const s = document.getElementById('s-listings');
  if (!s) return 'no-screen';
  document.querySelectorAll('.screen').forEach((x) => x.classList.remove('active'));
  s.classList.add('active');
  const tgl = document.getElementById('price-filter-toggle'); if (tgl) tgl.click();
  await new Promise((r) => setTimeout(r, 200));
  const mn = document.getElementById('price-min');
  if (mn) {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(mn, '99999999');
    mn.dispatchEvent(new Event('input', { bubbles: true }));
  }
  const bar = document.getElementById('price-filter-bar');
  const apply = bar ? [...bar.querySelectorAll('button')].find((b) => (b.textContent || '').includes('فلتر') && !b.id.includes('toggle') && !b.id.includes('clear')) : null;
  if (apply) apply.click();
  await new Promise((r) => setTimeout(r, 700));
  const g = document.getElementById('listings-grid');
  const txt = g ? g.innerText : '';
  return { hasRangeMsg: txt.includes('لا توجد إعلانات بهذا النطاق السعري'), hasClear: txt.includes('مسح الفلتر'), sample: txt.slice(0, 80) };
});
console.log(JSON.stringify({ brokerMsg, priceMsg }));
await b.close();
