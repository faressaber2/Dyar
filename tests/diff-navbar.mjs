/* مقارنة الشريط السفلي بكسل-بكسل: الأصل (ref2) × النسخة، 390×844 */
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const [orig, ours] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=2','--font-render-hinting=none'] });

async function grab(url, tag) {
  const p = await b.newPage();
  await p.setViewport({ width:390, height:844, deviceScaleFactor:2 });
  await p.evaluateOnNewDocument(()=>{
    try { localStorage.clear();
      localStorage.setItem('fares_current_user', JSON.stringify({ phone:'01012345678' }));
      localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts', String(Date.now()));
    } catch(e){}
  });
  await p.setRequestInterception(true);
  p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
  await p.goto(url,{waitUntil:'networkidle2',timeout:90000});
  await new Promise(r=>setTimeout(r,5000));
  const styles = await p.evaluate(()=>{
    const pick=(el,props)=>{ if(!el) return null; const s=getComputedStyle(el); const o={}; props.forEach(k=>o[k]=s[k]); const r=el.getBoundingClientRect(); o.rect=[+r.x.toFixed(1),+r.y.toFixed(1),+r.width.toFixed(1),+r.height.toFixed(1)]; return o; };
    const nav=document.querySelector('.bottom-nav');
    const item=nav && nav.querySelector('.nav-item');
    const icon=nav && nav.querySelector('.nav-item .nicon');
    const active=nav && nav.querySelector('.nav-item.active');
    return {
      nav: pick(nav,['position','left','right','bottom','width','borderRadius','backgroundColor','backdropFilter','padding','borderTopWidth','borderTopColor','boxShadow','zIndex']),
      item: pick(item,['fontSize','fontWeight','color','padding','borderRadius','gap']),
      icon: pick(icon,['fontSize','lineHeight','filter']),
      active: pick(active,['color','backgroundColor','fontWeight']),
      activeBefore: (()=>{ if(!active) return null; const s=getComputedStyle(active,'::before'); return {content:s.content,width:s.width,height:s.height,background:s.backgroundColor,borderRadius:s.borderRadius,top:s.top}; })(),
      fab: pick(document.getElementById('ai-fab'),['bottom','right','width','height']),
      toast: pick(document.querySelector('.toast'),['bottom','backgroundColor','borderRadius','fontSize']),
      smartToast: pick(document.querySelector('.smart-toast'),['bottom','left','right']),
      bodyPB: getComputedStyle(document.body).paddingBottom,
      items: nav ? [...nav.querySelectorAll('.nav-item')].map(n=>{const r=n.getBoundingClientRect(); return [n.textContent.trim(), +r.x.toFixed(1), +r.width.toFixed(1), +r.height.toFixed(1)];}) : null,
    };
  });
  await p.screenshot({ path: `/tmp/nav-${tag}.png` });
  await p.close();
  return styles;
}
const A = await grab(orig,'orig');
const B = await grab(ours,'ours');
console.log(JSON.stringify({orig:A, ours:B}, null, 1));
await b.close(); process.exit(0);
