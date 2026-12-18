import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars','--lang=ar-EG']});
const page=await b.newPage(); await page.setViewport({width:430,height:900,deviceScaleFactor:2});
const logs=[];page.on('pageerror',e=>logs.push('pageerror: '+e.message));
const AD={id:'ad_1',propType:'apt',dealType:'rent',rentType:'يومي',region:'مدينة مطروح',price:'1500',size:'3',floor:'2',nearSea:'على البحر مباشرة',desc:'شقة',ownerName:'أحمد',phone:'01012345678',featured:false,adCode:'1001',photos:[],_sbStatus:'approved'};
await page.evaluateOnNewDocument((ad)=>{
  localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678'}));
  localStorage.setItem('fares_broker_profile',JSON.stringify({name:'أحمد محمد',phone:'01012345678',accountType:'سمسار',linkedPhone:'01012345678',photo:'',verified:false}));
  localStorage.setItem('fares_db_cache',JSON.stringify({pending:[],approved:[ad]}));
},AD);
await page.setRequestInterception(true);
let captured=null;
page.on('request',async r=>{
  if(r.url().includes('/api/chat')){
    captured={method:r.method(),headers:r.headers(),body:r.postData()};
    await r.respond({status:200,contentType:'application/json',headers:{'X-AI-Model':'stub-model'},body:JSON.stringify({choices:[{message:{content:'تمام يسطا 🏠 لقيتلك ده:\n\n🏠 شقة — مدينة مطروح\n💰 السعر: 1,500 ج.م\n📋 3 غرف · دور 2\n#1001\n──────────\n\nتحب تشوف حاجة تانية؟'}}]})});
  } else r.continue();
});
await page.goto('http://localhost:4180/',{waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,2600));
console.log('after login',JSON.stringify(await page.evaluate(()=>({fab:getComputedStyle(document.getElementById('ai-fab')).display,bubble:getComputedStyle(document.getElementById('ai-welcome-bubble')).display,seen:!!localStorage.getItem('diyar_ai_bubble_seen_01012345678')}))));
await page.screenshot({path:'/downloads/shots/ai-fab.png'});
await page.evaluate(()=>document.getElementById('ai-fab').click());
await new Promise(r=>setTimeout(r,900));
console.log('opened',JSON.stringify(await page.evaluate(()=>({open:document.getElementById('ai-chat-panel').classList.contains('open'),msgs:document.querySelectorAll('#ai-messages .ai-msg').length,first:(document.querySelector('#ai-messages .ai-msg-bubble')||{}).textContent?.slice(0,40)}))));
await page.screenshot({path:'/downloads/shots/ai-open.png'});
await page.evaluate(()=>document.querySelectorAll('.ai-quick-btn')[1].click());
await new Promise(r=>setTimeout(r,1500));
console.log('reply',JSON.stringify(await page.evaluate(()=>({msgs:document.querySelectorAll('#ai-messages .ai-msg').length,cards:document.querySelectorAll('.ai-prop-card').length,cardTitle:(document.querySelector('.ai-prop-card-title')||{}).textContent,cardPrice:(document.querySelector('.ai-prop-card-price')||{}).textContent,typing:!!document.getElementById('ai-typing-indicator')}))));
console.log('request',JSON.stringify({method:captured&&captured.method,mode:captured&&captured.headers['x-ai-mode'],title:captured&&captured.headers['x-title'],bodyLen:captured&&captured.body&&captured.body.length,model:captured&&JSON.parse(captured.body||'{}').model,msgCount:captured&&JSON.parse(captured.body||'{}').messages.length,sysStart:captured&&JSON.parse(captured.body||'{}').messages[0].content.slice(0,30)}));
await page.screenshot({path:'/downloads/shots/ai-reply.png'});
await page.evaluate(()=>document.querySelectorAll('.ai-header-btn')[0].click());
await new Promise(r=>setTimeout(r,400));
console.log('cleared',JSON.stringify(await page.evaluate(()=>({msgs:document.querySelectorAll('#ai-messages .ai-msg').length,ls:localStorage.getItem('diyar_ai_history_01012345678')}))));
await page.evaluate(()=>document.querySelectorAll('.ai-header-btn')[1].click());
await new Promise(r=>setTimeout(r,400));
console.log('closed',JSON.stringify(await page.evaluate(()=>({open:document.getElementById('ai-chat-panel').classList.contains('open')}))));
console.log(logs.slice(0,4).join('\n')); await b.close();
