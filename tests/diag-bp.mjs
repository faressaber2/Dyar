import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage'] });
const p = await b.newPage(); await p.setViewport({width:360,height:844,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'})); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now())); }catch(e){} });
await p.setRequestInterception(true);
p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
await p.goto(url,{waitUntil:'networkidle2',timeout:90000});
await new Promise(r=>setTimeout(r,4200));
await p.evaluate(()=>window.go('success'));
await new Promise(r=>setTimeout(r,1800));
const d = await p.evaluate(()=>{
  const s=document.querySelector('#s-success'); const a=document.querySelector('#s-success .bp-actions'); const w=document.querySelector('#s-success .bp-wrap');
  s.scrollTop = s.scrollHeight;
  const cs=getComputedStyle(a); const ws=getComputedStyle(w);
  const ar=a.getBoundingClientRect(); const sr=s.getBoundingClientRect();
  return { marginBottom:cs.marginBottom, wrapPB:ws.paddingBottom, scrollH:s.scrollHeight, clientH:s.clientHeight, scrollTop:s.scrollTop,
           actionsRect:[+ar.y.toFixed(1),+ar.bottom.toFixed(1)], panelBottom:+sr.bottom.toFixed(1) };
});
console.log(JSON.stringify(d));
await b.close(); process.exit(0);
