import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await browser.newPage();
await page.setViewport({ width: 420, height: 900 });
await page.evaluateOnNewDocument(() => {
  localStorage.clear();
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678', isAdmin: false }));
  localStorage.setItem('fares_broker_profile', JSON.stringify({ name: 'فارس', phone: '01012345678', linkedPhone: '01012345678', accountType: 'مالك', photo: '' }));
});
await page.goto('http://localhost:4185/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 2500));

const state = () => page.evaluate(() => ({
  screen: (document.querySelector('.screen.active') || {}).id || 'none',
  modalOpen: (() => { const m = document.getElementById('prop-modal-overlay'); return m ? getComputedStyle(m).display !== 'none' : false; })(),
}));

/* روح لشاشة الإعلانات */
await page.evaluate(() => { try { window.go('listings'); } catch (e) { const b = document.querySelector('.bottom-nav [data-screen="resident"]'); if (b) b.click(); } });
await new Promise((r) => setTimeout(r, 1500));
const onListings = await state();

/* افتح أول إعلان */
await page.evaluate(() => { const ids = Array.from(document.querySelectorAll('.nc-card')).map((c) => c.id); const id = (ids[0] || '').replace('card-', ''); if (id) { try { window.openPropModal(id); } catch (e) {} } });
await new Promise((r) => setTimeout(r, 1200));
const opened = await state();
await page.screenshot({ path: '/downloads/shots/back-1-open.png' });

/* رجوع 1: يقفل التفاصيل ويفضل في نفس الشاشة */
await page.goBack();
await new Promise((r) => setTimeout(r, 1200));
const afterBack1 = await state();
await page.screenshot({ path: '/downloads/shots/back-2-closed.png' });

/* رجوع 2: يرجع للشاشة السابقة (لو فيه entry) */
let afterBack2 = { note: 'no previous history entry' };
try {
  await page.goBack();
  await new Promise((r) => setTimeout(r, 1200));
  afterBack2 = await state();
} catch (e) { afterBack2 = { error: String(e.message).slice(0, 60) }; }

console.log(JSON.stringify({ onListings, opened, afterBack1, afterBack2 }, null, 1));
await browser.close();
