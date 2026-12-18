import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars','--lang=ar-EG']});
const page=await b.newPage(); await page.setViewport({width:430,height:900,deviceScaleFactor:2});
await page.goto('https://dyarapp.vercel.app/',{waitUntil:'networkidle2',timeout:60000});
await new Promise(r=>setTimeout(r,3000));
// login
const has=await page.evaluate(()=>!!document.getElementById('login-phone'));
console.log('login input?',has);
if(has){
  await page.evaluate(()=>{const p=document.getElementById('login-phone');p.value='01012345678';p.dispatchEvent(new Event('input',{bubbles:true}));const w=document.getElementById('login-pass')||document.getElementById('login-password');if(w){w.value='1234';w.dispatchEvent(new Event('input',{bubbles:true}));}});
  await page.evaluate(()=>{const btn=document.getElementById('login-submit')||document.querySelector('#login-overlay button');if(btn)btn.click();});
  await new Promise(r=>setTimeout(r,4000));
}
console.log('state',JSON.stringify(await page.evaluate(()=>({fab:(document.getElementById('ai-fab')||{}).style?.display,user:localStorage.getItem('fares_current_user')?.slice(0,60)}))));
await page.evaluate(()=>{const f=document.getElementById('ai-fab');if(f)f.click();});
await new Promise(r=>setTimeout(r,1200));
console.log('panel',JSON.stringify(await page.evaluate(()=>({open:(document.getElementById('ai-chat-panel')||{className:''}).className,msgs:document.querySelectorAll('#ai-messages .ai-msg').length}))));
await page.screenshot({path:'/downloads/shots/live-ai.png'});
await b.close();
