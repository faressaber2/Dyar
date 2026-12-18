import puppeteer from 'puppeteer-core';
const url = process.argv[2];
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844 });
await page.setRequestInterception(true);
page.on('request', (r) => { const u = r.url(); if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) return r.abort(); r.continue(); });
await page.evaluateOnNewDocument(() => {
  localStorage.clear();
  sessionStorage.clear();
  localStorage.setItem('diar_push_ask_n', '3');
  localStorage.setItem('diar_push_ask_ts', String(Date.now()));
  localStorage.setItem('fares_favs', JSON.stringify(['keep-me']));
  localStorage.setItem('fares_users_cache', JSON.stringify([{ phone: '01012345678', blocked: false }]));
  localStorage.setItem('fares_saved_phones', JSON.stringify(['01012345678']));
  localStorage.setItem('fares_favs_01111111111', JSON.stringify(['old-user-fav']));
  localStorage.setItem('fares_recently_viewed_01111111111', JSON.stringify(['old-rv']));
  sessionStorage.setItem('fares_prev_user', '01111111111');
});
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise((r) => setTimeout(r, 3000));
const before = await page.evaluate(() => ({
  favs: localStorage.getItem('fares_favs'),
  prevFavs: localStorage.getItem('fares_favs_01111111111'),
  prevRv: localStorage.getItem('fares_recently_viewed_01111111111'),
  prevUser: sessionStorage.getItem('fares_prev_user'),
}));
const after = await page.evaluate(async () => {
  const ph = document.getElementById('otp-phone');
  const pw = document.getElementById('otp-password');
  if (ph) ph.value = '01000000001';
  if (pw) pw.value = '123456';
  const t = typeof window.loginWithPhone;
  if (t === 'function') window.loginWithPhone();
  await new Promise((r) => setTimeout(r, 3000));
  return {
    favs: localStorage.getItem('fares_favs'),
    prevFavs: localStorage.getItem('fares_favs_01111111111'),
    prevRv: localStorage.getItem('fares_recently_viewed_01111111111'),
    prevUser: sessionStorage.getItem('fares_prev_user'),
    cur: localStorage.getItem('fares_current_user'),
    toast: (document.querySelector('.toast, #toast') || {}).textContent || null,
  };
});
console.log(JSON.stringify({ before, after }, null, 1));
await b.close();
