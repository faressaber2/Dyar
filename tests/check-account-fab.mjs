/* حسابي: الفقاعة مخفية، وزر المساعد ما بيغطيش محتوى */
import puppeteer from 'puppeteer-core';
const [url]=process.argv.slice(2);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=2','--font-render-hinting=none']});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.clear(); localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'})); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now())); }catch(e){} });
await p.setRequestInterception(true);
p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
await p.goto(url,{waitUntil:'networkidle2',timeout:90000});
await new Promise(r=>setTimeout(r,4200));
await p.addStyleTag({content:`@font-face{font-family:'NCE';src:url('/emoji.woff2') format('woff2');font-display:block}\nbody, body *{font-family:'Cairo','NCE',sans-serif !important}`});
await p.evaluate(()=>window.go('account'));
await new Promise(r=>setTimeout(r,2000));
const probe = async () => p.evaluate(()=>{
  const R=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom}};
  const fab=document.getElementById('ai-fab'); const bubble=document.getElementById('ai-welcome-bubble');
  const fr=fab?R(fab):null; const bs=bubble?getComputedStyle(bubble):null;
  if(!fr) return {bubbleDisplay: bs?bs.display:null, fab:null, underFab:[]};
  const hits=[...document.querySelectorAll('#s-account button, #s-account input, #s-account .ac-row, #s-account .sec-title, #s-account h3, #s-account div')]
    .filter(el=>{const r=el.getBoundingClientRect(); const s=getComputedStyle(el); return r.width>0&&r.height>0&&s.visibility!=='hidden'&&el.innerText&&el.innerText.trim().length>2;})
    .filter(el=>{const r=R(el); return !(r.right<=fr.x||r.x>=fr.right||r.bottom<=fr.y||r.y>=fr.bottom);})
    .map(el=>({cls:(el.className||'').toString().slice(0,30), txt:el.innerText.trim().slice(0,28)})).slice(0,4);
  const underFab = hits;
  return { bubbleDisplay: bs?bs.display:null, fab: fr, underFab };
});
const top = await probe();
await p.screenshot({path:'/downloads/account-fixed-top.png'});
await p.evaluate(()=>{ const s=document.querySelector('#s-account'); s.scrollTop=s.scrollHeight; });
await new Promise(r=>setTimeout(r,900));
const bottom = await probe();
await p.screenshot({path:'/downloads/account-fixed-bottom.png'});
console.log(JSON.stringify({top, bottom}, null, 1));
await b.close(); process.exit(0);
