import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844 });
const urls = [];
await page.setRequestInterception(true);
page.on('request', (r) => {
  const u = r.url();
  if (/firestore/.test(u)) urls.push(r.method() + ' ' + u.slice(0, 160));
  if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) return r.abort();
  r.continue();
});
await page.evaluateOnNewDocument(() => {
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678' }));
  localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts', String(Date.now()));
});
await page.goto('http://localhost:4300', { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise(r => setTimeout(r, 4000));
console.log(JSON.stringify(urls.filter(u => u.includes('users_data')).slice(0,5), null, 0));
console.log('total firestore reqs', urls.length);
await b.close();
