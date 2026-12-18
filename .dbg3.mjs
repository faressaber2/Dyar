import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:true, args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
const page = await browser.newPage();
await page.setViewport({width:430,height:900,deviceScaleFactor:1});
await page.evaluateOnNewDocument(() => {
  localStorage.setItem('fares_current_user', JSON.stringify({phone:'01012345678'}));
  localStorage.removeItem('fares_broker_profile');
  localStorage.setItem('fares_db_cache', JSON.stringify({pending:[],approved:[]}));
});
await page.goto('http://localhost:4180/', {waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,1500));
const probe = () => page.evaluate(()=>{
  const out={};
  ['s-home','s-account','s-register'].forEach(id=>{
    const e=document.getElementById(id); if(!e) return;
    const cs=getComputedStyle(e);
    out[id]={cls:e.className, opacity:cs.opacity, display:cs.display, anims:e.getAnimations().map(a=>a.animationName+':'+a.playState)};
  });
  return out;
});
console.log('initial', JSON.stringify(await probe()));
await page.click('[data-screen="account"]');
await new Promise(r=>setTimeout(r,1000));
console.log('account', JSON.stringify(await probe()));
await page.evaluate(()=>document.querySelector('.profile-promo-banner').click());
for (const ms of [300,1000,2500]) {
  await new Promise(r=>setTimeout(r,ms));
  console.log('after+'+ms, JSON.stringify(await probe()));
}
await browser.close();
