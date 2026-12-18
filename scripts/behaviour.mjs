/* ════════════════════════════════════════════════════════════════
   تدقيق سلوكي: نشغّل دوال الأصل الحقيقية (من app.js في VM) جنب نظيرها
   في النسخة الجديدة على نفس المدخلات ونقارن الناتج.

   التصنيف لكل دالة:
     TESTED-MATCHING  — كل الحالات متطابقة
     TESTED-DIFFERENT — فيه حالة مختلفة (بنطبع أول مدخل فاشل)
     UNTESTED         — مش ممكن نعزلها (DOM/شبكة/مؤقتات) أو مالهاش نظير مُصدَّر

   التشغيل: node scripts/behaviour.mjs   (بيلحق قسم في COVERAGE.md)
   ════════════════════════════════════════════════════════════════ */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { build } from 'esbuild';

const ROOT = path.resolve(import.meta.dirname, '..');
const APP = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');

/* ── استخراج جسم الدالة بمطابقة الأقواس ── */
function grabFunction(src, name) {
  const start = src.indexOf('function ' + name + '(');
  if (start === -1) return null;
  let i = src.indexOf('{', start);
  let depth = 0;
  for (; i < src.length; i++) {
    const c = src[i];
    if (c === '"' || c === "'" || c === '`') {
      const q = c;
      for (i++; i < src.length; i++) { if (src[i] === '\\') { i++; continue; } if (src[i] === q) break; }
      continue;
    }
    if (c === '{') depth++;
    else if (c === '}') { depth--; if (depth === 0) return src.slice(start, i + 1); }
  }
  return null;
}

/* ── كل الدوال المسمّاة في الأصل ── */
const names = [...new Set([...APP.matchAll(/^\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/gm)].map((m) => m[1]))].sort();

/* ── فلتر العزل: الدوال اللي مش بتلمس DOM/شبكة/مؤقتات ── */
const IMPURE = /\bdocument\b|\bwindow\b|localStorage|sessionStorage|\bfetch\(|setTimeout|setInterval|new Promise|\bawait\b|firebase|Firebase|\btoast\(|\balert\(|getElementById|querySelector|addEventListener|\bself\.|\bcaches\./;
function arityOf(src) {
  const m = src.match(/function\s+[A-Za-z_$][\w$]*\s*\(([^)]*)\)/);
  if (!m || !m[1].trim()) return 0;
  return m[1].split(',').filter((x) => x.trim()).length;
}

/* ── تحميل النسخة الجديدة: كل الوحدات اللي فيها دوال نقية ── */
async function loadPort() {
  const mods = [
    'src/lib/pure/price.ts', 'src/lib/pure/labels.ts', 'src/lib/pure/adDoc.ts', 'src/lib/pure/adMsg.ts',
    'src/utils/arabic.ts', 'src/utils/crypto.ts', 'src/lib/ads.ts', 'src/lib/pure/listing.ts', 'src/lib/pure/stats.ts', 'src/lib/pure/phone.ts',
  ].filter((f) => fs.existsSync(path.join(ROOT, f)));
  const entry = path.join(ROOT, 'scripts/.port-all.ts');
  fs.writeFileSync(entry, mods.map((m) => `export * from '../${m.replace(/\.tsx?$/, '')}';`).join('\n'));
  const out = path.join(ROOT, 'scripts/.port-all.mjs');
  await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'silent' });
  const mod = await import('file://' + out + '?t=' + Date.now());
  fs.rmSync(entry, { force: true });
  fs.rmSync(out, { force: true });
  return mod;
}

/* ── مدخلات مولّدة: نجرّب أنواع مختلفة لكل وسيط ── */
const SAMPLES = ['', '0', '12', '105', 'شقة', 'شقه', 'ارض', 'abc', '  ', '2,500,000', '١٢٣', 'MT-105', 'أرض في الضبعة'];
const SAMPLE_VALUES = [0, 1, 5, -3, 2.5, true, false, null, undefined, [], ['شقة'], {}, { propType: 'apt' }];

function* casesFor(arity) {
  if (arity === 0) { yield []; return; }
  if (arity === 1) { for (const s of SAMPLES) yield [s]; for (const v of SAMPLE_VALUES) yield [v]; return; }
  if (arity === 2) {
    for (const a of SAMPLES.slice(0, 8)) for (const b of SAMPLES.slice(0, 8)) yield [a, b];
    yield [0, 5]; yield [5, 0]; yield [null, 'x'];
    return;
  }
  for (const a of SAMPLES.slice(0, 4)) for (const b of SAMPLES.slice(0, 4)) for (const c of SAMPLES.slice(0, 4)) yield [a, b, c];
}


