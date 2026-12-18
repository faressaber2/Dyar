import puppeteer from 'puppeteer-core';
const [url, nav] = process.argv.slice(2);
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-device-scale-factor=2', '--font-render-hinting=none'],
});
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise((r) => setTimeout(r, 2000));
if (nav) await page.evaluate((e) => { try { (0, eval)(e); } catch (err) { window.__navErr = String(err); } }, nav);
await new Promise((r) => setTimeout(r, 1500));
const info = await page.evaluate(() => {
  const ov = document.getElementById('admin-overlay');
  const cs = ov && getComputedStyle(ov);
  const at = document.elementFromPoint(200, 200);
  return {
    navErr: window.__navErr || null,
    sheets: [...document.styleSheets].map((s) => s.href || 'inline'),
    overlay: ov && { cls: ov.className, disp: cs.display, pos: cs.position, z: cs.zIndex, op: cs.opacity, bg: cs.backgroundImage.slice(0, 80) },
    bodyBg: getComputedStyle(document.body).backgroundColor,
    at200: at && (at.tagName + '#' + at.id + '.' + at.className).slice(0, 80),
    htmlCls: document.documentElement.className,
    bodyCls: document.body.className,
  };
});
console.log(JSON.stringify(info, null, 1));
await browser.close();
