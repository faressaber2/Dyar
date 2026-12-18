import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-device-scale-factor=2'] });
const FREEZE = `*,*::before,*::after{animation-duration:0s !important;animation-delay:0s !important;transition:none !important}`;
async function run(url, tag) {
  const p = await b.newPage();
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await p.evaluateOnNewDocument(() => {
    localStorage.clear();
    localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678', isAdmin: false }));
    localStorage.setItem('diar_push_ask_n', '3');
    localStorage.setItem('fares_favs', JSON.stringify(['dummy_1793777101496_196']));
  });
  await p.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
  await new Promise((r) => setTimeout(r, 3000));
  await p.addStyleTag({ content: FREEZE });
  await p.evaluate(() => { try { window.go('home'); } catch (e) {} });
  await new Promise((r) => setTimeout(r, 2500));
  await p.addStyleTag({ content: FREEZE });
  await p.evaluate(() => {
    const el = document.getElementById('s-home');
    document.querySelectorAll('.screen.active').forEach((e) => e.classList.remove('active'));
    if (el) el.classList.add('active');
  });
  await new Promise((r) => setTimeout(r, 800));
  const out = await p.evaluate(() => {
    const root = document.getElementById('s-home');
    const rows = [...root.children].map((c) => {
      const r = c.getBoundingClientRect();
      return { id: c.id || '-', disp: getComputedStyle(c).display, h: Math.round(r.height), y: Math.round(r.y) };
    });
    return { rootH: Math.round(root.getBoundingClientRect().height), rows };
  });
  await p.close();
  console.log('==== ' + tag + ' rootH=' + out.rootH);
  for (const r of out.rows) console.log(`  #${r.id} disp=${r.disp} h=${r.h} y=${r.y}`);
}
await run('https://dyarapp.vercel.app/', 'LIVE');
await run('http://localhost:4236/', 'PORT');
await b.close();
