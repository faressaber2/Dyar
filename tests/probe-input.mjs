import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{localStorage.clear();localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678',isAdmin:false}));localStorage.setItem('diar_push_ask_n','3');});
await p.goto('http://localhost:4186/',{waitUntil:'networkidle2',timeout:60000});
await new Promise(r=>setTimeout(r,2500));
await p.evaluate(()=>{try{window.go('register')}catch(e){}});
await new Promise(r=>setTimeout(r,1500));
console.log(JSON.stringify(await p.evaluate(()=>{
 const el=document.getElementById('reg-name'); const cs=getComputedStyle(el);
 return {cls:el.className, bd:cs.borderTopWidth+' '+cs.borderTopColor, bg:cs.backgroundColor, h:el.getBoundingClientRect().height, pad:cs.padding, lh:cs.lineHeight, fs:cs.fontSize, ff:cs.fontFamily, box:cs.boxSizing};
})));
await b.close();
