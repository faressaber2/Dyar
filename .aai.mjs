import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars','--lang=ar-EG']});
const page=await b.newPage(); await page.setViewport({width:430,height:1000,deviceScaleFactor:2});
const logs=[];page.on('pageerror',e=>logs.push('pageerror: '+e.message));
const AD={id:'ad_1',propType:'apt',dealType:'rent',rentType:'يومي',region:'مدينة مطروح',price:'1500',size:'3',floor:'2',nearSea:'على البحر مباشرة',desc:'شقة',ownerName:'أحمد',phone:'01012345678',featured:false,adCode:'1001',photos:[],_sbStatus:'approved'};
await page.evaluateOnNewDocument((ad)=>{
  localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678',isAdmin:true}));
  localStorage.setItem('fares_db_cache',JSON.stringify({pending:[],approved:[ad]}));
  localStorage.setItem('fares_settings_cache',JSON.stringify({featuredPrice:'75',verifyPrice:'150',vodafoneNum:'01000000000'}));
},AD);
await page.setRequestInterception(true);
let reqs=[];
page.on('request',async r=>{
  if(r.url().includes('/api/chat')){
    const body=JSON.parse(r.postData()||'{}');
    reqs.push({mode:r.headers()['x-ai-mode'],secret:r.headers()['x-push-secret'],temp:body.temperature,max:body.max_tokens,sysLen:body.messages[0].content.length,hasData:body.messages[0].content.includes('بيانات ديار الكاملة'),hasAds:body.messages[0].content.includes('ad_1'),user:(body.messages[body.messages.length-1].content||'').slice(0,30)});
    const last=body.messages[body.messages.length-1].content;
    const reply = reqs.length>=2
      ? '```json\n{"message":"تمام يا فارس","actions":[{"type":"feature_ad","id":"nope_404"}]}\n```'
      : 'عندك 1 إعلان منشور، متوسط السعر ١٬٥٠٠ ج.م.';
    await r.respond({status:200,contentType:'application/json',body:JSON.stringify({choices:[{message:{content:reply}}]})});
  } else r.continue();
});
await page.goto('http://localhost:4180/',{waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,2500));
// open admin
for(let i=0;i<5;i++){await page.evaluate(()=>document.getElementById('header-tap').click());await new Promise(r=>setTimeout(r,120));}
await new Promise(r=>setTimeout(r,2500));
console.log('adminOpen',JSON.stringify(await page.evaluate(()=>({ov:getComputedStyle(document.getElementById('admin-overlay')).display,content:getComputedStyle(document.getElementById('admin-content')).display}))));
// open adminai tab
await page.evaluate(()=>{const t=[...document.querySelectorAll('.atab')].find(x=>(x.getAttribute('onclick')||'').includes('adminai'));if(t)t.click();});
await new Promise(r=>setTimeout(r,1200));
console.log('tab',JSON.stringify(await page.evaluate(()=>({active:(document.getElementById('atab-adminai')||{}).className,msgs:document.querySelectorAll('#adminai-messages .adminai-msg').length,first:(document.querySelector('#adminai-messages .adminai-bubble')||{}).textContent?.slice(0,40)}))));
await page.screenshot({path:'/downloads/shots/admin-ai.png'});
// ask a question
await page.evaluate(()=>{const i=document.getElementById('adminai-input');i.value='كام إعلان عندنا؟';i.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('adminai-send-btn').click();});
await new Promise(r=>setTimeout(r,1600));
console.log('answer',JSON.stringify(await page.evaluate(()=>({msgs:document.querySelectorAll('#adminai-messages .adminai-msg').length,last:(document.querySelectorAll('#adminai-messages .adminai-bubble')||[])[document.querySelectorAll('#adminai-messages .adminai-bubble').length-1]?.textContent?.slice(0,60)}))));
// command that hits a write path with a bogus id -> error path, no write
await page.evaluate(()=>{const i=document.getElementById('adminai-input');i.value='ميّز الإعلان ده';i.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('adminai-send-btn').click();});
await new Promise(r=>setTimeout(r,2000));
console.log('exec',JSON.stringify(await page.evaluate(()=>{const b=document.querySelectorAll('#adminai-messages .adminai-bubble');return {count:b.length,last:b[b.length-1]?.textContent?.slice(0,120)};})));
await page.screenshot({path:'/downloads/shots/admin-ai-exec.png'});
console.log('reqs',JSON.stringify(reqs,null,1));
console.log(logs.slice(0,4).join('\n'));
await b.close();
