import puppeteer from 'puppeteer-core';
const [url, mode] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=2','--font-render-hinting=none'] });
const p = await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.clear(); localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'})); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now())); }catch(e){} });
await p.setRequestInterception(true);
p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
await p.goto(url,{waitUntil:'networkidle2',timeout:90000});
await new Promise(r=>setTimeout(r,4500));
const keys = await p.evaluate(()=>Object.keys(window).filter(k=>/^(go|show|nav|__|diar|_diar)/i.test(k)).slice(0,25));
const hasGo = await p.evaluate(()=>typeof window.go);
let triggered = false;
if (hasGo === 'function') { triggered = await p.evaluate(()=>{ try { window.go('success'); return true; } catch(e){ return String(e).slice(0,60); } }); }
await new Promise(r=>setTimeout(r,1800));
const m = await p.evaluate(()=>{
  const R=e=>{ if(!e) return null; const r=e.getBoundingClientRect(); return {x:+r.x.toFixed(1),y:+r.y.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1),bottom:+r.bottom.toFixed(1)}; };
  const nav=document.querySelector('.bottom-nav');
  const scr=document.querySelector('#s-success');
  const wrap=document.querySelector('.bp-wrap');
  const ns=nav?getComputedStyle(nav):null;
  const ss=scr?getComputedStyle(scr):null;
  const ws=wrap?getComputedStyle(wrap):null;
  return {
    nav: nav?{display:ns.display,visibility:ns.visibility,opacity:ns.opacity,zIndex:ns.zIndex,rect:R(nav)}:null,
    screen: scr?{display:ss.display,position:ss.position,minHeight:ss.minHeight,height:ss.height,padding:ss.padding,zIndex:ss.zIndex,bg:ss.backgroundColor,rect:R(scr)}:null,
    wrap: wrap?{minHeight:ws.minHeight,height:ws.height,bg:ws.backgroundImage.slice(0,60),rect:R(wrap)}:null,
    bodyClass: document.body.className, bodyPB:getComputedStyle(document.body).paddingBottom,
    docH: document.documentElement.scrollHeight, vh: window.innerHeight,
    activeScreens: [...document.querySelectorAll('.screen.active')].map(e=>e.id),
  };
});
await p.screenshot({ path: `/tmp/succ-${mode}.png` });
console.log(JSON.stringify({mode, hasGo, triggered, keys, m}, null, 1));
await b.close(); process.exit(0);
