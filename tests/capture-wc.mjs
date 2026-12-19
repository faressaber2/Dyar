import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844 });
const captured = [];
page.on('response', async (res) => {
  const u = res.url();
  if (/firestore\.googleapis\.com/.test(u) && res.request().method() === 'POST') {
    try {
      const body = await res.text();
      if (body && body.length > 0) captured.push({ url: u.slice(0, 90), len: body.length, head: body.slice(0, 400) });
    } catch (e) {}
  }
});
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
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise(r => setTimeout(r, 5000));
console.log(JSON.stringify(captured.slice(0, 4), null, 1));
await b.close();
