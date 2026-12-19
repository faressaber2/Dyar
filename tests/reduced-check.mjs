import puppeteer from 'puppeteer-core';
const [url]=process.argv.slice(2);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
const out=[];
for (const rm of [false,true]) {
  const p=await b.newPage(); await p.setViewport({width:390,height:844});
  if(rm) await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
  await p.evaluateOnNewDocument(()=>{localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'}));localStorage.setItem('diar_push_ask_n','3');localStorage.setItem('diar_push_ask_ts',String(Date.now()));});
  await p.setRequestInterception(true);
  p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
  await p.goto(url,{waitUntil:'networkidle2',timeout:90000}); await new Promise(r=>setTimeout(r,3500));
  out.push(await p.evaluate((rm)=>{
    const g=(sel,prop)=>{const e=document.querySelector(sel); return e?getComputedStyle(e)[prop]:null;};
    return {rm, navItem:g('.bottom-nav .nav-item','transitionDuration'), card:g('#home-featured-scroll > *','animationDuration'), screen:g('.screen.active','animationDuration'), indicator:g('.nav-indicator','transitionDuration')};
  }, rm));
  await p.close();
}
console.log(JSON.stringify(out));
await b.close(); process.exit(0);
