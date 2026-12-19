import puppeteer from 'puppeteer-core';
const [url, nav] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844 });
await page.setRequestInterception(true);
page.on('request', (r) => { const u = r.url(); if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) return r.abort(); r.continue(); });
await page.evaluateOnNewDocument(() => { localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678', isAdmin: true })); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts', String(Date.now())); });
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise(r => setTimeout(r, 3000));
await page.evaluate((e) => { try { (0, eval)(e); } catch (err) {} }, nav);
await new Promise(r => setTimeout(r, 2500));
const out = await page.evaluate(() => {
  const root = document.getElementById('atab-settings');
  if (!root) return null;
  const t = root.querySelector('div > div');
  const rows = [...root.querySelectorAll('div > div')].slice(0, 4).map((c) => Math.round(c.getBoundingClientRect().height));
  const firstTitle = root.children[1] ? root.children[1].firstElementChild : null;
  const cs = firstTitle ? getComputedStyle(firstTitle) : null;
  const row4 = root.children[1] ? root.children[1].children[3] : null;
  const rowInfo = row4 ? [...row4.children].map((c) => { const r = c.getBoundingClientRect(); const cs = getComputedStyle(c); return { tag: c.tagName, w: +r.width.toFixed(1), h: +r.height.toFixed(1), fs: cs.fontSize, lh: cs.lineHeight, pad: cs.padding, bw: cs.borderTopWidth, bs: cs.boxSizing, dir: cs.direction }; }) : null;
  const sec2 = root.children[1];
  const rowStyles = sec2 ? [...sec2.children].map((c) => { const cs = getComputedStyle(c); const r = c.getBoundingClientRect(); return { cls: (typeof c.className === 'string' ? c.className.slice(0,18) : ''), h: Math.round(r.height), pt: cs.paddingTop, pb: cs.paddingBottom, bb: cs.borderBottomWidth, mb: cs.marginBottom }; }) : null;
  const lastSec = root.children[root.children.length - 1];
  const lastKids = lastSec ? [...lastSec.children].map((c) => ({ h: Math.round(c.getBoundingClientRect().height), txt: (c.textContent || '').trim().slice(0, 30) })) : null;
  const ls = root.children[root.children.length - 1];
  const lcs = ls ? getComputedStyle(ls) : null;
  const lastSecStyle = lcs ? { pt: lcs.paddingTop, pb: lcs.paddingBottom, bt: lcs.borderTopWidth, bb: lcs.borderBottomWidth, mb: lcs.marginBottom, h: Math.round(ls.getBoundingClientRect().height) } : null;
  return { lastSecStyle, lastKids, rowStyles, rowInfo, kids: [...root.children].map((c) => Math.round(c.getBoundingClientRect().height)),
    title: cs ? { h: Math.round(firstTitle.getBoundingClientRect().height), fs: cs.fontSize, mb: cs.marginBottom, pb: cs.paddingBottom, bb: cs.borderBottomWidth, tt: cs.textTransform, ls: cs.letterSpacing } : null,
    rows: [...(root.children[1] ? root.children[1].children : [])].map((c) => Math.round(c.getBoundingClientRect().height)) };
});
console.log(JSON.stringify(out));
await b.close();
