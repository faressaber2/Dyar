/* الفقاعة مخفية والمودال مفتوح */
import puppeteer from 'puppeteer-core';
const [url]=process.argv.slice(2);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=2','--font-render-hinting=none']});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.clear(); localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'})); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now())); }catch(e){} });
await p.setRequestInterception(true);
p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
await p.goto(url,{waitUntil:'networkidle2',timeout:90000});
await new Promise(r=>setTimeout(r,3500));
await p.addStyleTag({content:`@font-face{font-family:'NCE';src:url('/emoji.woff2') format('woff2');font-display:block}\nbody, body *{font-family:'Cairo','Cairo Fallback','NCE',sans-serif !important}`});
const before = await p.evaluate(()=>{ const b=document.getElementById('ai-welcome-bubble'); return {display:getComputedStyle(b).display}; });
await p.evaluate(()=>{ const c=document.querySelector('#home-featured-scroll .hf-card'); if(c) c.click(); });
await new Promise(r=>setTimeout(r,1200));
const during = await p.evaluate(()=>{
  const b=document.getElementById('ai-welcome-bubble');
  const overlay=document.querySelector('.prop-modal-overlay');
  const broker=[...document.querySelectorAll('.prop-modal *')].find(e=>/01\d{9}/.test(e.textContent||''));
  const r=broker?broker.getBoundingClientRect():null;
  const bb=b.getBoundingClientRect();
  return { bubbleDisplay:getComputedStyle(b).display, modalOpen: overlay?overlay.classList.contains('open'):null,
           brokerNumberVisible: !!broker, bubbleOverlapsBroker: broker? !(r.bottom<=bb.top||r.top>=bb.bottom||r.right<=bb.left||r.left>=bb.right) : null };
});
await p.screenshot({path:'/downloads/modal-no-bubble.png'});
console.log(JSON.stringify({before, during}));
await b.close(); process.exit(0);
