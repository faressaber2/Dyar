/* سكيلتون صورة مودال العقار — إعلان مزروع فيه صورة خارجية + شبكة مبطّأة */
import puppeteer from 'puppeteer-core';
const [url]=process.argv.slice(2);
const AD = { id:'x1', propType:'apt', region:'مطروح', price:1200, dealType:'rent', rentType:'يومي',
  photos:['https://picsum.photos/800/600?random=1'], phone:'01012345678', featured:false, status:'approved',
  title:'شقة على البحر', createdAt:new Date().toISOString(), adCode:'X1' };
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=2']});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.evaluateOnNewDocument((ad)=>{ try{
  localStorage.clear();
  localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'}));
  localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now()));
  localStorage.setItem('fares_db_cache', JSON.stringify({pending:[], approved:[ad]}));
}catch(e){} }, AD);
await p.setRequestInterception(true);
p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
const cdp=await p.createCDPSession(); await cdp.send('Network.enable');
await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:300,downloadThroughput:200*1024/8,uploadThroughput:200*1024/8});
await p.goto(url,{waitUntil:'networkidle2',timeout:120000});
await new Promise(r=>setTimeout(r,3000));
await p.evaluate(()=>window.openPropModal('x1'));
await new Promise(r=>setTimeout(r,700));
const during = await p.evaluate(()=>{
  const slide=document.querySelector('.modal-slide'); const img=document.querySelector('.pm-img');
  const s=slide?getComputedStyle(slide):null; const ir=img?img.getBoundingClientRect():null;
  return {slide: slide? [Math.round(slide.getBoundingClientRect().width), Math.round(slide.getBoundingClientRect().height)] : null,
          shimmer: s? s.animationName+' '+s.animationDuration : null,
          imgOpacity: img?getComputedStyle(img).opacity:null,
          loaded: img? img.classList.contains('pm-img-loaded'):null};
});
await p.screenshot({path:'/downloads/modal-skeleton.png'});
await p.waitForFunction(()=>{const i=document.querySelector('.pm-img'); return i && i.classList.contains('pm-img-loaded') && i.naturalWidth>0;},{timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,800));
const after = await p.evaluate(()=>{ const slide=document.querySelector('.modal-slide'); const img=document.querySelector('.pm-img'); return {shimmer:slide?getComputedStyle(slide).animationName:null, imgOpacity:img?getComputedStyle(img).opacity:null, natural:img?img.naturalWidth:0}; });
await p.screenshot({path:'/downloads/modal-loaded.png'});
console.log(JSON.stringify({during, after}));
await b.close(); process.exit(0);
