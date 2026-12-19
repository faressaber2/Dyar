import puppeteer from 'puppeteer-core';
const [url, prefix] = process.argv.slice(2);
const nav = "document.querySelectorAll('[id^=native-splash],#otp-overlay').forEach(function(e){e.style.display='none';});document.getElementById('admin-overlay').classList.remove('hidden');document.getElementById('admin-login-sec').style.display='none';document.getElementById('admin-content').classList.remove('hidden');var b=document.querySelector('.atab[onclick*=subadmins]');if(b)b.click();setTimeout(function(){try{window._doRenderSubAdmins([{phone:'01011112222',permissions:['all'],createdAt:'1/1/2026'},{phone:'01033334444',permissions:['ads_approve','users_manage'],createdAt:'2/1/2026'}]);}catch(e){}},4200);";
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=2','--font-render-hinting=none'] });
const page = await b.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await page.setRequestInterception(true);
page.on('request', (r) => { const u = r.url(); if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) return r.abort(); r.continue(); });
await page.evaluateOnNewDocument(() => {
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678', isAdmin: true }));
  localStorage.setItem('diar_push_ask_n', '3');
  localStorage.setItem('diar_push_ask_ts', String(Date.now()));
  localStorage.setItem('diyar_sub_admins', JSON.stringify([
    { phone: '01011112222', password: 'x', permissions: ['all'], createdAt: '1/1/2026' },
    { phone: '01033334444', password: 'x', permissions: ['ads_approve', 'users_manage'], createdAt: '2/1/2026' },
  ]));
});
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise(r => setTimeout(r, 3000));
await page.addStyleTag({ content: '*,*::before,*::after{animation-duration:0s !important;animation-delay:0s !important;transition:none !important}' });
await page.evaluate((e) => { try { (0, eval)(e); } catch (err) {} }, nav);
await page.addStyleTag({ content: '#ai-fab,#ai-welcome-bubble,#ai-chat-panel{display:none !important}' });
await new Promise(r => setTimeout(r, 6000));
await page.evaluate(() => { const bar = document.getElementById('admin-tabs-bar'); if (bar) bar.scrollLeft = 0; window.scrollTo(0,0); });
await new Promise(r => setTimeout(r, 400));
const out = await page.evaluate(() => {
  const root = document.getElementById('subadmins-content');
  if (!root) return null;
  const walk = (e, path, acc) => {
    const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
    acc.push({ p: path, tag: e.tagName.toLowerCase(), w: +r.width.toFixed(1), h: +r.height.toFixed(1), x: +r.x.toFixed(1),
      bg: cs.backgroundImage.slice(0,60), bgc: cs.backgroundColor, br: cs.borderRadius, fs: cs.fontSize, fw: cs.fontWeight,
      color: cs.color, pad: cs.padding, txt: e.children.length === 0 ? (e.textContent||'').trim().slice(0,40) : undefined });
    [...e.children].forEach((c, i) => walk(c, path + '/' + i, acc));
    return acc;
  };
  return { h: Math.round(root.getBoundingClientRect().height), nodes: walk(root, '0', []) };
});
await page.screenshot({ path: `tests/shots/${prefix}-subadmins.png` });
console.log(JSON.stringify(out));
await b.close();
