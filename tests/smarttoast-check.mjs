import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await browser.newPage();
await page.setViewport({ width: 420, height: 900, deviceScaleFactor: 2 });
await page.evaluateOnNewDocument(() => { localStorage.clear(); localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678', name: 'فارس' })); });
await page.goto('http://localhost:4180/', { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 1000));
const before = await page.evaluate(() => !!document.getElementById('smart-toast-container'));
await page.evaluate(() => { window.showSmartToast('🎉', 'تم قبول إعلانك!', '', 'success', 8000); });
await new Promise((r) => setTimeout(r, 600));
const after = await page.evaluate(() => {
  const c = document.getElementById('smart-toast-container');
  const item = c?.querySelector('.st-item');
  return { container: !!c, items: c ? c.children.length : 0, cls: item?.className || '', text: (item?.textContent || '').slice(0, 40), transform: item ? getComputedStyle(item).transform : 'MISSING' };
});
await page.screenshot({ path: '/downloads/shots/smart-toast.png' });
console.log(JSON.stringify({ before, after }, null, 1));
await browser.close();
