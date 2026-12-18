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
    const grid = document.getElementById('listings-grid');
    const kids = [...grid.children];
    const tail = kids.slice(-4).map((k) => ({ tag: k.tagName.toLowerCase(), cls: String(k.className).slice(0, 40), h: Math.round(k.getBoundingClientRect().height), kids: k.children.length, txt: (k.textContent || '').trim().slice(0, 40) }));
    /* إجمالي العناصر جوه كل كارت */
    const perCard = kids.slice(0, 3).map((k) => k.querySelectorAll('*').length);
    return { n: kids.length, tail, perCard };
  });
  await p.close();
  console.log(tag, JSON.stringify(out));
}
await run('https://dyarapp.vercel.app/', 'LIVE');
await run('http://localhost:4207/', 'PORT');
await b.close();
