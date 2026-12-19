import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const PHONE = '01012345678';
const SEED = 'رسالة من الداتابيز';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844 });
const frame = (obj) => { const j = JSON.stringify(obj); return Buffer.byteLength(j, 'utf8') + '\n' + j + '\n'; };
const docName = 'projects/dyar-666ef/databases/(default)/documents/users_data/' + PHONE;
const body =
  frame([[0, ['c', 'FAKE-SESSION-1', '', 8, 15, 30000]]]) +
  frame([{ targetChange: { targetChangeType: 'ADD', targetIds: [2], readTime: '2026-01-01T00:00:00.000000Z' } }]) +
  frame([{ documentChange: { document: {
      name: docName,
      fields: { ai_history: { arrayValue: { values: [
        { mapValue: { fields: { role: { stringValue: 'assistant' }, text: { stringValue: SEED } } } },
        { mapValue: { fields: { role: { stringValue: 'user' }, text: { stringValue: 'سؤال قديم' } } } },
      ] } } },
      createTime: '2026-01-01T00:00:00.000000Z',
      updateTime: '2026-01-01T00:00:00.000000Z',
    }, targetIds: [2] } }]) +
  frame([{ targetChange: { targetChangeType: 'CURRENT', targetIds: [2], readTime: '2026-01-01T00:00:00.000000Z' } }]);
let served = 0;
await page.setRequestInterception(true);
page.on('request', (r) => {
  const u = r.url();
  if (/firestore\.googleapis\.com/.test(u) && r.method() === 'POST') {
    const pd = r.postData() || '';
    if (pd.includes('users_data') && pd.includes(PHONE)) {
      served++;
      return r.respond({ status: 200, contentType: 'text/plain; charset=utf-8', body });
    }
    if (/(Write|Commit)/.test(u)) return r.abort();
    return r.abort(); /* باقي القراءات مش محتاجينها */
  }
  if (/onesignal\.com/.test(u)) return r.abort();
  r.continue();
});
await page.evaluateOnNewDocument((ph) => {
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: ph }));
  localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts', String(Date.now()));
  localStorage.removeItem('diyar_ai_history_' + ph);
}, PHONE);
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise(r => setTimeout(r, 5000));
const out = await page.evaluate((seed) => {
  const list = document.getElementById('ai-messages');
  const t = list ? list.innerText : '';
  return { found: t.includes(seed), msgs: list ? list.children.length : 0, sample: t.slice(0, 90) };
}, SEED);
console.log(JSON.stringify({ served, ...out }));
await b.close();
