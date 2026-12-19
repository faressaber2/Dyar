/* تصادم فقاعة المساعد مع أزرار شاشة النجاح — 390 و360 */
import puppeteer from 'puppeteer-core';
const [url, tag] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=2','--font-render-hinting=none'] });
const out = [];
for (const W of [390, 360]) {
  const p = await b.newPage(); await p.setViewport({width:W,height:844,deviceScaleFactor:2});
  await p.evaluateOnNewDocument(()=>{ try{ localStorage.clear(); localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'})); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now())); }catch(e){} });
  await p.setRequestInterception(true);
  p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
  await p.goto(url,{waitUntil:'networkidle2',timeout:90000});
  await new Promise(r=>setTimeout(r,4200));
  await p.addStyleTag({ content: `@font-face{font-family:'NCE';src:url('/emoji.woff2') format('woff2');font-display:block}\nbody, body *{font-family:'Cairo','NCE',sans-serif !important}` });
  await p.evaluate(()=>window.go('success'));
  await new Promise(r=>setTimeout(r,2000));
  /* ننزل لآخر الشاشة عشان الأزرار تبان */
  await p.evaluate(()=>{ const s=document.querySelector('#s-success'); s.scrollTop = s.scrollHeight; });
  await new Promise(r=>setTimeout(r,900));
  out.push(await p.evaluate((W)=>{
    const R=e=>{ if(!e) return null; const r=e.getBoundingClientRect(); return {x:+r.x.toFixed(1),y:+r.y.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1),right:+r.right.toFixed(1),bottom:+r.bottom.toFixed(1)}; };
    const btns=[...document.querySelectorAll('#s-success .bp-btn')].map(R);
    const bubble=document.getElementById('ai-welcome-bubble');
    const bs=bubble?getComputedStyle(bubble):null;
    const br=bubble&&bs.display!=='none'?R(bubble):null;
    const hit=(a,c)=>a&&c?!(a.bottom<=c.y||a.y>=c.bottom||a.right<=c.x||a.x>=c.right):false;
    const fab=R(document.getElementById('ai-fab'));
    return { W, btns, bubble: br, bubbleDisplay: bs?bs.display:null, fab,
      overlaps: br? btns.map(t=>hit(t,br)) : [], fabOverlapsBtns: btns.map(t=>hit(t,fab)) };
  }, W));
  await p.screenshot({ path:`/downloads/success-bottom-${tag}-${W}.png` });
  await p.close();
}
console.log(JSON.stringify(out, null, 1));
await b.close(); process.exit(0);
