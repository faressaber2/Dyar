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
  await new Promise((r) => setTimeout(r, 3000));
  await p.evaluate(() => { try { showListings('يومي', 'tourist'); } catch (e) {} });
  await new Promise((r) => setTimeout(r, 2500));
  const out = await p.evaluate(() => {
    const cards = [...document.querySelectorAll('#listings-grid > *')];
    /* الكارت اللي فرق الارتفاع عنده 302 مقابل 378 — نطبع كل الكروت بأطوالها */
    const info = cards.map((c, i) => ({ i, cls: c.className.slice(0, 28), h: Math.round(c.getBoundingClientRect().height) }));
    const c = cards[Math.round(info.length / 2)];
    const tree = [];
    const walk = (el, path, d) => {
      tree.push(' '.repeat(d) + path + ' ' + el.tagName.toLowerCase() + '.' + String(el.className || '').slice(0, 26) + (el.children.length === 0 ? ' «' + (el.textContent || '').trim().slice(0, 22) + '»' : ''));
      [...el.children].forEach((k, j) => walk(k, path + '/' + j, d + 1));
    };
    walk(c, '0', 0);
    return { heights: info.slice(0, 8), mid: tree.slice(0, 30) };
  });
  await p.close();
  console.log('==== ' + tag);
  console.log(JSON.stringify(out.heights));
  console.log(out.mid.join('\n'));
}
await run('https://dyarapp.vercel.app/', 'LIVE');
await run('http://localhost:4205/', 'PORT');
await b.close();
