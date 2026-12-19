/* هل الإيموجي مشكلة خط في اللقطة؟ وهل التوست مؤقت؟ */
import puppeteer from 'puppeteer-core';
const [url]=process.argv.slice(2);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=2','--font-render-hinting=none']});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.clear(); localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'})); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now())); }catch(e){} });
await p.setRequestInterception(true);
p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
await p.goto(url,{waitUntil:'domcontentloaded',timeout:90000});
await new Promise(r=>setTimeout(r,3000));
const toastEarly = await p.evaluate(()=>{ const t=document.querySelector('.toast'); if(!t) return null; const s=getComputedStyle(t); return {text:t.textContent.trim().slice(0,40), display:s.display, opacity:s.opacity, transform:s.transform}; });
await new Promise(r=>setTimeout(r,4500));
const toastLate = await p.evaluate(()=>{ const t=document.querySelector('.toast'); if(!t) return null; const s=getComputedStyle(t); return {text:t.textContent.trim().slice(0,40), display:s.display, opacity:s.opacity}; });
/* الإيموجي: هل فيه خط إيموجي متاح أصلًا في المتصفح؟ */
const fontInfo = await p.evaluate(()=>{
  const el=[...document.querySelectorAll('#s-home *')].find(e=>/⛱️|🏡|❤️|👤/.test(e.textContent||''));
  return { chain: el?getComputedStyle(el).fontFamily:null,
           emojiSupported: (()=>{ const c=document.createElement('canvas').getContext('2d'); c.font='16px sans-serif'; const w1=c.measureText('🏡').width; c.font='16px "NoSuchFont"'; const w2=c.measureText('🏡').width; return {w1,w2}; })() };
});
await p.addStyleTag({content:`@font-face{font-family:'NCE';src:url('/emoji.woff2') format('woff2');font-display:block}\nbody, body *{font-family:'Cairo','Cairo Fallback','NCE',sans-serif !important}`});
await new Promise(r=>setTimeout(r,600));
await p.screenshot({path:'/downloads/boot-after-emoji.png'});
console.log(JSON.stringify({toastEarly, toastLate, fontInfo}, null, 1));
await b.close(); process.exit(0);
