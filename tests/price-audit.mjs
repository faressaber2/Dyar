/* تدقيق السعر: النص المنطوق مقابل الرقم المخزّن، لكل كارت في الرئيسية */
import puppeteer from 'puppeteer-core';
const [url]=process.argv.slice(2);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
const p=await b.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.clear(); localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'})); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now())); }catch(e){} });
await p.setRequestInterception(true);
p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
await p.goto(url,{waitUntil:'networkidle2',timeout:90000});
await new Promise(r=>setTimeout(r,4000));
const out=[];
const cards = await p.$$('#home-featured-scroll .hf-card');
for (let i=0;i<Math.min(cards.length,6);i++){
  await p.evaluate((idx)=>{ const c=document.querySelectorAll('#home-featured-scroll .hf-card')[idx]; if(c) c.click(); }, i);
  await new Promise(r=>setTimeout(r,900));
  const row = await p.evaluate(()=>{
    const priceEl=document.querySelector('.prop-modal-price');
    const numEl=[...document.querySelectorAll('.prop-modal *')].find(e=>/ج\.م/.test(e.textContent||'') && e.children.length===0);
    return { modalPrice: priceEl?priceEl.textContent.trim():null,
             modalPriceCodes: priceEl? [...priceEl.textContent.trim()].map(c=>c.codePointAt(0)):null,
             line: numEl? numEl.textContent.trim().slice(0,60):null };
  });
  out.push(row);
  await p.evaluate(()=>{ const c=document.querySelector('.prop-modal-close'); if(c) c.click(); });
  await new Promise(r=>setTimeout(r,400));
}
console.log(JSON.stringify(out,null,1));
await b.close(); process.exit(0);
