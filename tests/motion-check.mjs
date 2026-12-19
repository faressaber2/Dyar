/* فحص نظام الحركة + تسجيل فيديو للتفاعلات */
import puppeteer from 'puppeteer-core';
import fs from 'fs';

const [url] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars'] });

async function open(dsf=1, reduced=false) {
  const p = await b.newPage();
  await p.setViewport({ width:390, height:844, deviceScaleFactor:dsf });
  if (reduced) await p.emulateMediaFeatures([{ name:'prefers-reduced-motion', value:'reduce' }]);
  await p.evaluateOnNewDocument(()=>{ try{ localStorage.clear(); localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'})); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now())); }catch(e){} });
  await p.setRequestInterception(true);
  p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
  await p.goto(url,{waitUntil:'networkidle2',timeout:90000});
  await new Promise(r=>setTimeout(r,4000));
  return p;
}

/* ١) القياسات */
const p = await open(1);
const metrics = await p.evaluate(()=>{
  const ind=document.querySelector('.nav-indicator');
  const card=document.querySelector('#home-featured-scroll > *') || document.querySelector('.listing-grid > *');
  const btn=document.querySelector('.nav-item');
  const scr=document.querySelector('.screen.active');
  const g=(el,prop)=>el?getComputedStyle(el)[prop]:null;
  return {
    indicator: ind? {transform:g(ind,'transform'), transition:g(ind,'transitionProperty')+' / '+g(ind,'transitionDuration')+' / '+g(ind,'transitionTimingFunction')} : null,
    cardAnim: card? {name:g(card,'animationName'), dur:g(card,'animationDuration'), ease:g(card,'animationTimingFunction'), delay:g(card,'animationDelay')} : null,
    navItemTransition: btn? g(btn,'transitionProperty')+' / '+g(btn,'transitionDuration'):null,
    screenAnim: scr? {name:g(scr,'animationName'), dur:g(scr,'animationDuration'), ease:g(scr,'animationTimingFunction')}:null,
    vars: ['--dur-1','--dur-2','--dur-3','--dur-screen'].map(v=>v+'='+getComputedStyle(document.documentElement).getPropertyValue(v).trim()),
  };
});
/* ٢) مفيش layout shift: مكان الكارت النهائي قبل وبعد الأنيميشن */
const shift = await p.evaluate(async ()=>{
  const c=document.querySelector('#home-featured-scroll > *');
  if(!c) return null;
  const a=c.getBoundingClientRect();
  await new Promise(r=>setTimeout(r,500));
  const z=c.getBoundingClientRect();
  return { before:[+a.x.toFixed(1),+a.y.toFixed(1),+a.width.toFixed(1),+a.height.toFixed(1)], after:[+z.x.toFixed(1),+z.y.toFixed(1),+z.width.toFixed(1),+z.height.toFixed(1)] };
});
await p.close();

/* ٣) تقليل الحركة */
const pr = await open(1, true);
const reduced = await pr.evaluate(()=>{
  const card=document.querySelector('#home-featured-scroll > *');
  const btn=document.querySelector('.nav-item');
  return { cardAnimDur: card?getComputedStyle(card).animationDuration:null, btnTransitionDur: btn?getComputedStyle(btn).transitionDuration:null };
});
await pr.close();

/* ٤) تسجيل فيديو */
const v = await open(1);
const framesDir = '/tmp/frames';
fs.rmSync(framesDir,{recursive:true,force:true}); fs.mkdirSync(framesDir,{recursive:true});
const cdp = await v.createCDPSession();
let n = 0;
cdp.on('Page.screencastFrame', async (f) => {
  try { fs.writeFileSync(`${framesDir}/f${String(++n).padStart(5,'0')}.jpg`, Buffer.from(f.data,'base64')); } catch(e){}
  try { await cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}); } catch(e){}
});
await v.addStyleTag({ content: `@font-face{font-family:'NCE';src:url('/emoji.woff2') format('woff2');font-display:block}\nbody, body *{font-family:'Cairo','NCE',sans-serif !important}` });
await cdp.send('Page.startScreencast',{format:'jpeg',quality:85,maxWidth:390,maxHeight:844,everyNthFrame:1});
const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
await wait(1200);
/* كارت → مودال */
const card = await v.$('#home-featured-scroll > *, .listing-grid > *');
if (card) { await card.click(); await wait(1400); }
const closeBtn = await v.$('.prop-modal-close, .prop-modal-overlay .close-btn');
if (closeBtn) { await closeBtn.click(); await wait(900); }
/* المساعد */
const fab = await v.$('#ai-fab'); if (fab) { await fab.click(); await wait(1500); }
const aiClose = await v.$('#ai-chat-close, #ai-panel-close, .ai-close'); if (aiClose) { await aiClose.click(); await wait(900); }
/* تابات */
for (const s of ['tourist','resident','account','home']) {
  const tab = await v.$(`.bottom-nav .nav-item[data-screen="${s}"]`);
  if (tab) { await tab.click(); await wait(1000); }
}
await cdp.send('Page.stopScreencast');
await wait(400);
const info = { frames:n, metrics, shift, reduced };
fs.writeFileSync('/tmp/motion.json', JSON.stringify(info,null,1));
console.log(JSON.stringify(info,null,1));
await b.close(); process.exit(0);
