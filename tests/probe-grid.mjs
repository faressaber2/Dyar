import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
for (const [t, url] of [['LIVE', 'https://dyarapp.vercel.app/'], ['PORT', 'http://localhost:4204/']]) {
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
  console.log(t, JSON.stringify(await p.evaluate(() => {
    const g = document.getElementById('listings-grid');
    const kids = [...g.children];
    return {
      cards: kids.length,
      first: kids.slice(0, 2).map((k) => k.className.slice(0, 40)),
      count: document.getElementById('listings-count').textContent,
      title: document.getElementById('listings-title').textContent,
    };
  })));
  await p.close();
}
await b.close();
