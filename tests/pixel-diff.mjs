/* مقارنة بكسلات: النسخة الأصلية الحيّة × نسخة React، شاشة شاشة.
   node tests/pixel-diff.mjs home tourist resident ...
   يكتب /tmp/px-live-<s>.png و /tmp/px-port-<s>.png */
import puppeteer from 'puppeteer-core';

const screens = process.argv.slice(2).filter((a) => !a.startsWith('-'));
const PORT = process.env.PORT || '4186';
const LIVE = 'https://dyarapp.vercel.app/';
const LOCAL = `http://localhost:${PORT}/`;

/* تجميد الحركة على الجهتين — عشان المقارنة تبقى على الشكل مش على لحظة الأنيميشن */
const FREEZE = `*, *::before, *::after {
  animation-duration: 0s !important;
  animation-delay: 0s !important;
  transition: none !important;
  caret-color: transparent !important;
}`;

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-device-scale-factor=2', '--font-render-hinting=none'],
});

async function shot(url, screen, tag) {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await page.evaluateOnNewDocument(() => {
    try {
      localStorage.clear();
      localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678', isAdmin: false }));
      localStorage.setItem(
        'fares_broker_profile',
        JSON.stringify({ name: 'فارس', phone: '01012345678', linkedPhone: '01012345678', accountType: 'مالك', photo: '' })
      );
      localStorage.setItem('diar_push_ask_n', '3'); // شيت الإشعارات ميجيش في نص المقارنة
      localStorage.setItem('diar_push_ask_ts', String(Date.now()));
    } catch (e) {}
  });
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
  await new Promise((r) => setTimeout(r, 3000));
  await page.addStyleTag({ content: FREEZE });
  const nav = await page.evaluate((s) => {
    try {
      if (typeof window.go === 'function') window.go(s);
      else return 'no-go';
    } catch (e) {
      return 'err:' + e.message;
    }
    return 'ok';
  }, screen);
  await new Promise((r) => setTimeout(r, 2500));
  await page.addStyleTag({ content: FREEZE });
  await page.evaluate(() => (document.fonts ? document.fonts.ready : null));
  await new Promise((r) => setTimeout(r, 400));

  const info = await page.evaluate((s) => {
    const el = document.getElementById('s-' + s);
    const active = document.querySelector('.screen.active');
    const overlays = [...document.querySelectorAll('body > div, body > section')]
      .filter((e) => {
        const cs = getComputedStyle(e);
        return cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.5 && e.getBoundingClientRect().height > 300;
      })
      .map((e) => e.id || e.className);
    if (!el) return { missing: true, activeId: active ? active.id : null, overlays };
    const r = el.getBoundingClientRect();
    return {
      activeId: active ? active.id : null,
      rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
      text: (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 200),
      nodes: el.querySelectorAll('*').length,
      bubble: (document.getElementById('ai-welcome-bubble') || {}).innerText || '',
      overlays,
    };
  }, screen);

  await page.screenshot({ path: `/tmp/px-${tag}-${screen}.png` });
  await page.close();
  return { nav, ...info };
}

const out = {};
for (const s of screens) {
  try {
    const live = await shot(LIVE, s, 'live');
    const port = await shot(LOCAL, s, 'port');
    out[s] = { live, port };
  } catch (e) {
    out[s] = { error: String(e).slice(0, 300) };
  }
}
console.log(JSON.stringify(out));
await browser.close();
