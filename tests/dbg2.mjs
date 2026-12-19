import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844 });
let hit = 0, sample = '';
await page.setRequestInterception(true);
page.on('request', (r) => {
  const u = r.url();
  if (/firestore/.test(u)) {
    const pd = r.postData() || '';
    if (pd.includes('users_data')) { hit++; if (!sample) sample = pd.slice(0, 300); }
  }
  if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) return r.abort();
  r.continue();
});
await page.evaluateOnNewDocument(() => {
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678' }));
  localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts', String(Date.now()));
});
await page.goto('http://localhost:4300', { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise(r => setTimeout(r, 5000));
const ui = await page.evaluate(() => { const f = document.getElementById('ai-fab'); return { fab: f ? getComputedStyle(f).display : 'none', user: localStorage.getItem('fares_current_user') }; });
console.log(JSON.stringify({ users_data_requests: hit, sample, ui }));
await b.close();
