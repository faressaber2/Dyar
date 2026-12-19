import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
const p=await b.newPage();
console.log('default:', await p.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches));
await p.emulateMediaFeatures([{name:'prefers-reduced-motion', value:'no-preference'}]);
console.log('after emulate:', await p.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches));
await b.close(); process.exit(0);
