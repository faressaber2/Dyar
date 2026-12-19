/* لقطات شاشات (مصيف / إعلاناتي) — قبل وبعد المعالجة كصفحة كاملة */
import puppeteer from 'puppeteer-core';
const [url, tag] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=2','--font-render-hinting=none'] });
const p = await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.clear(); localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'})); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now())); }catch(e){} });
await p.setRequestInterception(true);
p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
await p.goto(url,{waitUntil:'networkidle2',timeout:90000});
await new Promise(r=>setTimeout(r,4500));
await p.addStyleTag({ content: `@font-face{font-family:'NCE';src:url('/emoji.woff2') format('woff2');font-display:block}\nbody, body *{font-family:'Cairo','NCE',sans-serif !important}` });
const res = {};
for (const [screen, file] of [['tourist','tourist'], ['myads','myads']]) {
  await p.evaluate((s)=>window.go(s), screen);
  await new Promise(r=>setTimeout(r,2200));
  res[screen] = await p.evaluate(()=>{
    const el=document.querySelector('.screen.active'); const nav=document.querySelector('.bottom-nav');
    const r=el.getBoundingClientRect(); const nr=nav.getBoundingClientRect();
    const cs=getComputedStyle(el);
    return { id:el.id, rect:[+r.x.toFixed(1),+r.y.toFixed(1),+r.width.toFixed(1),+r.height.toFixed(1)], position:cs.position, bg:cs.backgroundColor, padding:cs.padding, navTop:+nr.y.toFixed(1), fullBleed: Math.abs(r.x)<0.6 && Math.abs(r.width-390)<0.6 };
  });
  await p.screenshot({ path:`/downloads/${file}-${tag}.png` });
}
console.log(JSON.stringify(res, null, 1));
await b.close(); process.exit(0);
