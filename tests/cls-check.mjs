/* CLS: قياس متكرر + مصادر الانزياح */
import puppeteer from 'puppeteer-core';
const [url, runs] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars'] });
const out=[];
for (let i=0;i<Number(runs||2);i++){
  const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:1});
  await p.evaluateOnNewDocument(()=>{ try{ localStorage.clear(); localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'})); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now())); }catch(e){} });
  await p.setRequestInterception(true);
  p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
  const cdp=await p.createCDPSession(); await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1.6*1024*1024/8,uploadThroughput:750*1024/8});
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  await p.evaluateOnNewDocument(()=>{ window.__cls=0; window.__src=[]; new PerformanceObserver(l=>{ for(const e of l.getEntries()){ if(e.hadRecentInput) continue; window.__cls+=e.value; if(e.sources) e.sources.forEach(s=>window.__src.push({sel:(s.node&&s.node.nodeName||'?')+'.'+((s.node&&s.node.className)||'').toString().slice(0,30), prev:[s.previousRect.x,s.previousRect.y], cur:[s.currentRect.x,s.currentRect.y]})); } }).observe({type:'layout-shift',buffered:true}); });
  await p.goto(url,{waitUntil:'domcontentloaded',timeout:120000});
  await p.waitForFunction(()=>document.body.innerText.trim().length>200,{timeout:60000}).catch(()=>{});
  await new Promise(r=>setTimeout(r,4000));
  out.push(await p.evaluate(()=>({cls:+window.__cls.toFixed(4), src:window.__src.slice(0,6), navH:(()=>{const n=document.querySelector('.bottom-nav'); return n?Math.round(n.getBoundingClientRect().height):null})()})));
  await p.close();
}
console.log(JSON.stringify(out,null,1));
await b.close(); process.exit(0);
