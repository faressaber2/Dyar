import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:true, args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
const page = await browser.newPage();
await page.setViewport({width:430,height:1200,deviceScaleFactor:2});
await page.evaluateOnNewDocument(() => {
  localStorage.setItem('fares_current_user', JSON.stringify({phone:'01012345678'}));
  localStorage.setItem('fares_broker_profile', JSON.stringify({name:'أحمد محمد',phone:'01012345678',accountType:'سمسار',linkedPhone:'01012345678',photo:'',verified:false}));
  localStorage.setItem('fares_db_cache', JSON.stringify({pending:[],approved:[{id:'ad_seed_1',propType:'apt',dealType:'rent',rentType:'يومي',region:'مدينة مطروح',price:'1500',size:'3',ownerName:'أحمد محمد',phone:'01012345678',submittedAt:'18/12/2026',submitterPhone:'01012345678',adCode:'1001',photos:[]}]}));
});
await page.goto('http://localhost:4180/', {waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,2000));
console.log(JSON.stringify(await page.evaluate(()=>{
  const tall=[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().height>3000).slice(0,6).map(e=>(e.id||'')+'|'+(e.className||'')+'|'+Math.round(e.getBoundingClientRect().height));
  return {docH:document.body.scrollHeight, tall};
})));
await page.click('[data-screen="myads"]');
await new Promise(r=>setTimeout(r,1000));
await page.screenshot({path:'/downloads/shots/myads-vp.png'});
const edit=await page.$('.mya-edit');
console.log('editBtn', !!edit);
if(edit){ await edit.click(); await new Promise(r=>setTimeout(r,800)); await page.screenshot({path:'/downloads/shots/edit-vp.png'});
  await page.evaluate(()=>{ const e=document.getElementById('edit-overlay'); if(e) e.classList.add('hidden'); });
  await new Promise(r=>setTimeout(r,400));
  const star=await page.$('.mya-star'); if(star){ await star.click(); await new Promise(r=>setTimeout(r,800)); await page.screenshot({path:'/downloads/shots/pay-vp.png'}); }
}
await browser.close();
