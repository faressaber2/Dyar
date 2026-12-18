import fs from 'node:fs';
const md = fs.readFileSync('/downloads/Dyar/COVERAGE.md', 'utf8');
const sec = md.split('### نصوص واجهة ناقصة')[1]?.split('###')[0] || '';
const rows = [...sec.matchAll(/^\| (.+?) \| (app\.js|index\.html|ai-assistant\.js) \|$/gm)].map((m) => m[1].trim());
const app = fs.readFileSync('/downloads/Dyar/app.js', 'utf8').split('\n');
const fnAt = (i) => {
  for (let j = i; j >= 0; j--) {
    const m = app[j].match(/^\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/);
    if (m) return m[1];
  }
  return '(top)';
};
const groups = {};
for (const s of rows) {
  let line = -1;
  for (let i = 0; i < app.length; i++) if (app[i].includes(s)) { line = i; break; }
  const fn = line >= 0 ? fnAt(line) : '(multi-line)';
  (groups[fn] ||= []).push(s);
}
const sorted = Object.entries(groups).sort((a, b) => b[1].length - a[1].length);
for (const [fn, arr] of sorted) console.log(String(arr.length).padStart(3), fn, '::', arr.slice(0, 3).map((x) => x.slice(0, 40)).join(' | '));
console.log('GROUPS', sorted.length, 'TOTAL', rows.length);
