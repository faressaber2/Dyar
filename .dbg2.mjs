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
await new Promise(r=>setTimeout(r,2000));
await page.click('[data-screen="account"]');
await new Promise(r=>setTimeout(r,800));
const banner = await page.$('.profile-promo-banner');
console.log('banner?', !!banner);
await page.evaluate(()=>document.querySelector('.profile-promo-banner').click());
await new Promise(r=>setTimeout(r,1200));
console.log(JSON.stringify(await page.evaluate(()=>{
  const s=document.getElementById('s-register');
  const cs=s?getComputedStyle(s):null;
  return {cls:s.className, display:cs&&cs.display, opacity:cs&&cs.opacity, h:s&&s.getBoundingClientRect().height, kids:s?s.children.length:0, inner:(s?s.innerHTML.length:0)};
})));
await page.screenshot({path:'/downloads/shots/dbg-register.png'});
await browser.close();
