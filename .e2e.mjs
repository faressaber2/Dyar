import puppeteer from 'puppeteer-core';
const PROJ='dyar-666ef';
const REST=`https://firestore.googleapis.com/v1/projects/${PROJ}/databases/(default)/documents/ads`;
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars','--lang=ar-EG']});
const page=await b.newPage(); await page.setViewport({width:430,height:900,deviceScaleFactor:2});
const logs=[]; page.on('console',m=>{const t=m.text(); if(/error|PERMISSION|denied/i.test(t)) logs.push(t.slice(0,200));});
page.on('pageerror',e=>logs.push('pageerror: '+e.message));
await page.evaluateOnNewDocument(()=>{
  localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678',isAdmin:false}));
  localStorage.setItem('fares_broker_profile',JSON.stringify({name:'اختبار آلي',phone:'01012345678',accountType:'سمسار',linkedPhone:'01012345678',photo:'',verified:false}));
  localStorage.removeItem('fares_db_cache');
});
await page.goto('http://localhost:4180/',{waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,3000));
await page.evaluate(()=>document.querySelector('[data-screen="add"]').click());
await new Promise(r=>setTimeout(r,900));
const type=async(sel,v)=>{await page.evaluate((s,x)=>{const e=document.querySelector(s);if(e){e.value=x;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));}},sel,v);await new Promise(r=>setTimeout(r,250));};
await type('#owner-name','اختبار آلي');
await type('#phone','01012345678');
await page.evaluate(()=>{document.getElementById('btn-apt').click();});
await new Promise(r=>setTimeout(r,500));
await page.evaluate(()=>{document.getElementById('btn-rent').click();});
await new Promise(r=>setTimeout(r,600));
// region via sheet
await page.evaluate(()=>{const t=document.querySelector('.diyar-select-trigger');if(t)t.click();});
await new Promise(r=>setTimeout(r,700));
const picked=await page.evaluate(()=>{const o=document.querySelector('.sheet-opt');if(o){o.click();return o.textContent.trim();}return null;});
console.log('region picked:',picked);
await new Promise(r=>setTimeout(r,600));
await type('#price','1234');
await type('#size','2');
await page.evaluate(()=>{const d=document.getElementById('desc');if(d&&!d.value){d.value='إعلان اختبار آلي — سيتم حذفه';d.dispatchEvent(new Event('input',{bubbles:true}));}});
await new Promise(r=>setTimeout(r,400));
console.log('submit disabled?',await page.evaluate(()=>document.getElementById('submit-ad-btn')?.disabled));
await page.evaluate(()=>document.getElementById('submit-ad-btn').click());
await new Promise(r=>setTimeout(r,9000));
const success=await page.evaluate(()=>({screen:document.querySelector('.screen.active')?.id,code:(document.getElementById('bp-ad-code')||{}).textContent,body:document.body.innerText.includes('تم إرسال')}));
console.log('after submit',JSON.stringify(success));
// find the created doc via REST query on recent ads
const created=await page.evaluate(async(rest)=>{
  const q={structuredQuery:{from:[{collectionId:'ads'}],orderBy:[{field:{fieldPath:'updated_at'},direction:'DESCENDING'}],limit:5}};
  const r=await fetch(`https://firestore.googleapis.com/v1/projects/dyar-666ef/databases/(default)/documents:runQuery`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(q)});
  const j=await r.json();
  return j.map(x=>x.document?{id:x.document.fields?.id?.stringValue,doc:x.document.name.split('/').pop(),status:x.document.fields?.status?.stringValue,owner:x.document.fields?.data?.mapValue?.fields?.ownerName?.stringValue,keys:Object.keys(x.document.fields||{})}:null).filter(Boolean);
},REST);
console.log('recent ads',JSON.stringify(created,null,1));
const mine=created.find(a=>a.owner==='اختبار آلي');
console.log('created doc',JSON.stringify(mine));
if(mine){
  const check=await page.evaluate(async(doc)=> {
    const r=await fetch(`https://firestore.googleapis.com/v1/projects/dyar-666ef/databases/(default)/documents/ads/${doc}`);
    return {status:r.status, body:(await r.text()).slice(0,200)};
  }, mine.doc);
  console.log('read back',JSON.stringify(check).slice(0,300));
}
console.log('logs',logs.slice(0,6).join(' | '));
await page.screenshot({path:'/downloads/shots/e2e-submit.png'});
await b.close();
