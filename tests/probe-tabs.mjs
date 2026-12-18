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
if (nav) await page.evaluate((e) => { try { (0, eval)(e); } catch (err) {} }, nav);
await new Promise((r) => setTimeout(r, 1200));
const keys = await page.evaluate(() => [...document.querySelectorAll('#admin-tabs-bar button')].map((b) => (b.getAttribute('onclick') || '').replace(/[^a-z]/g, '').replace('switchadmintab', '')));
const out = [];
for (let i = 0; i < keys.length; i++) {
  const state = await page.evaluate((idx) => {
    const btns = [...document.querySelectorAll('#admin-tabs-bar button')];
    btns[idx].click();
    return idx;
  }, i);
  await new Promise((r) => setTimeout(r, 400));
  const dump = await page.evaluate(() => {
    const btns = [...document.querySelectorAll('#admin-tabs-bar button')];
    return btns.map((b, i) => {
      const cs = getComputedStyle(b);
      const af = getComputedStyle(b, '::after');
      const ico = b.querySelector('span');
      const ics = ico ? getComputedStyle(ico) : null;
      const r = b.getBoundingClientRect();
      return {
        i, on: b.classList.contains('on'),
        x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1),
        color: cs.color, bgi: cs.backgroundImage.slice(0, 160), bgc: cs.backgroundColor,
        fs: cs.fontSize, fw: cs.fontWeight, ls: cs.letterSpacing, pad: cs.padding, br: cs.borderRadius,
        gap: cs.gap, disp: cs.display, fdir: cs.flexDirection, ai: cs.alignItems, ws: cs.whiteSpace, minW: cs.minWidth,
        afContent: af.content, afH: af.height, afB: af.bottom, afL: af.left, afR: af.right, afBgi: af.backgroundImage.slice(0, 120), afBr: af.borderRadius,
        icoFs: ics && ics.fontSize, icoTf: ics && ics.transform,
      };
    });
  });
  out.push({ clicked: keys[i], tabs: dump });
}
console.log(JSON.stringify({ keys, out }, null, 1));
await browser.close();
