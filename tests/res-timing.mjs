import puppeteer from 'puppeteer-core';
const [url]=process.argv.slice(2);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
const p=await b.newPage(); await p.setViewport({width:390,height:844});
const cdp=await p.createCDPSession(); await cdp.send('Network.enable');
await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1.6*1024*1024/8,uploadThroughput:750*1024/8});
await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
await p.goto(url,{waitUntil:'domcontentloaded',timeout:120000});
await new Promise(r=>setTimeout(r,2000));
const t=await p.evaluate(()=>{
  const nav=performance.getEntriesByType('navigation')[0];
  const res=performance.getEntriesByType('resource').map(r=>({n:r.name.split('/').pop().slice(0,40), start:Math.round(r.startTime), dur:Math.round(r.duration), size:r.transferSize}));
  const paints=performance.getEntriesByType('paint').map(p=>({n:p.name,t:Math.round(p.startTime)}));
  return {nav:{ttfb:Math.round(nav.responseStart), dcl:Math.round(nav.domContentLoadedEventEnd), html:nav.transferSize}, paints, slowest:res.sort((a,b)=>b.dur-a.dur).slice(0,6)};
});
console.log(JSON.stringify(t,null,1));
await b.close(); process.exit(0);
