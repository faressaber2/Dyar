import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const PHONE = '01012345678';
const SEED = 'رسالة محفوظة في قاعدة البيانات';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844 });
await page.setRequestInterception(true);
page.on('request', (r) => {
  const u = r.url();
  if (r.method() === 'GET' && /firestore\.googleapis\.com/.test(u) && u.includes('/users_data/' + PHONE)) {
    const body = { name: 'projects/x/databases/(default)/documents/users_data/' + PHONE,
      fields: { ai_history: { arrayValue: { values: [
        { mapValue: { fields: { role: { stringValue: 'assistant' }, text: { stringValue: SEED } } } },
        { mapValue: { fields: { role: { stringValue: 'user' }, text: { stringValue: 'سؤال قديم' } } } },
      ] } } } };
    return r.respond({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  }
  if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) return r.abort();
  r.continue();
});
await page.evaluateOnNewDocument((ph) => {
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: ph }));
  localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts', String(Date.now()));
  localStorage.removeItem('diyar_ai_history_' + ph);
}, PHONE);
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise(r => setTimeout(r, 3500));
const out = await page.evaluate((seed) => {
  const list = document.getElementById('ai-messages');
  const txt = list ? list.innerText : '';
  return { found: txt.includes(seed), count: list ? list.children.length : 0, sample: txt.slice(0, 120) };
}, SEED);
console.log(JSON.stringify(out));
await b.close();
