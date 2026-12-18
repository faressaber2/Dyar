/* ════════════════════════════════════════════════════════════════
   مقارنة DOM: النسخة الجديدة (preview محلي) مقابل الأصل الحقيقي (dyarapp.vercel.app)
   نفس البيانات (نفس مشروع Firestore) ونفس المقاس، وبعد كل خطوة تفاعل.

   التشغيل:
     npx vite build && npx vite preview --port 4180 &
     node scripts/dom-diff.mjs

   الناتج: سطر لكل شاشة (متطابقة / عدد الاختلافات + أول فروق)، وبيلحق قسم في COVERAGE.md
   ════════════════════════════════════════════════════════════════ */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(import.meta.dirname, '..');
const ORIGINAL = process.env.ORIGINAL_URL || 'https://dyarapp.vercel.app/';
const PORT = process.env.PORT_URL || 'http://localhost:4180/';

/* مستخدم وهمي — قراءة فقط، مش بنلمس قاعدة بياناته */
const FAKE_USER = { phone: '01012345678', name: 'فارس صابر', accountType: 'مالك' };
const FAKE_PROFILE = { name: 'فارس صابر', phone: '01012345678', linkedPhone: '01012345678', accountType: 'مالك', photo: '' };

/* ── تطبيع DOM: تاج + خصائص مرتبة + نص مضغوط، بدون أشياء متغيّرة ── */
const canonScript = () => {
  const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'LINK', 'META']);
  const SKIP_ATTR = /^(style|src|srcset|href|nonce|integrity|aria-owns|aria-activedescendant)$/i;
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
  const root = document.querySelector('.screen.active')
    || document.querySelector('.screen')
    || document.querySelector('#app')
    || document.body;
  walk(root, 0);
  return out;
};

/* ── فرق سطر بسطر: نرجّع أول الفروق وعددها ── */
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

async function openApp(url) {
  const page = await browser.newPage();
  await page.setViewport({ width: 420, height: 900, deviceScaleFactor: 1 });
  await page.evaluateOnNewDocument((u, p) => {
    try {
      localStorage.setItem('fares_current_user', JSON.stringify(u));
      localStorage.setItem('fares_broker_profile', JSON.stringify(p));
    } catch (e) {}
  }, FAKE_USER, FAKE_PROFILE);
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 2500));
  return page;
}

/* نفس التنقل في النسختين: دالة go العامة (موجودة في الأصل وفي الجسر) */
const goScreen = async (page, id) => {
  await page.evaluate((s) => {
    try { if (typeof window.go === 'function') { window.go(s); return; } } catch (e) {}
    const nav = Array.from(document.querySelectorAll('.nav-btn, .bottom-nav button'))
      .find((b) => (b.getAttribute('data-screen') || '') === s);
    if (nav) nav.click();
  }, id);
  await new Promise((r) => setTimeout(r, 1400));
};

const SCREENS = [
  { key: 'home', id: 'home' },
  { key: 'listings', id: 'listings' },
  { key: 'add', id: 'add' },
  { key: 'myads', id: 'myads' },
  { key: 'account', id: 'account' },
];

const results = [];
for (const s of SCREENS) {
  let row = { screen: s.key, status: 'ERROR', diffs: 0, sample: [] };
  try {
    const [a, b] = await Promise.all([openApp(ORIGINAL), openApp(PORT)]);
    await goScreen(a, s.id);
    await goScreen(b, s.id);
    const [da, db] = await Promise.all([
      a.evaluate(canonScript),
      b.evaluate(canonScript),
    ]);
    const d = diffLines(da, db);
    const identical = da.length === db.length && d.length === 0;
    row = { screen: s.key, status: identical ? 'IDENTICAL' : 'DIFFERENT', linesOriginal: da.length, linesPort: db.length, diffs: d.length, sample: d };
    await a.close(); await b.close();
  } catch (e) {
    row = { screen: s.key, status: 'ERROR', why: String(e && e.message || e).slice(0, 120), diffs: 0, sample: [] };
  }
  results.push(row);
  console.log(s.key, row.status, row.diffs || 0);
}

const identical = results.filter((r) => r.status === 'IDENTICAL').length;
const md = [];
md.push('## مقارنة DOM: النسخة الجديدة مقابل الأصل الحقيقي');
md.push('');
md.push(`> كل شاشة بتتفتح في نفس المتصفح ونفس المقاس (420×900) على الأصل \`${ORIGINAL}\` وعلى النسخة الجديدة، بنفس المستخدم الوهمي (قراءة فقط)، والـ DOM بيتطبّع (خصائص مرتبة، بدون style/src، نص مضغوط) وبعدين بيتقارن سطر بسطر.`);
md.push('');
md.push(`**${identical} من ${results.length}** شاشة متطابقة.`);
md.push('');
md.push('| الشاشة | الحالة | سطور الأصل | سطور النسخة | أول الفروق |');
md.push('|---|---|---|---|---|');
for (const r of results) {
  md.push(`| ${r.screen} | ${r.status}${r.why ? ' — ' + r.why : ''} | ${r.linesOriginal ?? '-'} | ${r.linesPort ?? '-'} | ${r.diffs} |`);
}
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
console.log(JSON.stringify({ identical, total: results.length, screens: results.map((r) => r.screen + ':' + r.status) }, null, 1));
await browser.close();
