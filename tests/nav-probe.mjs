import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await browser.newPage();
await page.setViewport({ width: 420, height: 900 });
await page.goto('http://localhost:4181/', { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 2500));
const info = await page.evaluate(() => {
  const navs = Array.from(document.querySelectorAll('.bottom-nav, #bottom-nav'));
  const items = Array.from(document.querySelectorAll('.nav-item, [data-screen]')).map((b) => ({
    tag: b.tagName, cls: b.className, ds: b.getAttribute('data-screen'), text: (b.textContent || '').trim().slice(0, 14),
  }));
  return { navCount: navs.length, items, active: (document.querySelector('.screen.active') || {}).id || 'none' };
});
const afterClick = await page.evaluate(() => {
  const b = document.querySelector('[data-screen="listings"]');
  if (b) b.click();
  return { clicked: !!b };
});
await new Promise((r) => setTimeout(r, 1500));
const active = await page.evaluate(() => (document.querySelector('.screen.active') || {}).id || 'none');
console.log(JSON.stringify({ info, afterClick, active }, null, 1));
await browser.close();
