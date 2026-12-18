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
    const root = document.getElementById('s-add');
    if (!root) return 'no s-add';
    const nodeAt = (path) => {
      let el = root;
      for (const part of path.split('/').slice(1)) el = el && el.children[Number(part)];
      return el;
    };
    const dump = (el) => {
      if (!el) return null;
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return { tag: el.tagName, cls: String(el.className).slice(0, 60), h: Math.round(r.height), pad: cs.padding, fs: cs.fontSize, gap: cs.rowGap };
    };
    return { row: dump(nodeAt('0/1/4')), child: dump(nodeAt('0/1/4/0')), sib: dump(nodeAt('0/1/4/1')) };
  });
  await p.close();
  console.log(tag, JSON.stringify(out));
}
await run('https://dyarapp.vercel.app/', 'LIVE');
await run('http://localhost:4244/', 'PORT');
await b.close();
