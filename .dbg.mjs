import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:true, args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars','--lang=ar-EG']});
const page = await browser.newPage();
await page.setViewport({width:430,height:900,deviceScaleFactor:2});
await page.evaluateOnNewDocument(() => {
  localStorage.setItem('fares_current_user', JSON.stringify({phone:'01012345678'}));
  localStorage.setItem('fares_broker_profile', JSON.stringify({name:'أحمد محمد',phone:'01012345678',accountType:'سمسار',linkedPhone:'01012345678',photo:'',verified:false}));
  localStorage.setItem('fares_db_cache', JSON.stringify({pending:[],approved:[]}));
});
await page.goto('http://localhost:4180/', {waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,1500));
console.log(JSON.stringify(await page.evaluate(()=>({
  nav:[...document.querySelectorAll('.nav-item')].map(b=>b.getAttribute('data-screen')),
  screens:[...document.querySelectorAll('.screen')].map(s=>s.id+':'+s.className),
  otp:(document.getElementById('otp-overlay')||{}).style?.display,
}))));
await page.click('[data-screen="add"]');
await new Promise(r=>setTimeout(r,1200));
console.log(JSON.stringify(await page.evaluate(()=>({
  screens:[...document.querySelectorAll('.screen')].map(s=>s.id+':'+s.className),
  otp:(document.getElementById('otp-overlay')||{}).style?.display,
  ownerRect:JSON.parse(JSON.stringify((document.getElementById('owner-name')||{getBoundingClientRect:()=>({})}).getBoundingClientRect())),
}))));
await page.screenshot({path:'/downloads/shots/dbg-add.png'});
await browser.close();
