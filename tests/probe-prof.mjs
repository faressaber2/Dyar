import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
for (const [t,url] of [['LIVE','https://dyarapp.vercel.app/'],['PORT','http://localhost:4233/']]) {
  const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
  await p.evaluateOnNewDocument(()=>{localStorage.clear();localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678',isAdmin:false}));localStorage.setItem('diar_push_ask_n','3');localStorage.setItem('fares_favs',JSON.stringify(['dummy_1793777101496_196']));});
  await p.goto(url,{waitUntil:'networkidle2',timeout:90000});
  await new Promise(r=>setTimeout(r,5000));
  console.log(t, JSON.stringify(await p.evaluate(()=>{
    let prof=null; try{ prof=JSON.parse(localStorage.getItem('fares_broker_profile')||'null'); }catch(e){}
    const card=document.getElementById('broker-home-card');
    const feat=document.getElementById('home-featured-section');
    const myads=document.getElementById('my-ads-card');
    return {profile: prof? {name:prof.name, type:prof.accountType} : null,
      brokerCard: card?getComputedStyle(card).display:'?', featured: feat?getComputedStyle(feat).display:'?',
      myAdsCard: myads?getComputedStyle(myads).display:'?', myAdsH: myads?Math.round(myads.getBoundingClientRect().height):0};
  })));
  await p.close();
}
await b.close();
