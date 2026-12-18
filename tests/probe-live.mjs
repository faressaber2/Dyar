import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await browser.newPage();
await page.setViewport({ width: 420, height: 900 });
await page.goto('https://dyarapp.vercel.app/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 2500));
const state1 = await page.evaluate(() => ({
  active: document.querySelector('.screen.active')?.id || 'none',
  hasOtp: !!document.getElementById('otp-overlay') && getComputedStyle(document.getElementById('otp-overlay')).display !== 'none',
  hasGuestBtn: !!document.querySelector('[onclick*="_guestBrowseStart"]'),
  hasPhone: !!document.getElementById('otp-phone'),
  goType: typeof window.go,
}));
// جرّب الدخول بالرقم الوهمي
await page.evaluate(() => {
  const ph = document.getElementById('otp-phone');
  const pw = document.getElementById('otp-password');
  if (ph && pw) { ph.value = '01012345678'; pw.value = '1234'; }
});
await page.evaluate(() => { try { window.loginWithPhone && window.loginWithPhone(); } catch (e) {} });
await new Promise((r) => setTimeout(r, 5000));
const state2 = await page.evaluate(() => ({
  active: document.querySelector('.screen.active')?.id || 'none',
  otpVisible: (() => { const o = document.getElementById('otp-overlay'); return o ? getComputedStyle(o).display !== 'none' : false; })(),
  user: (() => { try { return JSON.parse(localStorage.getItem('fares_current_user') || 'null'); } catch (e) { return 'err'; } })(),
}));
// هل go بتغيّر الشاشة؟
await page.evaluate(() => { try { window.go('listings'); } catch (e) {} });
await new Promise((r) => setTimeout(r, 1500));
const state3 = await page.evaluate(() => ({ active: document.querySelector('.screen.active')?.id || 'none' }));
console.log(JSON.stringify({ state1, state2, state3 }, null, 1));
await browser.close();
