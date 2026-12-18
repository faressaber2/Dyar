import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
async function run(url, tag) {
  const p = await b.newPage();
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await p.evaluateOnNewDocument(() => {
    localStorage.clear();
    localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678', isAdmin: false }));
    localStorage.setItem('diar_push_ask_n', '3');
  });
  await p.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
  await new Promise((r) => setTimeout(r, 4000));
  const out = await p.evaluate(() => {
    const root = document.getElementById('s-home');
    if (!root) return null;
    return [...root.children].map((c) => ({
      id: c.id || '-',
      cls: String(c.className || '').slice(0, 22),
      disp: getComputedStyle(c).display,
      nodes: c.querySelectorAll('*').length,
      h: Math.round(c.getBoundingClientRect().height),
    }));
  });
  await p.close();
  console.log('==== ' + tag + ' children=' + (out ? out.length : 'none'));
  if (out) for (const o of out) console.log(`  #${o.id} .${o.cls} disp=${o.disp} nodes=${o.nodes} h=${o.h}`);
}
await run('https://dyarapp.vercel.app/', 'LIVE');
await run('http://localhost:4223/', 'PORT');
await b.close();
