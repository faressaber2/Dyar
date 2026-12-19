import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const SEED = 'رسالة من المحاكي';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844 });
await page.evaluateOnNewDocument(() => {
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678' }));
  localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts', String(Date.now()));
  localStorage.removeItem('diyar_ai_history_01012345678');
});
const seen = [];
page.on('request', (r) => { const u = r.url(); if (/8090|firestore/.test(u)) seen.push(r.method() + ' ' + u.slice(0, 70)); });
page.on('console', (m) => { const t = m.text(); if (/emulator|error|Error|فشل/.test(t)) console.log('PAGE:', t.slice(0, 140)); });
page.on('pageerror', (e) => console.log('PAGEERR:', String(e).slice(0, 140)));
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise(r => setTimeout(r, 5000));
const out = await page.evaluate(async (seed) => {
  const fab = document.getElementById('ai-fab');
  if (fab) fab.click();
  await new Promise((r) => setTimeout(r, 900));
  const list = document.getElementById('ai-messages');
  const t = list ? list.innerText : '';
  return { found: t.includes(seed), msgs: list ? list.children.length : 0, sample: t.slice(0, 100).replace(/\n/g, ' | ') };
}, SEED);
console.log(JSON.stringify({ ...out, requests: seen.slice(0, 5), reqCount: seen.length }));
await b.close();
