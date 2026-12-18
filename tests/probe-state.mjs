import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
for (const [t,url] of [['LIVE','https://dyarapp.vercel.app/'],['PORT','http://localhost:4220/']]) {
  const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
  await p.evaluateOnNewDocument(()=>{localStorage.clear();localStorage.setItem('fares_current_user',JSON.stringify({phone:'01012345678',isAdmin:false}));localStorage.setItem('diar_push_ask_n','3');});
  await p.goto(url,{waitUntil:'networkidle2',timeout:90000});
  await new Promise(r=>setTimeout(r,5000));
  console.log(t, JSON.stringify(await p.evaluate(()=>{
    let db=null; try{ db=JSON.parse(localStorage.getItem('fares_db_cache')||'null'); }catch(e){}
    const sc=document.getElementById('home-featured-scroll');
    return {cacheApproved: db&&db.approved?db.approved.length:0, cachePending: db&&db.pending?db.pending.length:0,
      featuredFlag: db&&db.approved?db.approved.filter(a=>a.featured).length:0,
      stripCards: sc?sc.children.length:0, stripKids: sc?sc.querySelectorAll('*').length:0,
      rootH: Math.round(document.getElementById('s-home').getBoundingClientRect().height)};
  })));
  await p.close();
}
await b.close();
