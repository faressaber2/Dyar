/* قياس: أول رسم على 4G مبطّأ، CLS، أهداف اللمس، أحجام الخطوط، التباين */
import puppeteer from 'puppeteer-core';
const [url, screen] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars'] });
const p = await b.newPage();
await p.setViewport({ width:390, height:844, deviceScaleFactor:1 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.clear(); localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'})); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now())); }catch(e){} });
await p.setRequestInterception(true);
p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});

/* تبطيء الشبكة والمعالج */
const cdp = await p.createCDPSession();
await cdp.send('Network.enable');
await cdp.send('Network.emulateNetworkConditions',{ offline:false, latency:150, downloadThroughput:1.6*1024*1024/8, uploadThroughput:750*1024/8 });
await cdp.send('Emulation.setCPUThrottlingRate',{ rate:4 });
await p.evaluateOnNewDocument(()=>{
  window.__cls = 0;
  new PerformanceObserver((l)=>{ for (const e of l.getEntries()) if(!e.hadRecentInput) window.__cls += e.value; }).observe({type:'layout-shift', buffered:true});
});

const t0 = Date.now();
await p.goto(url, { waitUntil:'domcontentloaded', timeout:120000 });
/* استنى المحتوى الحقيقي */
await p.waitForFunction(()=>document.body.innerText.trim().length>200, { timeout:60000 }).catch(()=>{});
if (screen && screen !== 'home') { await p.evaluate((s)=>window.go(s), screen); await new Promise(r=>setTimeout(r,2500)); }
const perf = await p.evaluate(()=>{
  const paints = performance.getEntriesByType('paint');
  const fcp = paints.find(x=>x.name==='first-contentful-paint');
  const nav = performance.getEntriesByType('navigation')[0];
  return {
    fcp: fcp? Math.round(fcp.startTime):null,
    domContentLoaded: nav? Math.round(nav.domContentLoadedEventEnd):null,
    load: nav? Math.round(nav.loadEventEnd):null,
    cls: +(window.__cls||0).toFixed(4),
    firstPaint: paints.find(x=>x.name==='first-paint')? Math.round(paints.find(x=>x.name==='first-paint').startTime):null,
  };
});
const ui = await p.evaluate(()=>{
  const vis = (el)=>{ const r=el.getBoundingClientRect(); const s=getComputedStyle(el); return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&s.opacity!=='0'; };
  const parse = (c)=>{ const m=c.match(/rgba?\(([^)]+)\)/); if(!m) return null; const v=m[1].split(',').map(Number); return {r:v[0],g:v[1],b:v[2],a:v.length>3?v[3]:1}; };
  const lum = ({r,g,b})=>{ const f=(x)=>{x/=255; return x<=0.03928? x/12.92 : Math.pow((x+0.055)/1.055,2.4)}; return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b); };
  const ratio=(a,b)=>{ const L1=lum(a),L2=lum(b); return (Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05); };
  const bgOf=(el)=>{ let e=el; while(e){ const c=parse(getComputedStyle(e).backgroundColor); if(c&&c.a>0.9) return c; e=e.parentElement; } return {r:245,g:242,b:234,a:1}; };

  const inter = [...document.querySelectorAll('button, a, input, select, textarea, [role="button"], [onclick]')].filter(vis);
  const small = inter.filter(el=>{ const r=el.getBoundingClientRect(); return r.width<44 || r.height<44; })
    .map(el=>({ tag:el.tagName.toLowerCase(), cls:(el.className||'').toString().slice(0,40), txt:(el.textContent||'').trim().slice(0,24), w:Math.round(el.getBoundingClientRect().width), h:Math.round(el.getBoundingClientRect().height) }));

  const texts = [...document.querySelectorAll('body *')].filter(el=>{
    if(!vis(el)) return false;
    const own=[...el.childNodes].some(n=>n.nodeType===3 && n.textContent.trim().length>1);
    return own;
  });
  const tiny = texts.filter(el=>parseFloat(getComputedStyle(el).fontSize)<12)
    .map(el=>({ fs:getComputedStyle(el).fontSize, cls:(el.className||'').toString().slice(0,40), txt:el.textContent.trim().slice(0,24) }));
  const lowc = texts.map(el=>{
    const s=getComputedStyle(el); const fg=parse(s.color); const bg=bgOf(el); if(!fg) return null;
    const cr=+ratio(fg,bg).toFixed(2);
    return cr<4.5? { cr, fs:s.fontSize, txt:el.textContent.trim().slice(0,24), cls:(el.className||'').toString().slice(0,36), color:s.color } : null;
  }).filter(Boolean);
  return { interactive:inter.length, smallTargets:small.length, smallSample:small.slice(0,12), textEls:texts.length, tinyText:tiny.length, tinySample:tiny.slice(0,10), lowContrast:lowc.length, lowSample:lowc.slice(0,12) };
});
console.log(JSON.stringify({ screen: screen||'home', perf, elapsed: Date.now()-t0, ui }, null, 1));
await b.close(); process.exit(0);
