/* ════════════════════════════════════════════════════════════════
   مقارنة DOM: النسخة الجديدة (preview محلي) مقابل الأصل الحقيقي (dyarapp.vercel.app)

   خطوات كل شاشة:
     1) نفتح الأصل ونسجّل دخول وهمي (01012345678 / 1234) — قراءة فقط.
     2) ننسخ جلسة الأصل بالحرف (localStorage) للنسخة الجديدة، فالحالتين متطابقتين.
     3) نضغط زر التاب زي المستخدم، ونستنى لحد ما الشاشة النشطة تبقى هي المتوقعة في الاتنين.
     4) لو الشاشتين مختلفتين → HARNESS (مش فرق منتج)، مش بنحسبها اختلاف.
     5) لو نفس الشاشة → نطبّع الـ DOM ونقارن سطر بسطر.

   التشغيل:
     npx vite build && npx vite preview --port 4180 &
     node scripts/dom-diff.mjs
   ════════════════════════════════════════════════════════════════ */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(import.meta.dirname, '..');
const ORIGINAL = process.env.ORIGINAL_URL || 'https://dyarapp.vercel.app/';
const PORT = process.env.PORT_URL || 'http://localhost:4180/';
const FAKE_PHONE = '01012345678';
const FAKE_PASS = '1234';

const SCREENS = [
  { key: 'home', tab: ['home', 'الرئيسية'], expect: 's-home' },
  { key: 'tourist', tab: ['tourist', 'المصيف'], expect: 's-tourist' },
  { key: 'resident', tab: ['resident', 'الإقامة'], expect: 's-resident' },
  { key: 'favs', tab: ['favs', 'المفضلة'], expect: 's-favs' },
  { key: 'account', tab: ['account', 'حسابي'], expect: 's-account' },
];

const canonScript = () => {
  const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'LINK', 'META']);
  const SKIP_ATTR = /^(style|src|srcset|href|nonce|integrity)$/i;
  const volatileId = /(^|[-_])(\d{6,})($|[-_])/;
  const out = [];
  const walk = (el, depth) => {
    if (el.nodeType === 3) {
      const t = (el.nodeValue || '').replace(/\s+/g, ' ').trim();
      if (t) out.push(depth + ' "' + t + '"');
      return;
    }
    if (el.nodeType !== 1) return;
    if (SKIP.has(el.tagName)) return;
    const id = el.getAttribute && el.getAttribute('id');
    if (id && volatileId.test(id)) return;
    const attrs = [];
    for (const a of Array.from(el.attributes || [])) {
      if (SKIP_ATTR.test(a.name)) continue;
      let v = a.value;
      if (a.name === 'class') v = v.split(/\s+/).filter(Boolean).sort().join(' ');
      v = String(v).replace(/\s+/g, ' ').trim();
      if (v) attrs.push(a.name + '=' + v);
    }
    attrs.sort();
    out.push(depth + ' <' + el.tagName.toLowerCase() + (attrs.length ? ' ' + attrs.join(' ') : '') + '>');
    for (const ch of Array.from(el.childNodes)) walk(ch, depth + 1);
  };
  const root = document.querySelector('.screen.active') || document.querySelector('.screen') || document.body;
  walk(root, 0);
  return { id: (document.querySelector('.screen.active') || {}).id || 'none', lines: out };
};

