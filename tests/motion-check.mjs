import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });

async function run(reduced) {
  const page = await browser.newPage();
  await page.setViewport({ width: 420, height: 900, deviceScaleFactor: 2 });
  if (reduced) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.evaluateOnNewDocument(() => {
    localStorage.clear();
    localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678', isAdmin: false }));
    localStorage.setItem('fares_broker_profile', JSON.stringify({ name: 'فارس', phone: '01012345678', linkedPhone: '01012345678', accountType: 'مالك', photo: '' }));
  });
  await page.goto('http://localhost:4186/', { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 2500));

  const anim = await page.evaluate(() => {
    const screen = document.querySelector('.screen.active');
    const card = document.querySelector('.nc-card');
    const btn = document.querySelector('button');
    const cs = (el) => (el ? getComputedStyle(el) : null);
    const s = cs(screen), c = cs(card), b = cs(btn);
    return {
      screenAnim: s ? s.animationName + ' ' + s.animationDuration : 'none',
      cardAnim: c ? c.animationName + ' ' + c.animationDuration + ' delay=' + c.animationDelay : 'none',
      btnTransition: b ? b.transitionProperty + ' ' + b.transitionDuration : 'none',
    };
  });

  /* اهتزاز حقل: اضغط إرسال والنموذج فاضي */
  await page.evaluate(() => { try { window.go('add'); } catch (e) {} });
  await new Promise((r) => setTimeout(r, 1200));
  await page.evaluate(() => { const b = document.getElementById('submit-ad-btn'); if (b) b.click(); });
  await new Promise((r) => setTimeout(r, 250));
  const shake = await page.evaluate(() => {
    const el = document.getElementById('owner-name');
    return el ? { hasShake: el.classList.contains('dy-shake'), anim: getComputedStyle(el).animationName } : { missing: true };
  });
  await page.screenshot({ path: reduced ? '/downloads/shots/motion-reduced.png' : '/downloads/shots/motion-normal.png' });
  await page.close();
  return { reduced, anim, shake };
}

const normal = await run(false);
const red = await run(true);
console.log(JSON.stringify({ normal, reducedMode: red }, null, 1));
await browser.close();
