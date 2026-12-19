import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage'] });
const p = await b.newPage(); await p.setViewport({width:390,height:844});
const logs = [];
p.on('console', m => logs.push(m.type()+': '+m.text().slice(0,140)));
p.on('pageerror', e => logs.push('pageerror: '+String(e).slice(0,140)));
p.on('requestfailed', r => logs.push('reqfail: '+r.url().slice(0,90)+' '+(r.failure()&&r.failure().errorText)));
await p.evaluateOnNewDocument(()=>{localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'}));localStorage.setItem('diar_push_ask_n','3');localStorage.setItem('diar_push_ask_ts',String(Date.now()));});
await p.goto(url,{waitUntil:'domcontentloaded',timeout:40000});
await new Promise(r=>setTimeout(r,9000));
const st = await p.evaluate(async ()=>{
  const regs = navigator.serviceWorker ? await navigator.serviceWorker.getRegistrations() : [];
  return { title:document.title, textLen:(document.body.innerText||'').trim().length, rootKids:document.getElementById('root')?document.getElementById('root').children.length:-1,
    regs: regs.map(r=>({scope:r.scope, active:r.active&&r.active.state, installing:r.installing&&r.installing.state, waiting:r.waiting&&r.waiting.state})),
    caches: window.caches? await caches.keys(): [] };
});
console.log(JSON.stringify({st, logs: logs.slice(0,14)}, null, 1));
await b.close(); process.exit(0);
