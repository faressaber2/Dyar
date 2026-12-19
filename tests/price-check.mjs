import puppeteer from 'puppeteer-core';
const [url]=process.argv.slice(2);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
const p=await b.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.clear(); localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'})); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now())); }catch(e){} });
await p.setRequestInterception(true);
p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
await p.goto(url,{waitUntil:'networkidle2',timeout:90000});
await new Promise(r=>setTimeout(r,4000));
const card = await p.evaluate(()=>{
  const el=document.querySelector('#home-featured-scroll .hf-card .hf-price');
  const ad = window.__dbgAd || null;
  return el? {html: el.innerHTML.slice(0,120), text: el.textContent.trim(), codes:[...el.textContent.trim()].map(c=>c.codePointAt(0).toString(16))} : null;
});
const cards=await p.$$('#home-featured-scroll .hf-card'); if(cards.length) await cards[0].click();
await new Promise(r=>setTimeout(r,1200));
const modal = await p.evaluate(()=>{
  const boxes=[...document.querySelectorAll('.prop-modal div')].filter(e=>/^السعر$/.test((e.textContent||'').trim()));
  const box=boxes[0]; if(!box) return null;
  const parent=box.parentElement;
  const val=parent.children[1];
  return {boxHTML: parent.innerHTML.slice(0,160), valText: val? val.textContent.trim():null, valCodes: val? [...val.textContent.trim()].map(c=>c.codePointAt(0).toString(16)):null};
});
console.log(JSON.stringify({card, modal}, null, 1));
await b.close(); process.exit(0);
