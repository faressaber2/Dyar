import puppeteer from 'puppeteer-core';
const [url]=process.argv.slice(2);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=3','--font-render-hinting=none']});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:3});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.clear(); localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'})); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now())); }catch(e){} });
await p.setRequestInterception(true);
p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
await p.goto(url,{waitUntil:'networkidle2',timeout:90000});
await new Promise(r=>setTimeout(r,4500));
await p.addStyleTag({content:`@font-face{font-family:'NCE';src:url('/emoji.woff2') format('woff2');font-display:block}\nbody, body *{font-family:'Cairo','Cairo Fallback','NCE',sans-serif !important}`});
/* اضغط الكارت اللي فيه «مارينا» */
const clicked = await p.evaluate(()=>{
  const c=[...document.querySelectorAll('#home-featured-scroll .hf-card')].find(x=>/مارينا/.test(x.textContent||''));
  if(!c) return false; c.click(); return true;
});
await new Promise(r=>setTimeout(r,1500));
const info = await p.evaluate(()=>{
  const el=document.querySelector('.prop-modal-price');
  const ad=(()=>{ try { const db=JSON.parse(localStorage.getItem('fares_db_cache')||'{}'); return (db.approved||[]).find(a=>/مارينا/.test(JSON.stringify(a)))||null; } catch(e){ return null; } })();
  const r=el?el.getBoundingClientRect():null;
  return { clicked:true, priceText: el?el.textContent.trim():null, codes: el?[...el.textContent.trim()].map(c=>c.codePointAt(0)):null,
           adPrice: ad? ad.price : null, adName: ad? (ad.region||'') : null,
           rect: r?[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]:null };
});
if (info.rect) await p.screenshot({path:'/downloads/price-marina.png', clip:{x:Math.max(0,info.rect[0]-14), y:Math.max(0,info.rect[1]-30), width:Math.min(390,info.rect[2]+40), height:info.rect[3]+60}});
console.log(JSON.stringify(info));
await b.close(); process.exit(0);
