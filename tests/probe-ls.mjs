import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const NAV = "showListings('يومي','tourist')";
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
  await p.evaluate((expr) => { try { (0, eval)(expr); } catch (e) {} }, NAV);
  await new Promise((r) => setTimeout(r, 2500));
  const out = await p.evaluate(() => {
    const root = document.getElementById('s-listings');
    if (!root) return [];
    const list = [];
    const walk = (el, path, d) => {
      list.push({ path, d, tag: el.tagName.toLowerCase(), cls: String(el.className || '').slice(0, 34), txt: el.children.length === 0 ? (el.textContent || '').trim().slice(0, 18) : '' });
      [...el.children].forEach((c, i) => walk(c, path + '/' + i, d + 1));
    };
    walk(root, '0', 0);
    return list.slice(0, 34);
  });
  await p.close();
  console.log('==== ' + tag + ' (' + out.length + ')');
  for (const o of out) console.log(' '.repeat(o.d * 1) + o.path + ' ' + o.tag + ' .' + o.cls + (o.txt ? ' «' + o.txt + '»' : ''));
  return out;
}
await run('https://dyarapp.vercel.app/', 'LIVE');
await run('http://localhost:4199/', 'PORT');
await b.close();
