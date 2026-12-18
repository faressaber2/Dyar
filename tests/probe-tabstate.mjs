import puppeteer from 'puppeteer-core';
const [url, nav, prefix, mode] = process.argv.slice(2);
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-device-scale-factor=2', '--font-render-hinting=none'],
});
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await page.evaluateOnNewDocument(() => {
  try {
    localStorage.clear();
    localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678', isAdmin: false }));
    localStorage.setItem('diar_push_ask_n', '3');
    localStorage.setItem('diar_push_ask_ts', String(Date.now()));
    localStorage.setItem('fares_favs', JSON.stringify(['dummy_1793777101496_196']));
  } catch (e) {}
});
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise((r) => setTimeout(r, 2000));
if (nav) await page.evaluate((e) => { try { (0, eval)(e); } catch (err) {} }, nav);
await page.addStyleTag({ content: '#ai-fab,#ai-welcome-bubble,#ai-chat-panel,#otp-overlay,[id^="native-splash"]{display:none !important}' });
await page.addStyleTag({ content: '*,*::before,*::after{animation-duration:0s !important;animation-delay:0s !important;transition:none !important;caret-color:transparent !important}' });
await new Promise((r) => setTimeout(r, 1200));
await page.evaluate(() => (document.fonts ? document.fonts.ready : null));
await new Promise((r) => setTimeout(r, 400));
const info = [];
const n = await page.evaluate(() => document.querySelectorAll('#admin-tabs-bar button').length);
for (let i = 0; i < n; i++) {
  const st = await page.evaluate((idx, m) => {
    const btns = [...document.querySelectorAll('#admin-tabs-bar button')];
    if (m === 'click') btns[idx].click();
    else btns.forEach((b, j) => { b.classList.toggle('on', j === idx); });
    const b = btns[idx];
    const cs = getComputedStyle(b);
    const ico = b.querySelector('span');
    const ics = ico ? getComputedStyle(ico) : null;
    const r = b.getBoundingClientRect();
    return { i: idx, w: +r.width.toFixed(2), h: +r.height.toFixed(2), x: +r.x.toFixed(2),
      color: cs.color, bgi: cs.backgroundImage.slice(0, 120),
      ff: cs.fontFamily, icoScale: ics && ics.scale, icoTf: ics && ics.transform, icoFs: ics && ics.fontSize };
  }, i, mode);
  await new Promise((r) => setTimeout(r, 1600));
  await page.evaluate(() => {
    const bar = document.getElementById('admin-tabs-bar');
    if (bar) bar.scrollLeft = 0;
    window.scrollTo(0, 0);
    const ov = document.getElementById('admin-overlay');
    if (ov) ov.scrollTop = 0;
  });
  await new Promise((r) => setTimeout(r, 250));
  info.push(st);
  const rect = await page.evaluate(() => {
    const bar = document.getElementById('admin-tabs-bar');
    bar.scrollLeft = 0;
    const r = bar.getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  });
  await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: `tests/shots/${prefix}-tab${i}-full.png` });
  info[info.length - 1].rect = rect;
}
console.log(JSON.stringify(info, null, 1));
await browser.close();
