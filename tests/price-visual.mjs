import puppeteer from 'puppeteer-core';
const [url]=process.argv.slice(2);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=3','--font-render-hinting=none']});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:3});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.clear(); localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'})); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now())); }catch(e){} });
await p.setRequestInterception(true);
p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
await p.goto(url,{waitUntil:'networkidle2',timeout:90000});
await new Promise(r=>setTimeout(r,4000));
await p.addStyleTag({content:`@font-face{font-family:'NCE';src:url('/emoji.woff2') format('woff2');font-display:block}\nbody, body *{font-family:'Cairo','Cairo Fallback','NCE',sans-serif !important}`});
const cards=await p.$$('#home-featured-scroll .hf-card'); if(cards.length) await cards[0].click();
await new Promise(r=>setTimeout(r,1500));
const info = await p.evaluate(()=>{
  const el=document.querySelector('.prop-modal-price');
  if(!el) return null;
  const r=el.getBoundingClientRect(); const s=getComputedStyle(el);
  /* ترتيب الحروف فعليًا على الشاشة */
  const range=document.createRange(); range.selectNodeContents(el);
  const rects=[...range.getClientRects()].map(x=>Math.round(x.x));
  return {text:el.textContent.trim(), dir:s.direction, unicodeBidi:s.unicodeBidi, rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)], glyphRectsX:rects.slice(0,6), box:[Math.round(r.x)-10, Math.round(r.y)-26, Math.round(r.width)+24, Math.round(r.height)+40]};
});
if (info) await p.screenshot({path:'/downloads/price-box.png', clip:{x:Math.max(0,info.box[0]), y:Math.max(0,info.box[1]), width:Math.min(390-info.box[0], info.box[2]), height:info.box[3]}});
console.log(JSON.stringify(info));
await b.close(); process.exit(0);
