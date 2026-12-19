/* فتح مودال العقار بضغط كارت حقيقي — سكيلتون الصورة والـfade */
import puppeteer from 'puppeteer-core';
const [url]=process.argv.slice(2);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=2','--font-render-hinting=none']});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.clear(); localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'})); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now())); }catch(e){} });
await p.setRequestInterception(true);
p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
const cdp=await p.createCDPSession(); await cdp.send('Network.enable');
await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:300,downloadThroughput:300*1024/8,uploadThroughput:300*1024/8});
await p.goto(url,{waitUntil:'networkidle2',timeout:120000});
await new Promise(r=>setTimeout(r,4000));
await p.addStyleTag({content:`@font-face{font-family:'NCE';src:url('/emoji.woff2') format('woff2');font-display:block}\nbody, body *{font-family:'Cairo','Cairo Fallback','NCE',sans-serif !important}`});
const cards = await p.$$('#home-featured-scroll .hf-card');
let opened = false;
if (cards.length) { await cards[0].click(); opened = true; }
await new Promise(r=>setTimeout(r,600));
const during = await p.evaluate(()=>{
  const overlay=document.querySelector('.prop-modal-overlay');
  const slide=document.querySelector('.modal-slide'); const img=document.querySelector('.pm-img');
  return { overlayOpen: overlay? overlay.classList.contains('open') : null,
    slides: document.querySelectorAll('.modal-slide').length,
    shimmer: slide? getComputedStyle(slide).animationName : null,
    imgOpacity: img? getComputedStyle(img).opacity : null,
    loaded: img? img.classList.contains('pm-img-loaded') : null };
});
await p.screenshot({path:'/downloads/modal-real-open.png'});
await new Promise(r=>setTimeout(r,4000));
const after = await p.evaluate(()=>{ const img=document.querySelector('.pm-img'); const slide=document.querySelector('.modal-slide'); return { imgOpacity: img?getComputedStyle(img).opacity:null, loaded: img?img.classList.contains('pm-img-loaded'):null, natural: img?img.naturalWidth:0, shimmer: slide?getComputedStyle(slide).animationName:null }; });
await p.screenshot({path:'/downloads/modal-real-loaded.png'});
console.log(JSON.stringify({opened, cards:cards.length, during, after}));
await b.close(); process.exit(0);
