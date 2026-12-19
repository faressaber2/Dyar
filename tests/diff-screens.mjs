import puppeteer from 'puppeteer-core';
const [portUrl, origUrl] = process.argv.slice(2);
const SCREENS = ['home','listings','add','myads','favs','success','account','register','broker-account','tourist','resident'];

async function run(url) {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
  const page = await b.newPage();
  await page.setViewport({ width: 390, height: 844 });
  await page.setRequestInterception(true);
  page.on('request', (r) => {
    const u = r.url();
    if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) return r.abort();
    r.continue();
  });
  await page.evaluateOnNewDocument(() => {
    localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678' }));
    localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts', String(Date.now()));
  });
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(r => setTimeout(r, 3000));
  await page.evaluate(() => { document.querySelectorAll('[id^=native-splash],#otp-overlay').forEach((e) => { e.style.display = 'none'; }); });
  const res = {};
  for (const s of SCREENS) {
    await page.evaluate((sc) => { try { window.go(sc); } catch (e) {} }, s);
    await new Promise(r => setTimeout(r, 900));
    res[s] = await page.evaluate((sc) => {
      const el = document.getElementById('s-' + sc);
      const active = document.querySelector('.screen.active');
      const norm = el ? (el.innerText || '').replace(/\s+/g, ' ').trim() : '';
      const counts = el ? { nodes: el.querySelectorAll('*').length, buttons: el.querySelectorAll('button').length, inputs: el.querySelectorAll('input,select,textarea').length } : null;
      const ls = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); ls[k] = (localStorage.getItem(k) || '').length; }
      const ss = {}; for (let i = 0; i < sessionStorage.length; i++) { const k = sessionStorage.key(i); ss[k] = (sessionStorage.getItem(k) || '').length; }
      return { active: active ? active.id : null, len: norm.length, head: norm.slice(0, 120), counts, ls, ss };
    }, s);
  }
  await b.close();
  return res;
}

const P = await run(portUrl);
const O = await run(origUrl);
const out = {};
for (const s of SCREENS) {
  const p = P[s], o = O[s], d = [];
  if (p.active !== o.active) d.push(`active:${p.active}≠${o.active}`);
  if (p.counts && o.counts) for (const k of Object.keys(p.counts)) if (p.counts[k] !== o.counts[k]) d.push(`${k}:${p.counts[k]}≠${o.counts[k]}`);
  if (Math.abs(p.len - o.len) > 12) d.push(`textLen:${p.len}≠${o.len}`);
  for (const k of new Set([...Object.keys(p.ls), ...Object.keys(o.ls)])) if ((p.ls[k] ?? -1) !== (o.ls[k] ?? -1)) d.push(`ls:${k}:${p.ls[k] ?? '∅'}≠${o.ls[k] ?? '∅'}`);
  for (const k of new Set([...Object.keys(p.ss), ...Object.keys(o.ss)])) if ((p.ss[k] ?? -1) !== (o.ss[k] ?? -1)) d.push(`ss:${k}:${p.ss[k] ?? '∅'}≠${o.ss[k] ?? '∅'}`);
  out[s] = { d, portHead: p.head.slice(0, 60), origHead: o.head.slice(0, 60) };
}
console.log(JSON.stringify(out, null, 1));