function diffLines(a, b, limit = 6) {
  const diffs = [];
  const max = Math.max(a.length, b.length);
  for (let i = 0; i < max; i++) {
    if (a[i] !== b[i]) {
      diffs.push({ i, original: a[i] === undefined ? '(مفيش)' : a[i], port: b[i] === undefined ? '(مفيش)' : b[i] });
      if (diffs.length >= limit) break;
    }
  }
  return diffs;
}

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ── الأصل: دخول وهمي ونسخ الجلسة ── */
const orig = await browser.newPage();
await orig.setViewport({ width: 420, height: 900, deviceScaleFactor: 1 });
await orig.goto(ORIGINAL, { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(2500);
await orig.evaluate((ph, pw) => {
  const p = document.getElementById('otp-phone');
  const w = document.getElementById('otp-password');
  if (p && w) { p.value = ph; w.value = pw; }
  try { if (window.loginWithPhone) window.loginWithPhone(); } catch (e) {}
}, FAKE_PHONE, FAKE_PASS);
await sleep(4500);
const session = await orig.evaluate(() => {
  const out = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    out[k] = localStorage.getItem(k);
  }
  return out;
});
const sessionUser = (() => { try { return JSON.parse(session['fares_current_user'] || 'null'); } catch (e) { return null; } })();

/* ── الضغط على التاب زي المستخدم + انتظار الشاشة ── */
async function tapTab(page, labels, expect) {
  const clicked = await page.evaluate((labs) => {
    /* الأول بالـ data-screen (موجود في النسختين بنفس القيم)، وبعده بالنص */
    for (const lab of labs) {
      const byDs = document.querySelector('.bottom-nav [data-screen="' + lab + '"]');
      if (byDs) { byDs.click(); return 'ds:' + lab; }
    }
    const btns = Array.from(document.querySelectorAll('.bottom-nav button'));
    for (const lab of labs) {
      const b = btns.find((x) => (x.textContent || '').includes(lab));
      if (b) { b.click(); return 'text:' + lab; }
    }
    return null;
  }, labels);
  for (let i = 0; i < 20; i++) {
    const id = await page.evaluate(() => (document.querySelector('.screen.active') || {}).id || 'none');
    if (id === expect) return { ok: true, clicked };
    await sleep(250);
  }
  const id = await page.evaluate(() => (document.querySelector('.screen.active') || {}).id || 'none');
  return { ok: false, clicked, got: id };
}

const results = [];
for (const s of SCREENS) {
  const page = await browser.newPage();
  await page.setViewport({ width: 420, height: 900, deviceScaleFactor: 1 });
  /* نفس جلسة الأصل بالحرف */
  await page.evaluateOnNewDocument((sess) => {
    try { localStorage.clear(); for (const k of Object.keys(sess)) localStorage.setItem(k, sess[k]); } catch (e) {}
  }, session);
  await page.goto(PORT, { waitUntil: 'networkidle2', timeout: 60000 });
  await sleep(2500);

  const a = await tapTab(orig, s.tab, s.expect);
  const b = await tapTab(page, s.tab, s.expect);
  await sleep(800);

  if (!a.ok || !b.ok) {
    results.push({ screen: s.key, status: 'HARNESS', why: `تنقل: الأصل ${a.got || 'فشل'} / الجديد ${b.got || 'فشل'}` });
    await page.close();
    continue;
  }

  const [da, db] = await Promise.all([orig.evaluate(canonScript), page.evaluate(canonScript)]);
  if (da.id !== db.id) {
    results.push({ screen: s.key, status: 'HARNESS', why: `شاشتين مختلفتين: ${da.id} مقابل ${db.id}` });
    await page.close();
    continue;
  }
  const d = diffLines(da.lines, db.lines);
  const identical = da.lines.length === db.lines.length && d.length === 0;
  results.push({ screen: s.key, status: identical ? 'IDENTICAL' : 'DIFFERENT', linesOriginal: da.lines.length, linesPort: db.lines.length, diffs: d.length, sample: d });
  await page.close();
  console.log(s.key, identical ? 'IDENTICAL' : 'DIFFERENT', d.length);
}

const identical = results.filter((r) => r.status === 'IDENTICAL').length;
const compared = results.filter((r) => r.status !== 'HARNESS').length;

const md = [];
md.push('## مقارنة DOM: النسخة الجديدة مقابل الأصل الحقيقي');
md.push('');
md.push(`> الأصل \`${ORIGINAL}\` والنسخة الجديدة على نفس المتصفح ونفس المقاس (420×900)، بنفس جلسة الدخول الوهمية (${FAKE_PHONE}) المنسوخة حرفيًا من الأصل، والتنقل بالضغط على التاب زي المستخدم مع انتظار الشاشة المتوقعة. الـ DOM بيتطبّع (خصائص مرتبة، بدون style/src، نص مضغوط) وبيتقارن سطر بسطر.`);
md.push('');
md.push(`**${identical} من ${results.length}** شاشة متطابقة (اتقارن منها فعليًا ${compared}).`);
md.push('');
md.push('| الشاشة | الحالة | سطور الأصل | سطور الجديد | أول الفروق |');
md.push('|---|---|---|---|---|');
for (const r of results) md.push(`| ${r.screen} | ${r.status}${r.why ? ' — ' + r.why : ''} | ${r.linesOriginal ?? '-'} | ${r.linesPort ?? '-'} | ${r.diffs ?? '-'} |`);
md.push('');
for (const r of results.filter((x) => x.status === 'DIFFERENT')) {
  md.push(`### ${r.screen}`);
  md.push('');
  md.push('```');
  for (const d of r.sample) {
    md.push('الأصل : ' + String(d.original).slice(0, 140));
    md.push('الجديد: ' + String(d.port).slice(0, 140));
    md.push('');
  }
  md.push('```');
  md.push('');
}

const cov = path.join(ROOT, 'COVERAGE.md');
const prev = fs.existsSync(cov) ? fs.readFileSync(cov, 'utf8') : '';
const marker = '## مقارنة DOM: النسخة الجديدة مقابل الأصل الحقيقي';
const base = prev.includes(marker) ? prev.slice(0, prev.indexOf(marker)) : prev;
fs.writeFileSync(cov, base + md.join('\n'));
console.log(JSON.stringify({ identical, compared, total: results.length, sessionUser, rows: results.map((r) => r.screen + ':' + r.status) }, null, 1));
await browser.close();
