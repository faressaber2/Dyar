import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--lang=ar-EG']});
const page=await b.newPage(); await page.setViewport({width:430,height:900,deviceScaleFactor:2});
await page.goto('https://dyarapp.vercel.app/',{waitUntil:'networkidle2',timeout:60000});
await new Promise(r=>setTimeout(r,3500));
console.log(JSON.stringify(await page.evaluate(()=>({
  inputs:[...document.querySelectorAll('input')].map(i=>({id:i.id,ph:i.placeholder,type:i.type})).slice(0,10),
  btns:[...document.querySelectorAll('button')].map(b=>({id:b.id,t:b.textContent.trim().slice(0,18)})).filter(x=>x.id||x.t).slice(0,14),
  overlays:[...document.querySelectorAll('[id$="overlay"],[id$="-modal"]')].map(e=>({id:e.id,cls:e.className})).slice(0,10)
})),null,1));
await b.close();
