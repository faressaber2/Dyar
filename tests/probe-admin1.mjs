import puppeteer from 'puppeteer-core';
const url = process.argv[2];
const nav = process.argv[3] || '';
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-device-scale-factor=2', '--font-render-hinting=none'],
});
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await page.evaluateOnNewDocument(() => {
  localStorage.clear();
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678', isAdmin: false }));
  localStorage.setItem('diar_push_ask_n', '3');
  localStorage.setItem('diar_push_ask_ts', String(Date.now()));
  localStorage.setItem('fares_favs', JSON.stringify(['dummy_1793777101496_196']));
});
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise((r) => setTimeout(r, 2500));
if (nav) await page.evaluate((e) => { try { (0, eval)(e); } catch (err) {} }, nav);
await new Promise((r) => setTimeout(r, 1200));
const out = await page.evaluate(() => {
  const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) }; };
  const ov = document.getElementById('admin-overlay');
  const header = ov && ov.querySelector('div > div');
  const row = document.getElementById('admin-stats-row');
  const items = row ? [...row.children].map((c) => {
    const cs = getComputedStyle(c);
    const num = c.querySelector('div');
    return { rect: box(c), w: +c.getBoundingClientRect().width.toFixed(1), minW: cs.minWidth, pad: cs.padding, bg: cs.backgroundColor, br: cs.borderRadius, numRect: box(num), numFs: num && getComputedStyle(num).fontSize, numColor: num && getComputedStyle(num).color };
  }) : null;
  return {
    overlay: box(ov), overlayDisp: ov && getComputedStyle(ov).display, dir: ov && getComputedStyle(ov).direction,
    header: box(header), headerBg: header && getComputedStyle(header).backgroundImage.slice(0, 120),
    row: box(row), scrollW: row && row.scrollWidth, clientW: row && row.clientWidth, scrollLeft: row && row.scrollLeft,
    gap: row && getComputedStyle(row).gap, cols: row && getComputedStyle(row).gridTemplateColumns,
    items,
  };
});
console.log(JSON.stringify(out, null, 1));
await browser.close();
