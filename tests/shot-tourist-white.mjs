/* مصيف بخلفية بيضا (النسخة البديلة) — للمقارنة بس، مش متغيّرة في الكود */
import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=2','--font-render-hinting=none'] });
const p = await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.clear(); localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'})); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now())); }catch(e){} });
await p.setRequestInterception(true);
p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
await p.goto(url,{waitUntil:'networkidle2',timeout:90000});
await new Promise(r=>setTimeout(r,4200));
await p.addStyleTag({ content: `@font-face{font-family:'NCE';src:url('/emoji.woff2') format('woff2');font-display:block}\nbody, body *{font-family:'Cairo','NCE',sans-serif !important}\n.screen.fullpage.active{background:#fff !important}` });
await p.evaluate(()=>window.go('tourist'));
await new Promise(r=>setTimeout(r,2200));
const m = await p.evaluate(()=>{ const el=document.querySelector('.screen.active'); const r=el.getBoundingClientRect(); return {rect:[+r.x.toFixed(1),+r.y.toFixed(1),+r.width.toFixed(1),+r.height.toFixed(1)], bg:getComputedStyle(el).backgroundColor}; });
await p.screenshot({ path:'/downloads/tourist-white.png' });
console.log(JSON.stringify(m));
await b.close(); process.exit(0);
