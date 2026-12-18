import fs from 'node:fs';
const md = fs.readFileSync('/downloads/Dyar/COVERAGE.md','utf8');
const sec = md.split('### نصوص واجهة ناقصة')[1]?.split('###')[0] || '';
const rows = [...sec.matchAll(/^\| (.+?) \| (app\.js|index\.html|ai-assistant\.js) \|$/gm)].map(m=>m[1].trim());
const app = fs.readFileSync('/downloads/Dyar/app.js','utf8').split('\n');
const out = [];
for (const s of rows) {
  let line = -1;
  for (let i=0;i<app.length;i++) if (app[i].includes(s)) { line = i+1; break; }
  out.push({ s, line });
}
out.sort((a,b)=>a.line-b.line);
for (const o of out) console.log(String(o.line).padStart(5), o.s.slice(0,80));
console.log('TOTAL', out.length);
