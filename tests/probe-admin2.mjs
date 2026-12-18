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
if (nav) await page.evaluate((e) => { try { (0, eval)(e); } catch (err) { window.__e = String(err); } }, nav);
await new Promise((r) => setTimeout(r, 1500));
const info = await page.evaluate(() => {
  const ov = document.getElementById('admin-overlay');
  const box = ov && ov.firstElementChild;
  const h = box && box.firstElementChild;
  const cs = h && getComputedStyle(h);
  const r = h && h.getBoundingClientRect();
  const at = (x, y) => { const e = document.elementFromPoint(x, y); return e ? (e.tagName + '#' + e.id + '.' + (typeof e.className === 'string' ? e.className : '').slice(0, 40)) : null; };
  return {
    boxRect: box && box.getBoundingClientRect().toJSON(),
    boxBg: box && getComputedStyle(box).backgroundColor,
    headerRect: r && r.toJSON(),
    headerBg: cs && cs.backgroundImage,
    headerBgSize: cs && cs.backgroundSize,
    headerBgClip: cs && cs.backgroundClip,
    headerFilter: cs && cs.filter,
    at5: at(5, 5), at200: at(200, 5), at200y40: at(200, 40), at200y200: at(200, 200),
    overlays: [...document.querySelectorAll('#admin-overlay, #admin-overlay *')].slice(0, 3).map((e) => e.className),
  };
});
console.log(JSON.stringify(info, null, 1));
await browser.close();
