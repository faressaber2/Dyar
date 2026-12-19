import puppeteer from 'puppeteer-core';
const [url]=process.argv.slice(2);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
const p=await b.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.clear(); localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'})); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now())); }catch(e){} });
await p.setRequestInterception(true);
p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
await p.goto(url,{waitUntil:'networkidle2',timeout:90000});
await new Promise(r=>setTimeout(r,4500));
const data = await p.evaluate(()=>{
  const db=JSON.parse(localStorage.getItem('fares_db_cache')||'{}');
  const ads=(db.approved||[]).concat(db.pending||[]);
  const rows=ads.slice(0,8).map(a=>({name:(a.region||'')+' / '+a.propType, price:a.price, priceType:typeof a.price,
    fmt:Number(a.price).toLocaleString('ar-EG'), fmtCodes:[...Number(a.price).toLocaleString('ar-EG')].map(c=>c.codePointAt(0))}));
  /* نجرب نفس اللي بيعمله العرض في الكارت */
  const card=document.querySelector('#home-featured-scroll .hf-price');
  return {count:ads.length, rows, cardHTML: card?card.innerHTML.slice(0,140):null, cardText: card?card.textContent.trim():null};
});
console.log(JSON.stringify(data,null,1));
await b.close(); process.exit(0);
