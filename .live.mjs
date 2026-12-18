import puppeteer from 'puppeteer-core';
const out = process.argv[2] || '/downloads/shots/live-account.png';
const step = process.argv[3] || 'account';
const browser = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:true, args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
const page = await browser.newPage();
await page.setViewport({width:430,height:1600,deviceScaleFactor:2});
const logs=[]; page.on('console',m=>logs.push(m.type()+': '+m.text())); page.on('pageerror',e=>logs.push('pageerror: '+e.message));
await page.goto('https://dyarapp.vercel.app/', {waitUntil:'networkidle2', timeout:60000});
await new Promise(r=>setTimeout(r,2500));
console.log('initial', JSON.stringify(await page.evaluate(()=>({
  otp:(document.getElementById('otp-overlay')||{}).style?.display,
  nav:[...document.querySelectorAll('.nav-item')].map(b=>b.textContent.trim()),
}))));
await page.evaluate(()=>{
  const ov=document.getElementById('otp-overlay'); if(ov) ov.style.display='flex';
  const p=document.getElementById('otp-phone'); if(p) p.value='01012345678';
  const pw=document.getElementById('otp-password'); if(pw) pw.value='1234';
});
await new Promise(r=>setTimeout(r,300));
await page.evaluate(()=>{ const b=[...document.querySelectorAll('#otp-overlay button')].find(x=>/دخول/.test(x.textContent)); if(b) b.click(); });
await new Promise(r=>setTimeout(r,4000));
console.log('after login', JSON.stringify(await page.evaluate(()=>({
  otp:(document.getElementById('otp-overlay')||{}).style?.display,
  user:localStorage.getItem('fares_current_user'),
  nav:[...document.querySelectorAll('.nav-item')].map(b=>b.textContent.trim()),
}))));
if (step === 'broker-account') {
  await page.evaluate(()=>localStorage.setItem('fares_broker_profile', JSON.stringify({name:'أحمد محمد',phone:'01012345678',accountType:'سمسار',linkedPhone:'01012345678',photo:'',verified:false})));
  await page.reload({waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,3000));
}
await page.evaluate(()=>{ const b=[...document.querySelectorAll('.nav-item')].find(x=>/حسابي/.test(x.textContent)); if(b) b.click(); });
await new Promise(r=>setTimeout(r,2000));
if (step === 'register') {
  await page.evaluate(()=>{ const b=document.querySelector('.profile-promo-banner'); if(b) b.click(); });
  await new Promise(r=>setTimeout(r,1500));
}
await page.screenshot({path:out, fullPage:true});
console.log('shot', out);
console.log(JSON.stringify(await page.evaluate(()=>[...document.querySelectorAll('.screen')].filter(s=>s.classList.contains('active')).map(s=>s.id))));
console.log(logs.slice(-8).join('\n'));
await browser.close();
