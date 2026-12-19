import puppeteer from 'puppeteer-core';
const [url]=process.argv.slice(2);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
const p=await b.newPage(); await p.setViewport({width:390,height:844});
await p.goto(url,{waitUntil:'networkidle2',timeout:90000});
await p.evaluate(()=>document.fonts.ready);
const m=await p.evaluate(async ()=>{
  const measure=(family,size)=>{
    const d=document.createElement('div');
    d.style.cssText=`position:absolute;visibility:hidden;white-space:nowrap;font-size:${size}px;font-family:${family}`;
    d.textContent='منصة ديار العقارية — إعلانك في الطريق 0123456789';
    document.body.appendChild(d); const w=d.getBoundingClientRect().width; d.remove(); return w;
  };
  const out={};
  for (const f of ["'Cairo'","Tahoma","'DejaVu Sans'","Arial","sans-serif"]) {
    out[f]={w100:measure(f,100)};
  }
  /* مقاييس الخط: صندوق السطر */
  const box=(family)=>{ const d=document.createElement('div'); d.style.cssText=`position:absolute;visibility:hidden;font-size:100px;font-family:${family}`; d.textContent='Hg'; document.body.appendChild(d); const h=d.getBoundingClientRect().height; d.remove(); return h; };
  for (const f of ["'Cairo'","Tahoma","'DejaVu Sans'","Arial"]) out[f].lineBox=box(f);
  return out;
});
console.log(JSON.stringify(m,null,1));
await b.close(); process.exit(0);
