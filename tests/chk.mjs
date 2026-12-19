import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
await new Promise(r => setTimeout(r, 3000));
console.log(url, JSON.stringify(await page.evaluate(() => ({
  d: typeof window._doRenderSubAdmins, sa: typeof window._saToggleAll, create: typeof window.createSubAdmin,
}))));
await b.close();
