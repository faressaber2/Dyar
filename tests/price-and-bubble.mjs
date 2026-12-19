/* (١) نص السعر الحقيقي واتجاهه على الكارت والمودال (٢) مسح تصادم فقاعة المساعد على كل الشاشات */
import puppeteer from 'puppeteer-core';
const [url]=process.argv.slice(2);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=2','--font-render-hinting=none']});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.emulateMediaFeatures([{name:'prefers-reduced-motion', value:'no-preference'}]);
await p.evaluateOnNewDocument(()=>{ try{ localStorage.clear(); localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'})); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now())); }catch(e){} });
await p.setRequestInterception(true);
p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
await p.goto(url,{waitUntil:'networkidle2',timeout:90000});
await new Promise(r=>setTimeout(r,4500));
await p.addStyleTag({content:`@font-face{font-family:'NCE';src:url('/emoji.woff2') format('woff2');font-display:block}\nbody, body *{font-family:'Cairo','Cairo Fallback','NCE',sans-serif !important}`});

/* سعر الكارت */
const card = await p.evaluate(()=>{ const el=document.querySelector('#home-featured-scroll .hf-card .hf-price'); if(!el) return null; const s=getComputedStyle(el); return {text:JSON.stringify(el.textContent.trim()), dir:s.direction, unicodeBidi:s.unicodeBidi}; });
/* افتح المودال */
const cards=await p.$$('#home-featured-scroll .hf-card'); if(cards.length) await cards[0].click();
await new Promise(r=>setTimeout(r,1500));
const modal = await p.evaluate(()=>{
  const box=[...document.querySelectorAll('.prop-modal *')].find(e=>/السعر/.test(e.textContent||'') && e.children.length<3);
  const val=box? box.querySelector('div:nth-child(2)') : null;
  const s=val?getComputedStyle(val):null;
  const bubble=document.getElementById('ai-welcome-bubble');
  const br=bubble?bubble.getBoundingClientRect():null;
  const broker=[...document.querySelectorAll('.prop-modal *')].find(e=>/المعلن/.test(e.textContent||''));
  return { priceText: val? JSON.stringify(val.textContent.trim()) : null,
           priceDir: s? s.direction : null, unicodeBidi: s? s.unicodeBidi : null,
           bubbleVisible: bubble? getComputedStyle(bubble).display!=='none' : false,
           bubbleRect: br? [Math.round(br.x),Math.round(br.y),Math.round(br.width),Math.round(br.height)] : null };
});
await p.screenshot({path:'/downloads/modal-bubble.png'});
await p.evaluate(()=>{ const c=document.querySelector('.prop-modal-close'); if(c) c.click(); });
await new Promise(r=>setTimeout(r,600));

/* مسح الفقاعة على كل الشاشات */
const screens=['home','tourist','resident','myads','favs','account','add','register'];
const sweep=[];
for (const s of screens) {
  await p.evaluate((x)=>{ const btn=document.querySelector(`.bottom-nav .nav-item[data-screen="${x}"]`); if(btn) btn.click(); else if(window.go) window.go(x); }, s);
  await new Promise(r=>setTimeout(r,1800));
  sweep.push(await p.evaluate((name)=>{
    const bubble=document.getElementById('ai-welcome-bubble');
    if(!bubble || getComputedStyle(bubble).display==='none') return {screen:name, bubble:false};
    const b=bubble.getBoundingClientRect();
    const hit=(el)=>{const r=el.getBoundingClientRect(); return r.width>0&&r.height>0&&!(r.right<=b.left||r.left>=b.right||r.bottom<=b.top||r.top>=b.bottom);};
    const overlapped=[...document.querySelectorAll('.screen.active *')]
      .filter(el=>el.children.length===0 && (el.textContent||'').trim().length>1 && hit(el))
      .map(el=>(el.textContent||'').trim().slice(0,26)).slice(0,4);
    return {screen:name, bubble:true, overlapped};
  }, s));
}
console.log(JSON.stringify({card, modal, sweep}, null, 1));
await b.close(); process.exit(0);
