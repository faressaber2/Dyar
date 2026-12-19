/* حالات المفضلة/إعلاناتي: تحميل (سكيلتون) وحالة خطأ عربية بزر إعادة محاولة */
import puppeteer from 'puppeteer-core';
const [url, mode]=process.argv.slice(2);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=2','--font-render-hinting=none']});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.emulateMediaFeatures([{name:'prefers-reduced-motion', value:'no-preference'}]);
await p.evaluateOnNewDocument(()=>{ try{ localStorage.clear(); localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'})); localStorage.setItem('diar_push_ask_n','3'); localStorage.setItem('diar_push_ask_ts',String(Date.now())); localStorage.setItem('fares_favs', JSON.stringify(['dummy_1','dummy_2'])); }catch(e){} });
await p.setRequestInterception(true);
p.on('request', async (r)=>{
  const u=r.url();
  if(/firestore\.googleapis\.com/.test(u)) {
    if(mode==='error') return r.abort();
    if(mode==='loading') { await new Promise(res=>setTimeout(res,6000)); return r.continue(); }
  }
  if(/onesignal\.com/.test(u)) return r.abort();
  r.continue();
});
await p.goto(url,{waitUntil:'domcontentloaded',timeout:120000});
await new Promise(r=>setTimeout(r, mode==='loading'?2500:(mode==='error'?18000:5000)));
await p.addStyleTag({content:`@font-face{font-family:'NCE';src:url('/emoji.woff2') format('woff2');font-display:block}\nbody, body *{font-family:'Cairo','Cairo Fallback','NCE',sans-serif !important}`});
await p.evaluate(()=>{ const btn=document.querySelector('.bottom-nav .nav-item[data-screen="favs"]'); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r, mode==='loading'?1200:2000));
const favs = await p.evaluate(()=>{ const el=document.querySelector('#s-favs'); const t=el?el.innerText.replace(/\s+/g,' ').trim():''; return {text:t.slice(0,120), skeletons:document.querySelectorAll('#s-favs .sk-card').length, hasRetry:/حاول تاني/.test(t)}; });
await p.screenshot({path:`/downloads/states-favs-${mode}.png`});
await p.evaluate(()=>{ const btn=document.querySelector('.bottom-nav .nav-item[data-screen="myads"]'); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,1500));
const myads = await p.evaluate(()=>{ const el=document.querySelector('#s-myads'); const t=el?el.innerText.replace(/\s+/g,' ').trim():''; return {text:t.slice(0,120), skeletons:document.querySelectorAll('#s-myads .sk-card').length, hasRetry:/حاول تاني/.test(t)}; });
await p.screenshot({path:`/downloads/states-myads-${mode}.png`});
console.log(JSON.stringify({mode, favs, myads}));
await b.close(); process.exit(0);
