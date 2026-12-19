/* إثبات حالة السكيلتون: بنشيل كلاس التحميل عمدًا (الصورة بتكون متكاشة من الكارت قبل كده) */
import puppeteer from 'puppeteer-core';
const [url]=process.argv.slice(2);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=2','--font-render-hinting=none']});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.emulateMediaFeatures([{name:'prefers-reduced-motion', value:'no-preference'}]);
await p.evaluateOnNewDocument(()=>{ try{ localStorage.clear(); localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'})); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now())); }catch(e){} });
await p.setRequestInterception(true);
p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
await p.goto(url,{waitUntil:'networkidle2',timeout:90000});
await new Promise(r=>setTimeout(r,4000));
await p.addStyleTag({content:`@font-face{font-family:'NCE';src:url('/emoji.woff2') format('woff2');font-display:block}\nbody, body *{font-family:'Cairo','Cairo Fallback','NCE',sans-serif !important}`});
const cards=await p.$$('#home-featured-scroll .hf-card');
if(cards.length) await cards[0].click();
await new Promise(r=>setTimeout(r,1200));
/* الحالة الافتراضية: الصورة محمّلة */
const loaded = await p.evaluate(()=>{ const i=document.querySelector('.pm-img'); return {opacity:getComputedStyle(i).opacity, loaded:i.classList.contains('pm-img-loaded')}; });
/* نرجّع حالة «قبل التحميل» */
await p.evaluate(()=>{ document.querySelectorAll('.pm-img').forEach(i=>i.classList.remove('pm-img-loaded')); });
await new Promise(r=>setTimeout(r,250));
const skeleton = await p.evaluate(()=>{ const s=document.querySelector('.modal-slide'); const i=document.querySelector('.pm-img'); const cs=getComputedStyle(s); return {anim:cs.animationName, dur:cs.animationDuration, bg:cs.backgroundImage.slice(0,50), imgOpacity:getComputedStyle(i).opacity}; });
await p.screenshot({path:'/downloads/modal-skeleton-state.png'});
/* نرجّع التحميل ونقيس الـfade */
await p.evaluate(()=>{ document.querySelectorAll('.pm-img').forEach(i=>i.classList.add('pm-img-loaded')); });
await new Promise(r=>setTimeout(r,60));
const fading = await p.evaluate(()=>getComputedStyle(document.querySelector('.pm-img')).opacity);
await new Promise(r=>setTimeout(r,600));
const done = await p.evaluate(()=>{ const s=document.querySelector('.modal-slide'); return {imgOpacity:getComputedStyle(document.querySelector('.pm-img')).opacity, anim:getComputedStyle(s).animationName}; });
await p.screenshot({path:'/downloads/modal-skeleton-done.png'});
console.log(JSON.stringify({loaded, skeleton, fadingAt60ms:fading, done}));
await b.close(); process.exit(0);
