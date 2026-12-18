import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const out = {};
for (const [name, url] of [['original', 'https://dyarapp.vercel.app/'], ['port', 'http://localhost:4181/']]) {
  const page = await browser.newPage();
  await page.setViewport({ width: 420, height: 900 });
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 3000));
  if (name === 'original') {
    await page.evaluate(() => {
      const p = document.getElementById('otp-phone');
      const w = document.getElementById('otp-password');
      if (p && w) { p.value = '01012345678'; w.value = '1234'; }
      try { if (window.loginWithPhone) window.loginWithPhone(); } catch (e) {}
    });
    await new Promise((r) => setTimeout(r, 4000));
  }
  out[name] = await page.evaluate(() => {
    const nav = document.querySelector('.bottom-nav') || document.querySelector('#bottom-nav');
    const btns = nav ? Array.from(nav.children).map((b) => ({
      tag: b.tagName,
      cls: b.className,
      ds: b.getAttribute('data-screen'),
      onclick: (b.getAttribute('onclick') || '').slice(0, 40),
      text: (b.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 18),
    })) : [];
    return { navFound: !!nav, btns, screens: Array.from(document.querySelectorAll('.screen')).map((s) => s.id) };
  });
  await page.close();
}
console.log(JSON.stringify(out, null, 1));
await browser.close();
