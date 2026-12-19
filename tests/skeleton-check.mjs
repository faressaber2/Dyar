/* سكيلتون: لقطة أثناء التحميل + مقارنة مقاس السكيلتون بالعنصر الحقيقي */
import puppeteer from 'puppeteer-core';
const [url]=process.argv.slice(2);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=2','--font-render-hinting=none']});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.clear(); localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'})); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now())); }catch(e){} });
await p.setRequestInterception(true);
p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
const cdp=await p.createCDPSession(); await cdp.send('Network.enable');
await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1.6*1024*1024/8,uploadThroughput:750*1024/8});
await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
await p.goto(url,{waitUntil:'domcontentloaded',timeout:120000});
/* استنى السكيلتون يظهر */
const sk = await p.waitForSelector('.sk-hf',{timeout:60000}).then(async el=>{
  const r=await el.evaluate(e=>{const b=e.getBoundingClientRect();return {w:+b.width.toFixed(1),h:+b.height.toFixed(1)}});
  return r;
}).catch(()=>null);
await p.addStyleTag({content:`@font-face{font-family:'NCE';src:url('/emoji.woff2') format('woff2');font-display:block}\nbody, body *{font-family:'Cairo','NCE',sans-serif !important}`});
await p.screenshot({path:'/downloads/skeleton-home.png'});
/* استنى البيانات */
await p.waitForFunction(()=>!document.querySelector('.sk-hf'),{timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,1500));
const real = await p.evaluate(()=>{ const c=document.querySelector('.hf-card'); if(!c) return null; const b=c.getBoundingClientRect(); return {w:+b.width.toFixed(1),h:+b.height.toFixed(1)}; });
await p.screenshot({path:'/downloads/home-loaded.png'});
console.log(JSON.stringify({skeleton:sk, realCard:real, match: sk&&real? (Math.abs(sk.w-real.w)<1.5 && Math.abs(sk.h-real.h)<1.5) : null}));
await b.close(); process.exit(0);
