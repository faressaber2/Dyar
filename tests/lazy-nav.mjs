/* تأكيد إن الشاشات الكسولة بتترسم بعد التنقل */
import puppeteer from 'puppeteer-core';
const [url]=process.argv.slice(2);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
const p=await b.newPage(); await p.setViewport({width:390,height:844});
const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,100)));
await p.evaluateOnNewDocument(()=>{ try{ localStorage.clear(); localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'})); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now())); }catch(e){} });
await p.setRequestInterception(true);
p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
await p.goto(url,{waitUntil:'networkidle2',timeout:90000});
await new Promise(r=>setTimeout(r,3500));
const out={};
for (const s of ['tourist','resident','myads','favs','account','add','home']) {
  await p.evaluate((x)=>window.go ? window.go(x) : null, s).catch(()=>{});
  if (s==='home') { await p.evaluate(()=>{ const b=document.querySelector('.bottom-nav .nav-item[data-screen="home"]'); if(b) b.click(); }); }
  await new Promise(r=>setTimeout(r,1200));
  out[s]=await p.evaluate(()=>{ const el=document.querySelector('.screen.active'); return {id:el?el.id:null, len:el?el.innerText.trim().length:0}; });
}
console.log(JSON.stringify({out, errs:errs.slice(0,4)}));
await b.close(); process.exit(0);
