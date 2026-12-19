import puppeteer from 'puppeteer-core';
const [portUrl, origUrl] = process.argv.slice(2);
const TABS = ['ads','featured','users','brokers','stats','settings','adminai'];
async function run(url) {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
  const page = await b.newPage();
  await page.setViewport({ width: 390, height: 844 });
  await page.setRequestInterception(true);
  page.on('request', (r) => { const u = r.url(); if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) return r.abort(); r.continue(); });
  await page.evaluateOnNewDocument(() => {
    localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01099998888', isAdmin: true, adminPermissions: ['all'] }));
    localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts', String(Date.now()));
  });
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(r => setTimeout(r, 3500));
  await page.evaluate(() => {
    document.querySelectorAll('[id^=native-splash],#otp-overlay').forEach((e) => { e.style.display = 'none'; });
    const ov = document.getElementById('admin-overlay'); if (ov) { ov.style.display = 'flex'; ov.classList.remove('hidden'); }
    const l = document.getElementById('admin-login-sec'); if (l) l.style.display = 'none';
    const c = document.getElementById('admin-content'); if (c) c.style.display = 'block';
  });
  const out = {};
  for (const t of TABS) {
    await page.evaluate((tab) => { try { window.switchAdminTab(tab); } catch (e) {} }, t);
    await new Promise(r => setTimeout(r, 1100));
    out[t] = await page.evaluate((tab) => {
      const el = document.getElementById('atab-' + tab);
      if (!el) return { missing: true };
      const norm = (el.innerText || '').replace(/\s+/g, ' ').trim();
      return { len: norm.length, h: Math.round(el.getBoundingClientRect().height), head: norm.slice(0, 90), nodes: el.querySelectorAll('*').length };
    }, t);
  }
  await b.close();
  return out;
}
const P = await run(portUrl), O = await run(origUrl);
const res = {};
for (const t of TABS) {
  const p = P[t] || {}, o = O[t] || {}, d = [];
  if (p.missing || o.missing) d.push('missing:port=' + !!p.missing + ',orig=' + !!o.missing);
  else {
    if (Math.abs(p.len - o.len) > 12) d.push(`textLen:${p.len}≠${o.len}`);
    if (Math.abs(p.h - o.h) > 4) d.push(`height:${p.h}≠${o.h}`);
    if (Math.abs(p.nodes - o.nodes) > 3) d.push(`nodes:${p.nodes}≠${o.nodes}`);
  }
  res[t] = { d, port: p.head ? p.head.slice(0, 50) : null, orig: o.head ? o.head.slice(0, 50) : null };
}
console.log(JSON.stringify(res, null, 1));
