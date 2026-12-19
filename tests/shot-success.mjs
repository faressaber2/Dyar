/* شاشة النجاح: كل المساحة فوق الشريط السفلي — قياس + لقطات 390×844 */
import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=2','--font-render-hinting=none'] });
const p = await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.clear(); localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'})); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now())); }catch(e){} });
await p.setRequestInterception(true);
p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
await p.goto(url,{waitUntil:'networkidle2',timeout:90000});
await new Promise(r=>setTimeout(r,4500));
await p.addStyleTag({ content: `@font-face{font-family:'NCE';src:url('/emoji.woff2') format('woff2');font-display:block}\nbody, body *{font-family:'Cairo','NCE',sans-serif !important}` });
const navH = await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--nav-h'));
await p.evaluate(()=>window.go('success'));
await new Promise(r=>setTimeout(r,2000));
const m = await p.evaluate(()=>{
  const R=e=>{ if(!e) return null; const r=e.getBoundingClientRect(); return {x:+r.x.toFixed(1),y:+r.y.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1),bottom:+r.bottom.toFixed(1)}; };
  const scr=document.querySelector('#s-success'); const nav=document.querySelector('.bottom-nav'); const wrap=document.querySelector('.bp-wrap');
  const cs=getComputedStyle(scr); const nr=R(nav); const sr=R(scr);
  return {
    nav: {rect:nr, display:getComputedStyle(nav).display},
    screen: {rect:sr, position:cs.position, bottom:cs.bottom, overflowY:cs.overflowY, zIndex:cs.zIndex,
             scrollH:scr.scrollHeight, clientH:scr.clientHeight, scrollable:scr.scrollHeight>scr.clientHeight+1,
             touchesNavTop: Math.abs(sr.bottom - nr.y) < 0.6, fullBleed: sr.x===0 && sr.w===390},
    wrap: R(wrap), vh: window.innerHeight, docH: document.documentElement.scrollHeight,
    actions: [...document.querySelectorAll('#s-success .bp-btn')].map(b=>b.textContent.trim()),
    navHvar: getComputedStyle(document.documentElement).getPropertyValue('--nav-h').trim(),
  };
});
await p.screenshot({ path:'/downloads/success-full.png' });
const sc = await p.evaluate(()=>{ const s=document.querySelector('#s-success'); s.scrollTop = s.scrollHeight; return {scrollTop:Math.round(s.scrollTop), max: s.scrollHeight - s.clientHeight}; });
await new Promise(r=>setTimeout(r,800));
await p.screenshot({ path:'/downloads/success-full-bottom.png' });
/* فحص السكرول على ارتفاع أقصر (390×600) */
await p.setViewport({ width:390, height:600, deviceScaleFactor:2 });
await new Promise(r=>setTimeout(r,600));
const small = await p.evaluate(()=>{ const s=document.querySelector('#s-success'); const nav=document.querySelector('.bottom-nav'); const sr=s.getBoundingClientRect(), nr=nav.getBoundingClientRect(); s.scrollTop=s.scrollHeight; return {panel:[+sr.y.toFixed(1),+sr.height.toFixed(1)], navTop:+nr.y.toFixed(1), scrollH:s.scrollHeight, clientH:s.clientHeight, scrollable:s.scrollHeight>s.clientHeight+1, scrollTop:Math.round(s.scrollTop)}; });
await new Promise(r=>setTimeout(r,500));
await p.screenshot({ path:'/downloads/success-short-bottom.png' });
console.log(JSON.stringify({navH, ...m, scrolled:sc, shortViewport:small}, null, 1));
await b.close(); process.exit(0);
