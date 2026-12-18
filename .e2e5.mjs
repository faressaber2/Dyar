import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--lang=ar-EG']});
const page=await b.newPage(); await page.setViewport({width:430,height:900,deviceScaleFactor:2});
const cons=[]; page.on('console',m=>{const t=m.text(); if(/submit-bg|PERMISSION|denied/i.test(t)) cons.push(m.type()+': '+t.slice(0,220));});
await page.evaluateOnNewDocument(()=>{
  localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678',isAdmin:false}));
  localStorage.setItem('fares_broker_profile',JSON.stringify({name:'اختبار آلي',phone:'01012345678',accountType:'سمسار',linkedPhone:'01012345678',photo:'',verified:false}));
});
await page.goto('http://localhost:4180/',{waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,2500));
await page.evaluate(()=>document.querySelector('[data-screen="add"]').click()); await new Promise(r=>setTimeout(r,800));
const type=async(s,v)=>{await page.evaluate((sel,x)=>{const e=document.querySelector(sel);if(e){e.value=x;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));}},s,v);await new Promise(r=>setTimeout(r,150));};
await type('#owner-name','اختبار آلي'); await type('#phone','01012345678');
await page.evaluate(()=>document.getElementById('btn-apt').click()); await new Promise(r=>setTimeout(r,350));
await page.evaluate(()=>document.getElementById('btn-rent').click()); await new Promise(r=>setTimeout(r,450));
await page.evaluate(()=>{const s=document.getElementById('region');s.value='مدينة مطروح';s.dispatchEvent(new Event('change',{bubbles:true}));}); await new Promise(r=>setTimeout(r,350));
await type('#price','1234'); await type('#size','2');
await page.evaluate(()=>document.getElementById('submit-ad-btn').click());
await new Promise(r=>setTimeout(r,15000));
const pend=await page.evaluate(()=>{const d=JSON.parse(localStorage.getItem('fares_db_cache')||'{}');const a=(d.pending||[])[0];return a?{id:a.id,owner:a.ownerName,code:a.adCode}:null;});
console.log('pending ad from form:',JSON.stringify(pend));
if(pend){ const r=await page.evaluate(async(id)=>{const res=await fetch(`https://firestore.googleapis.com/v1/projects/dyar-666ef/databases/(default)/documents/ads/${id}`);return res.status;},pend.id); console.log('firestore doc status for form ad:',r); }
console.log('console:',cons.slice(0,5).join(' | '));
await b.close();
