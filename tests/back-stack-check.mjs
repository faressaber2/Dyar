import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.log('PAGEERROR:', String(e.message).slice(0, 140)));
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
  prop: (() => { const m = document.getElementById('prop-modal-overlay'); return m ? getComputedStyle(m).display !== 'none' : false; })(),
  confirm: (() => { const c = document.getElementById('confirm-modal'); return c ? getComputedStyle(c).display !== 'none' && !c.classList.contains('hidden') : false; })(),
}));

const openFirstAd = async () => {
  await page.evaluate(() => { try { window.go('listings'); } catch (e) {} });
  await new Promise((r) => setTimeout(r, 1200));
  await page.evaluate(() => {
    const ids = Array.from(document.querySelectorAll('.nc-card')).map((c) => c.id);
    const id = (ids[0] || '').replace('card-', '');
    if (id) { try { window.openPropModal(id); } catch (e) {} }
  });
  await new Promise((r) => setTimeout(r, 1000));
};

/* 2) إغلاق بالـ X ثم رجوع: لازم يروح للشاشة السابقة من غير ضغطة زيادة */
await openFirstAd();
await page.evaluate(() => { try { window.closePropModal(); } catch (e) {} });
await new Promise((r) => setTimeout(r, 900));
const afterX = await state();
await page.goBack();
await new Promise((r) => setTimeout(r, 900));
const afterXThenBack = await state();

console.log(JSON.stringify({ afterX, afterXThenBack }, null, 1));
await browser.close();
