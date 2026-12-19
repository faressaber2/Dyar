/* فحص التصادم والاتساع للشريط العائم على 390 و360 */
import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage'] });
const res = [];
for (const w of [390, 360]) {
  const p = await b.newPage();
  await p.setViewport({ width: w, height: 800, deviceScaleFactor: 2 });
  await p.evaluateOnNewDocument(()=>{localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'}));localStorage.setItem('diar_push_ask_n','3');localStorage.setItem('diar_push_ask_ts',String(Date.now()));});
  await p.setRequestInterception(true);
  p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
  await p.goto(url,{waitUntil:'networkidle2',timeout:90000});
  await new Promise(r=>setTimeout(r,4500));
  res.push(await p.evaluate((W)=>{
    const R=e=>{const r=e.getBoundingClientRect();return {x:+r.x.toFixed(1),y:+r.y.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1),right:+r.right.toFixed(1),bottom:+r.bottom.toFixed(1)}};
    const nav=document.querySelector('.bottom-nav'); const nr=R(nav);
    const items=[...nav.querySelectorAll('.nav-item')].map(n=>({t:n.textContent.trim(),...R(n)}));
    const fab=document.getElementById('ai-fab'); const fr=fab?R(fab):null;
    const bubble=document.getElementById('ai-welcome-bubble'); const br=bubble?R(bubble):null;
    const overflow = items.some(i=>i.right>nr.right+0.5||i.x<nr.x-0.5);
    const wrapped = items.some(i=>i.h > 52);
    return { W, nav:nr, items, fab:fr, bubble:br,
      overflow, wrapped,
      fabOverlapsNav: fr ? !(fr.bottom <= nr.y || fr.y >= nr.bottom || fr.right <= nr.x || fr.x >= nr.right) : null,
      gapFabNav: fr ? +(nr.y - fr.bottom).toFixed(1) : null,
      activeRightEdgeGap: +(nr.right - items.find(i=>i.t.includes('الرئيسية')).right).toFixed(1) };
  }, w));
  await p.close();
}
console.log(JSON.stringify(res,null,1));
await b.close(); process.exit(0);
