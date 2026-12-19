import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844 });
await page.setRequestInterception(true);
page.on('request', (r) => { const u = r.url(); if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) return r.abort(); r.continue(); });
await page.evaluateOnNewDocument(() => {
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678' }));
  localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts', String(Date.now()));
});
await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 3000));
const seq = await page.evaluate(async () => {
  document.querySelectorAll('[id^=native-splash],#otp-overlay').forEach((e) => { e.style.display = 'none'; });
  const read = () => sessionStorage.getItem('_diyar_last_screen');
  try { window.go('home'); } catch (e) {}
  await new Promise(r => setTimeout(r, 400));
  const afterHome = read();
  try { window.go('success'); } catch (e) {}
  await new Promise(r => setTimeout(r, 400));
  const afterSuccess = read();
  try { window.go('myads'); } catch (e) {}
  await new Promise(r => setTimeout(r, 400));
  return { afterHome, afterSuccess, afterMyads: read() };
});
console.log(JSON.stringify(seq));
await b.close();