/* ── استخراج تعريف أي اسم (دالة أو var) من app.js لحل الاعتماديات ── */
function grabDefinition(name) {
  const fn = grabFunction(APP, name);
  if (fn) return fn;
  const re = new RegExp('var\\s+' + name + '\\s*=');
  const m = re.exec(APP);
  if (!m) return null;
  let i = m.index, depth = 0, q = null;
  for (; i < APP.length; i++) {
    const c = APP[i];
    if (q) { if (c === '\\') { i++; continue; } if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') { q = c; continue; }
    if (c === '{' || c === '[' || c === '(') depth++;
    if (c === '}' || c === ']' || c === ')') depth--;
    if (c === ';' && depth === 0) return APP.slice(m.index, i + 1);
  }
  return null;
}

/* ── تشغيل الأصل مع حل الاعتماديات تلقائيًا (ReferenceError → نجيب التعريف من app.js) ── */
function collectDeps(src, depth = 3) {
  const out = [];
  const have = new Set();
  let frontier = [src];
  for (let d = 0; d < depth; d++) {
    const next = [];
    for (const text of frontier) {
      for (const m of text.matchAll(/\b([A-Za-z_$][\w$]*)\b/g)) {
        const id = m[1];
        if (have.has(id)) continue;
        have.add(id);
        const def = grabDefinition(id);
        if (def) { out.push(def); next.push(def); }
      }
    }
    frontier = next;
  }
  return out;
}

function runOriginal(name, src) {
  const prelude = collectDeps(src);
  const seen = new Set();
  for (let attempt = 0; attempt < 8; attempt++) {
    const ctx = vm.createContext({ console, Math, Date, JSON, String, Number, parseInt, parseFloat, isNaN, Array, Object });
    try {
      /* كل تعريف لوحده — أي تعريف بيلبس DOM بيتخطى من غير ما يوقف الباقي */
      for (const def of prelude) { try { vm.runInContext(def, ctx); } catch (e) {} }
      vm.runInContext(src + `;this.__f = ${name};`, ctx);
      return { fn: ctx.__f, missing: null };
    } catch (e) {
      const m = String(e && e.message || '').match(/^(\w+) is not defined/);
      if (!m || seen.has(m[1])) return { fn: null, missing: m ? m[1] : String(e && e.message) };
      seen.add(m[1]);
      const def = grabDefinition(m[1]);
      if (!def) return { fn: null, missing: m[1] };
      prelude.push(def);
    }
  }
  return { fn: null, missing: 'اعتماديات كتير' };
}

const outcome = (fn, args) => {
  try { return { ok: true, v: JSON.stringify(fn(...args)) }; }
  catch (e) { return { ok: false, v: 'THROW:' + (e && e.message ? String(e.message).slice(0, 60) : 'error') }; }
};

const norm = (n) => String(n).replace(/^_+/, '').replace(/_/g, '').toLowerCase();
const port = await loadPort();
const portFns = new Map();
for (const [k, v] of Object.entries(port)) if (typeof v === 'function') portFns.set(norm(k), v);

const rows = [];
for (const name of names) {
  const src = grabFunction(APP, name);
  if (!src) continue;
  const arity = arityOf(src);
  const body = src;
  if (arity > 3) { rows.push({ name, status: 'UNTESTED', why: 'أكتر من 3 وسائط — المدخلات المولّدة مش هتغطيها' }); continue; }
  if (IMPURE.test(body)) { rows.push({ name, status: 'UNTESTED', why: 'بتلمس DOM/شبكة/مؤقتات — مش قابلة للعزل' }); continue; }
  const pf = portFns.get(norm(name));
  if (!pf) { rows.push({ name, status: 'UNTESTED', why: 'مالهاش نظير مُصدَّر في src/ بنفس الاسم' }); continue; }

  /* نشغّل الأصل في VM معتمدين على دوال مساعدة بسيطة لو احتاجها */
  const loaded = runOriginal(name, src);
  if (!loaded.fn) {
    rows.push({ name, status: 'UNTESTED', why: 'تعذّر تحميلها في VM: ' + String(loaded.missing).slice(0, 60) });
    continue;
  }
  const orig = loaded.fn;

  /* لو التوقيع مختلف (المنقول بياخد وسائط أقل) المقارنة مش عادلة — نسجّلها UNTESTED بسبب التوقيع */
  if (arity > 0 && typeof pf.length === 'number' && pf.length > 0 && pf.length < arity) {
    rows.push({ name, status: 'UNTESTED', why: 'توقيع مختلف: الأصل ' + arity + ' وسائط والمنقول ' + pf.length });
    continue;
  }

  let tested = 0, firstBad = null;
  for (const args of casesFor(arity)) {
    const a = outcome(orig, args);
    const b = outcome(pf, args);
    tested++;
    if (a.v !== b.v) { firstBad = { args, a: a.v, b: b.v }; break; }
  }
  if (firstBad) rows.push({ name, status: 'TESTED-DIFFERENT', why: JSON.stringify(firstBad.args).slice(0, 60), a: firstBad.a, b: firstBad.b, tested });
  else rows.push({ name, status: 'TESTED-MATCHING', why: '', tested });
}

const count = (s) => rows.filter((r) => r.status === s).length;
const summary = {
  total: rows.length,
  matching: count('TESTED-MATCHING'),
  different: count('TESTED-DIFFERENT'),
  untested: count('UNTESTED'),
};

const md = [];
md.push('## تدقيق سلوكي: الأصل مقابل المنقول');
md.push('');
md.push('> كل رقم هنا من تشغيل فعلي: دالة الأصل بتتنفّذ من `app.js` في VM، ونظيرها في `src/` بيتنفّذ على نفس المدخلات المولّدة، والمقارنة على الناتج (أو على الخطأ نفسه).');
md.push('');
md.push('| التصنيف | العدد |');
md.push('|---|---|');
md.push(`| إجمالي الدوال في الأصل | ${summary.total} |`);
md.push(`| **مُثبَتة سلوكيًا (TESTED-MATCHING)** | **${summary.matching}** |`);
md.push(`| مختلفة (TESTED-DIFFERENT) | ${summary.different} |`);
md.push(`| مش قابلة للعزل (UNTESTED) | ${summary.untested} |`);
md.push('');
if (summary.different) {
  md.push('### دوال مختلفة');
  md.push('');
  md.push('| الدالة | أول مدخل فاشل | الأصل | المنقول |');
  md.push('|---|---|---|---|');
  for (const r of rows.filter((x) => x.status === 'TESTED-DIFFERENT')) {
    md.push(`| \`${r.name}\` | ${String(r.why).replace(/\|/g, '\\|')} | ${String(r.a).replace(/\|/g, '\\|').slice(0, 80)} | ${String(r.b).replace(/\|/g, '\\|').slice(0, 80)} |`);
  }
  md.push('');
}
md.push('### أسباب عدم القدرة على العزل');
md.push('');
const why = {};
for (const r of rows.filter((x) => x.status === 'UNTESTED')) {
  const k = r.why.includes('DOM') ? 'DOM/شبكة/مؤقتات'
    : r.why.includes('نظير') ? 'مالهاش نظير مُصدَّر بنفس الاسم'
    : r.why.includes('VM') ? 'تعذّر التحميل في VM'
    : 'وسائط أكتر من 3';
  why[k] = (why[k] || 0) + 1;
}
for (const [k, v] of Object.entries(why).sort((a, b) => b[1] - a[1])) md.push(`- ${k}: **${v}**`);
md.push('');
md.push('### دوال نقية مالهاش نظير مُصدَّر (مرشحة للاستخراج)');
md.push('');
const noExport = rows.filter((r) => r.status === 'UNTESTED' && r.why.includes('نظير'));
md.push(noExport.length ? noExport.map((r) => '`' + r.name + '`').join(' · ') : '—');
md.push('');
md.push('### الدوال المُثبَتة');
md.push('');
md.push(rows.filter((r) => r.status === 'TESTED-MATCHING').map((r) => '`' + r.name + '`').join(' · ') || '—');
md.push('');

const cov = path.join(ROOT, 'COVERAGE.md');
const prev = fs.existsSync(cov) ? fs.readFileSync(cov, 'utf8') : '';
const marker = '## تدقيق سلوكي: الأصل مقابل المنقول';
const base = prev.includes(marker) ? prev.slice(0, prev.indexOf(marker)) : prev;
fs.writeFileSync(cov, base + md.join('\n'));
console.log(JSON.stringify(summary, null, 1));
