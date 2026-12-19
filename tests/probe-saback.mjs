import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844 });
await page.setRequestInterception(true);
page.on('request', (r) => { const u = r.url(); if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) return r.abort(); r.continue(); });
await page.evaluateOnNewDocument(() => {
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01099998888', isAdmin: true, isSubAdmin: true, adminPermissions: ['all'] }));
  localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts', String(Date.now()));
});
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise(r => setTimeout(r, 3500));
const out = await page.evaluate(async () => {
  document.querySelectorAll('[id^=native-splash],#otp-overlay').forEach((e) => { e.style.display = 'none'; });
  const ov = document.getElementById('admin-overlay'); if (ov) { ov.style.display = 'flex'; ov.classList.remove('hidden'); }
  const l = document.getElementById('admin-login-sec'); if (l) l.style.display = 'none';
  const c = document.getElementById('admin-content'); if (c) c.style.display = 'block';
  /* افتح تاب فرعي زي ما لوحة الأدمن الفرعي بتعمل */
  if (typeof window._saOpenTab === 'function') window._saOpenTab('ads');
  await new Promise((r) => setTimeout(r, 900));
  const back = document.getElementById('sa-back-btn');
  const br = back ? back.getBoundingClientRect() : null;
  const backInfo = back ? { text: back.textContent.trim(), h: Math.round(br.height), w: Math.round(br.width), y: Math.round(br.y), bg: getComputedStyle(back).backgroundColor } : null;
  /* اضغط الرجوع → renderSubAdminHome → بطاقة المساعد */
  if (back) back.click();
  await new Promise((r) => setTimeout(r, 700));
  const card = document.querySelector('.sa-ai-card');
  const sub = document.querySelector('.sa-ai-sub');
  const cr = card ? card.getBoundingClientRect() : null;
  return {
    backInfo,
    aiCard: card ? { sub: sub ? sub.textContent.trim() : null, h: Math.round(cr.height), w: Math.round(cr.width), y: Math.round(cr.y) } : null,
  };
});
console.log(JSON.stringify(out));
await b.close();
