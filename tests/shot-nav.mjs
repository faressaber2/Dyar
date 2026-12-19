/* سكرين شوت للشريط السفلي العائم — الرئيسية + شاشة تانية.
   node tests/shot-nav.mjs http://localhost:4310/ */
import puppeteer from 'puppeteer-core';

const [url] = process.argv.slice(2);
const b = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-device-scale-factor=2', '--font-render-hinting=none'],
});
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await page.evaluateOnNewDocument(() => {
  try {
    localStorage.clear();
    localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678' }));
    localStorage.setItem('diar_push_ask_n', '3');
    localStorage.setItem('diar_push_ask_ts', String(Date.now()));
  } catch (e) {}
});
await page.setRequestInterception(true);
page.on('request', (r) => {
  const u = r.url();
  if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) return r.abort();
  r.continue();
});
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
/* خط إيموجي محلي — الجهاز اللي بصوّر عليه مفيهوش خط إيموجي، فبيطلع مربعات */
await page.addStyleTag({ content: `@font-face{font-family:'NCE';src:url('/emoji.woff2') format('woff2');font-display:block}
body, body *{font-family:'Cairo','NCE',sans-serif !important}` });
await new Promise((r) => setTimeout(r, 5000));

const nav = await page.evaluate(() => {
  const el = document.querySelector('.bottom-nav');
  if (!el) return null;
  const s = getComputedStyle(el);
  const r = el.getBoundingClientRect();
  return {
    rect: { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), bottom: +r.bottom.toFixed(1) },
    radius: s.borderRadius, bg: s.backgroundColor, blur: s.backdropFilter || s.webkitBackdropFilter,
    border: s.borderTopColor + ' / ' + s.borderTopWidth, shadow: s.boxShadow.slice(0, 70),
    items: [...el.querySelectorAll('.nav-item')].map((n) => n.textContent.trim()),
    activeItem: (() => { const a = el.querySelector('.nav-item.active'); if (!a) return null; const ar = a.getBoundingClientRect(); const as = getComputedStyle(a); return { label: a.textContent.trim(), bg: as.backgroundColor, color: as.color, w: +ar.width.toFixed(1), h: +ar.height.toFixed(1) }; })(),
    viewportH: window.innerHeight,
  };
});
await page.screenshot({ path: '/downloads/nav-home.png' });

/* لقطة تالتة: الصفحة متسكرلة عشان يبان البلور فوق المحتوى */
await page.evaluate(() => window.scrollTo(0, 430));
await new Promise((r) => setTimeout(r, 1200));
await page.screenshot({ path: '/downloads/nav-scrolled.png' });
await page.evaluate(() => window.scrollTo(0, 0));
await new Promise((r) => setTimeout(r, 600));

/* شاشة تانية: مصيف */
const clicked = await page.evaluate(() => {
  const btn = document.querySelector('.bottom-nav .nav-item[data-screen="tourist"]');
  if (!btn) return false;
  btn.click();
  return true;
});
await new Promise((r) => setTimeout(r, 3500));
const state2 = await page.evaluate(() => {
  const el = document.querySelector('.bottom-nav');
  const a = el && el.querySelector('.nav-item.active');
  return { active: a ? a.textContent.trim() : null, navVisible: !!el && getComputedStyle(el).display !== 'none' };
});
await page.screenshot({ path: '/downloads/nav-tourist.png' });

console.log(JSON.stringify({ nav, clicked, state2 }, null, 1));
await b.close();
