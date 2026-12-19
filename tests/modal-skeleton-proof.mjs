/* إثبات سكيلتون صورة المودال: بنأخّر طلبات الصور ٢.٥ ثانية عمدًا */
import puppeteer from 'puppeteer-core';
const [url]=process.argv.slice(2);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=2','--font-render-hinting=none']});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.emulateMediaFeatures([{name:'prefers-reduced-motion', value:'no-preference'}]);
await p.setCacheEnabled(false);
await p.evaluateOnNewDocument(()=>{ try{ localStorage.clear(); localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'})); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now())); }catch(e){} });
await p.setRequestInterception(true);
p.on('request',async (r)=>{
  const u=r.url();
  if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort();
  if(/(res\.cloudinary\.com|images\.unsplash\.com|\.(jpg|jpeg|png|webp)(\?|$))/i.test(u) && !/emoji\.woff2/.test(u) && !/icon-192|favicon/.test(u)) {
    await new Promise(res=>setTimeout(res,2500));   /* تأخير مقصود */
  }
  r.continue();
});
await p.goto(url,{waitUntil:'domcontentloaded',timeout:120000});
await new Promise(r=>setTimeout(r,6000));
await p.addStyleTag({content:`@font-face{font-family:'NCE';src:url('/emoji.woff2') format('woff2');font-display:block}\nbody, body *{font-family:'Cairo','Cairo Fallback','NCE',sans-serif !important}`});
const cards = await p.$$('#home-featured-scroll .hf-card');
if (cards.length) await cards[0].click();
await new Promise(r=>setTimeout(r,350));
const during = await p.evaluate(()=>{
  const slide=document.querySelector('.modal-slide'); const img=document.querySelector('.pm-img');
  const s=slide?getComputedStyle(slide):null;
  return { shimmer: s?s.animationName+' '+s.animationDuration:null, slideBg: s?s.backgroundImage.slice(0,40):null,
           imgOpacity: img?getComputedStyle(img).opacity:null, loaded: img?img.classList.contains('pm-img-loaded'):null };
});
await p.screenshot({path:'/downloads/modal-skeleton-proof.png'});
await new Promise(r=>setTimeout(r,4000));
const after = await p.evaluate(()=>{ const img=document.querySelector('.pm-img'); const slide=document.querySelector('.modal-slide'); return { imgOpacity: img?getComputedStyle(img).opacity:null, loaded: img?img.classList.contains('pm-img-loaded'):null, natural: img?img.naturalWidth:0, shimmer: slide?getComputedStyle(slide).animationName:null }; });
await p.screenshot({path:'/downloads/modal-skeleton-loaded.png'});
console.log(JSON.stringify({during, after}));
await b.close(); process.exit(0);
