import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars','--lang=ar-EG']});
const page=await b.newPage(); await page.setViewport({width:430,height:900,deviceScaleFactor:2});
const out=[]; page.on('pageerror',e=>out.push('PAGEERROR '+e.message.slice(0,200)));
page.on('response',r=>{ if(r.status()>=400 && r.url().includes('firestore')) out.push('HTTP '+r.status()+' '+r.url().slice(0,120)); });
await page.evaluateOnNewDocument(()=>{
  localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678',isAdmin:false}));
  localStorage.setItem('fares_broker_profile',JSON.stringify({name:'اختبار آلي',phone:'01012345678',accountType:'سمسار',linkedPhone:'01012345678',photo:'',verified:false}));
  localStorage.removeItem('fares_db_cache');
});
await page.goto('http://localhost:4180/',{waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,3000));
await page.evaluate(()=>document.querySelector('[data-screen="add"]').click());
await new Promise(r=>setTimeout(r,900));
const type=async(sel,v)=>{await page.evaluate((s,x)=>{const e=document.querySelector(s);if(e){e.value=x;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));}},sel,v);await new Promise(r=>setTimeout(r,200));};
await type('#owner-name','اختبار آلي');
await type('#phone','01012345678');
await page.evaluate(()=>{document.getElementById('btn-apt').click();});
await new Promise(r=>setTimeout(r,400));
await page.evaluate(()=>{document.getElementById('btn-rent').click();});
await new Promise(r=>setTimeout(r,500));
await page.evaluate(()=>{const s=document.getElementById('region');s.value='مدينة مطروح';s.dispatchEvent(new Event('change',{bubbles:true}));});
await new Promise(r=>setTimeout(r,400));
await type('#price','1234');
await type('#size','2');
console.log('region', await page.evaluate(()=>document.getElementById('region').value));
await page.evaluate(()=>document.getElementById('submit-ad-btn').click());
for(let i=0;i<12;i++){ await new Promise(r=>setTimeout(r,2000)); const s=await page.evaluate(()=>document.querySelector('.screen.active')?.id); if(s==='s-success') break; }
const st=await page.evaluate(()=>({screen:document.querySelector('.screen.active')?.id,code:(document.getElementById('bp-ad-code')||{}).textContent}));
console.log('after submit',JSON.stringify(st));
const created=await page.evaluate(async()=>{
  const q={structuredQuery:{from:[{collectionId:'ads'}],orderBy:[{field:{fieldPath:'updated_at'},direction:'DESCENDING'}],limit:3}};
  const r=await fetch('https://firestore.googleapis.com/v1/projects/dyar-666ef/databases/(default)/documents:runQuery',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(q)});
  const j=await r.json();
  return j.map(x=>x.document?{doc:x.document.name.split('/').pop(),status:x.document.fields?.status?.stringValue,owner:x.document.fields?.data?.mapValue?.fields?.ownerName?.stringValue,keys:Object.keys(x.document.fields||{}),topId:x.document.fields?.id?.stringValue}:null).filter(Boolean);
});
console.log('recent',JSON.stringify(created));
const mine=created.find(a=>a.owner==='اختبار آلي');
console.log('MINE',JSON.stringify(mine));
if(mine){
  const rb=await page.evaluate(async(doc)=>{const r=await fetch(`https://firestore.googleapis.com/v1/projects/dyar-666ef/databases/(default)/documents/ads/${doc}`);const t=await r.text();return {status:r.status,len:t.length};},mine.doc);
  console.log('read back',JSON.stringify(rb));
  const del=await page.evaluate(async(doc)=>{const r=await fetch(`https://firestore.googleapis.com/v1/projects/dyar-666ef/databases/(default)/documents/ads/${doc}`,{method:'DELETE'});return r.status;},mine.doc);
  console.log('delete status',del);
  const after=await page.evaluate(async(doc)=>{const r=await fetch(`https://firestore.googleapis.com/v1/projects/dyar-666ef/databases/(default)/documents/ads/${doc}`);return r.status;},mine.doc);
  console.log('after delete read',after);
}
console.log('errors',out.slice(0,5).join(' | '));
await page.screenshot({path:'/downloads/shots/e2e-success.png'});
await b.close();
