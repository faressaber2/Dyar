import puppeteer from 'puppeteer-core';

const URL = 'http://localhost:4180/';
const user = { phone: '01012345678', name: 'فارس صابر', accountType: 'مالك' };
const profile = { name: 'فارس صابر', phone: '01012345678', linkedPhone: '01012345678', accountType: 'مالك', photo: '' };

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const page = await browser.newPage();
await page.setViewport({ width: 420, height: 900, deviceScaleFactor: 2 });
await page.evaluateOnNewDocument((u, p) => {
  localStorage.setItem('fares_current_user', JSON.stringify(u));
  localStorage.setItem('fares_broker_profile', JSON.stringify(p));
}, user, profile);
await page.goto(URL, { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 1200));

// روح لشاشة الإضافة
await page.evaluate(() => { location.hash = '#add'; });
await new Promise((r) => setTimeout(r, 900));
await page.evaluate(() => {
  const btn = document.querySelector('.bottom-nav [data-screen="add"], #nav-add, .nav-btn[onclick*="add"]');
  if (btn) btn.click();
});
await new Promise((r) => setTimeout(r, 700));

// املا الحقول المطلوبة
const filled = await page.evaluate(() => {
  const set = (id, v) => { const el = document.getElementById(id); if (el) { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); return true; } return false; };
  const out = {};
  out.owner = set('owner-name', 'فارس صابر');
  out.phone = set('phone', '01012345678');
  out.price = set('price', '2500000');
  out.size = set('size', '3');
  // المنطقة
  const region = document.getElementById('region');
  if (region) { region.value = 'مدينة مطروح'; region.dispatchEvent(new Event('change', { bubbles: true })); out.region = true; }
  return out;
});
await new Promise((r) => setTimeout(r, 500));

// اختار نوع العقار والمعاملة
await page.evaluate(() => {
  document.getElementById('btn-apt')?.click();
});
await new Promise((r) => setTimeout(r, 400));
await page.evaluate(() => {
  document.getElementById('btn-sale')?.click();
});
await new Promise((r) => setTimeout(r, 500));
await page.screenshot({ path: '/downloads/shots/preview-form.png' });

// اضغط إرسال → لازم تفتح المعاينة
const before = await page.evaluate(() => document.getElementById('preview-overlay')?.className || '');
await page.evaluate(() => { document.getElementById('submit-ad-btn')?.click(); });
await new Promise((r) => setTimeout(r, 900));
const after = await page.evaluate(() => {
  const ov = document.getElementById('preview-overlay');
  const msg = document.getElementById('preview-msg');
  return {
    overlayClass: ov ? ov.className : 'MISSING',
    overlayVisible: ov ? !ov.classList.contains('hidden') && getComputedStyle(ov).display !== 'none' : false,
    msgLen: msg ? (msg.textContent || '').length : -1,
    msgHead: msg ? (msg.textContent || '').slice(0, 120) : '',
    msgHasPrice: msg ? (msg.textContent || '').includes('2,500,000') : false,
    cancelBtnVisible: (() => { const b = document.getElementById('submit-cancel-btn'); return b ? !b.classList.contains('hidden') : false; })(),
  };
});
await page.screenshot({ path: '/downloads/shots/preview-overlay.png' });

// اقفل المعاينة وشوف هل بتختفي
await page.evaluate(() => { document.querySelector('.preview-edit')?.click(); });
await new Promise((r) => setTimeout(r, 500));
const closed = await page.evaluate(() => {
  const ov = document.getElementById('preview-overlay');
  return ov ? ov.classList.contains('hidden') : 'MISSING';
});

console.log(JSON.stringify({ filled, before, after, closedAfterEdit: closed }, null, 1));
await browser.close();
