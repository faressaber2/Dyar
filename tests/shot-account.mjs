/* حسابي — الاتجاه A (صفوف) والاتجاه B (بطاقات كحلية) + قياس */
import puppeteer from 'puppeteer-core';
const [url]=process.argv.slice(2);
const B_CSS = `
#s-account.acct-b .acct-head{ background:#f5f2ea !important; border:1px solid rgba(10,22,40,.07); }
#s-account.acct-b .acct-head .text-white{ color:#0a1628 !important; }
#s-account.acct-b .acct-head .text-\\[rgba\\(255\\,255\\,255\\,\\.55\\)\\]{ color:#6b7a90 !important; }
#s-account.acct-b .acct-head button{ background:#fff !important; color:#0a1628 !important; border-color:rgba(10,22,40,.08) !important; }
#s-account.acct-b .acct-card{ background:#0d1f38 !important; border-color:rgba(201,168,76,.22) !important; }
#s-account.acct-b .acct-title{ color:#c9a84c !important; }
#s-account.acct-b .acct-row{ color:#eef2f9 !important; }
#s-account.acct-b .acct-row:active{ background:rgba(255,255,255,.06) !important; }
#s-account.acct-b .acct-icon{ background:rgba(201,168,76,.15) !important; border-color:rgba(201,168,76,.3) !important; }
#s-account.acct-b .acct-div{ background:rgba(255,255,255,.08) !important; }
#s-account.acct-b .acct-chev{ color:#c9a84c !important; }
`;
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=2','--font-render-hinting=none']});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.clear(); localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'})); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now())); }catch(e){} });
await p.setRequestInterception(true);
p.on('request',r=>{const u=r.url(); if(/firestore\.googleapis\.com.*(Write|Commit)/.test(u)||/onesignal\.com/.test(u)) return r.abort(); r.continue();});
await p.goto(url,{waitUntil:'networkidle2',timeout:90000});
await new Promise(r=>setTimeout(r,4200));
await p.addStyleTag({content:`@font-face{font-family:'NCE';src:url('/emoji.woff2') format('woff2');font-display:block}\nbody, body *{font-family:'Cairo','NCE',sans-serif !important}`});
await p.evaluate(()=>window.go('account'));
await new Promise(r=>setTimeout(r,1800));
const A = await p.evaluate(()=>{
  const R=e=>{const r=e.getBoundingClientRect();return [+r.x.toFixed(1),+r.y.toFixed(1),+r.width.toFixed(1),+r.height.toFixed(1)]};
  const head=document.querySelector('#acc-header'); const rows=[...document.querySelectorAll('.acct-row')];
  const nav=document.querySelector('.bottom-nav');
  return {head:R(head), rows:rows.length, rowH:rows.map(r=>+r.getBoundingClientRect().height.toFixed(1)), navTop:+nav.getBoundingClientRect().y.toFixed(1), bubble:getComputedStyle(document.getElementById('ai-welcome-bubble')).display, scrollH:document.querySelector('#s-account').scrollHeight, clientH:document.querySelector('#s-account').clientHeight};
});
await p.screenshot({path:'/downloads/account-A.png'});
await p.addStyleTag({content:B_CSS});
await p.evaluate(()=>document.querySelector('#s-account').classList.add('acct-b'));
await new Promise(r=>setTimeout(r,700));
await p.screenshot({path:'/downloads/account-B.png'});
console.log(JSON.stringify(A));
await b.close(); process.exit(0);
