import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
for (const [t,url] of [['LIVE','https://dyarapp.vercel.app/'],['PORT','http://localhost:4221/']]) {
  const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
  await p.evaluateOnNewDocument(()=>{localStorage.clear();localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678',isAdmin:false}));localStorage.setItem('diar_push_ask_n','3');});
  await p.goto(url,{waitUntil:'networkidle2',timeout:90000});
  await new Promise(r=>setTimeout(r,5000));
  console.log(t, JSON.stringify(await p.evaluate(()=>{
    const keys=Object.keys(localStorage).filter(k=>/rv|recent|view/i.test(k));
    const vals={}; keys.forEach(k=>{ vals[k]=String(localStorage.getItem(k)).slice(0,120); });
    return {keys:vals};
  })));
  await p.close();
}
await b.close();
