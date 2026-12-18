/* ════════════════════════════════════════════════════════════════
   اختبارات تفاضلية: بنشغّل دوال الأصل من app.js نفسه جنب النسخة المنقولة،
   على نفس المدخلات، ونقارن الناتج حرف بحرف. أي فرق بيطلع في التقرير ويفشل الاختبار.

   التشغيل: npm run test:parity
   ════════════════════════════════════════════════════════════════ */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { build } from 'esbuild';

const ROOT = path.resolve(import.meta.dirname, '..');
const APP = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');

/* ── استخراج دالة من app.js بمطابقة الأقواس ── */
function grabFunction(src, name) {
  const start = src.indexOf('function ' + name + '(');
  if (start === -1) throw new Error('مش لاقي الدالة في app.js: ' + name);
  let i = src.indexOf('{', start);
  let depth = 0;
  for (; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}') { depth--; if (depth === 0) return src.slice(start, i + 1); }
  }
  throw new Error('مش لاقي نهاية الدالة: ' + name);
}

/* ── تشغيل كود الأصل في sandbox بسيط ── */
function runOriginal(fnSources, globals = {}) {
  const ctx = vm.createContext({
    console,
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    document: { getElementById: () => null, querySelectorAll: () => [], querySelector: () => null },
    toast: () => {},
    ...globals,
  });
  vm.runInContext(fnSources.join('\n') + '\n;this.__api = {' + Object.keys(globals.__names || {}).join(',') + '};', ctx);
  return ctx;
}

/* ── تحميل النسخة المنقولة (بعد bundling بالـ esbuild) ── */
async function loadPort() {
  const entry = path.join(ROOT, 'tests/.port-entry.ts');
  fs.writeFileSync(entry, `
export * from '../src/lib/pure/price';
export * from '../src/lib/pure/labels';
export * from '../src/lib/pure/adDoc';
export * from '../src/lib/pure/adMsg';
export * from '../src/lib/ads';
`);
  const out = path.join(ROOT, 'tests/.port-bundle.mjs');
  await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'silent' });
  const mod = await import('file://' + out + '?t=' + Date.now());
  fs.rmSync(entry, { force: true });
  fs.rmSync(out, { force: true });
  return mod;
}

/* ── تقرير ── */
const results = [];
function check(name, cases) {
  const bad = cases.filter((c) => c.actual !== c.expected);
  results.push({ name, total: cases.length, bad });
}

/* ════════════ 1) الأرقام والسعر ════════════ */
function testPrice(port) {
  /* _AR معرّفة في app.js قبل الدالتين، فبناخدها معاهم */
  const arLine = (APP.match(/var _AR\s*=\s*\[[^\]]*\];/) || ['var _AR=[];'])[0];
  const src = [arLine, grabFunction(APP, '_toAr'), grabFunction(APP, '_toEn')].join('\n');
  const ctx = vm.createContext({ console });
  vm.runInContext(src, ctx);

  const inputs = ['0', '5', '1234', '1250000', '١٢٣٤', '٠', '  42  ', '12a34', '', '000123', '9876543210'];
  const ar = [], en = [];
  for (const v of inputs) {
    ar.push({ input: v, expected: ctx._toAr(v), actual: port.toAr(v) });
    en.push({ input: v, expected: String(ctx._toEn(v)), actual: String(port.toEn(v)) });
  }
  check('toAr (أرقام عربية)', ar);
  check('toEn (أرقام إنجليزية)', en);

  /* formatPriceInput: نفس حساب الأصل (أرقام فقط → عربي بفاصلة) */
  const fmt = inputs.map((v) => {
    const raw = String(ctx._toEn(v)).replace(/[^\d]/g, '');
    const num = parseInt(raw, 10);
    const expected = (raw === '' || isNaN(num)) ? '' : ctx._toAr(num.toLocaleString('ar-EG'));
    return { input: v, expected, actual: port.formatPriceValue(v) };
  });
  check('formatPriceValue', fmt);
}

/* ════════════ 2) خرائط أسماء الخدمات ════════════ */
function testLabels(port) {
  const m2767 = APP.match(/var lm=\{([^}]*)\};/);
  const line7350 = APP.match(/elev:'🛗 أسانسير',park:'🚗 جراج'[\s\S]*?\};/);
  if (!m2767 || !line7350) throw new Error('مش لاقي خرائط lm في app.js');

  const parse = (body) => {
    const out = {};
    for (const m of body.matchAll(/(\w+):'([^']*)'/g)) out[m[1]] = m[2];
    return out;
  };
  const origChips = parse(m2767[1]);
  const origModal = parse(line7350[0]);

  check('LMAP (شيبس الخدمات)', Object.keys(origChips).map((k) => ({ input: k, expected: origChips[k], actual: port.LMAP[k] })));
  check('SERVICE_LABELS (مودال العقار)', Object.keys(origModal).map((k) => ({ input: k, expected: origModal[k], actual: port.SERVICE_LABELS[k] })));

  /* ملخص الخدمات: نفس بناء showRest */
  const combos = [['water', 'elec'], ['water', 'elec', 'park'], [], ['seaview', 'pool', 'sec', 'elev'], ['unknown_key']];
  check('servicesSummary', combos.map((keys) => {
    const labels = keys.map((k) => origChips[k] || k);
    const expected = labels.length ? '✅ ' + labels.join(' · ') : '';
    return { input: keys.join(','), expected, actual: port.servicesSummary(keys) };
  }));
}

/* ════════════ 3) شكل مستند الإعلان ════════════ */
function testAdDoc(port) {
  const src = grabFunction(APP, '_upsertAdSB');
  const keysLine = src.match(/\{([\s\S]*?)\}\)/);
  const origKeys = [...(keysLine ? keysLine[1] : '').matchAll(/(\w+):/g)].map((m) => m[1]).filter((k) => ['id', 'data', 'status', 'updated_at'].includes(k));
  const doc = port.adDoc('ad_1', { ownerName: 'x' }, 'pending');
  const portKeys = Object.keys(doc);

  check('مفاتيح مستند الإعلان', [{
    input: 'adDoc keys',
    expected: [...new Set(origKeys)].sort().join(','),
    actual: portKeys.slice().sort().join(','),
  }]);
  check('شكل مستند الإعلان (قيم)', [
    { input: 'id', expected: 'ad_1', actual: String(doc.id) },
    { input: 'status', expected: 'pending', actual: doc.status },
    { input: 'data is map', expected: 'true', actual: String(!!doc.data && typeof doc.data === 'object') },
    { input: 'updated_at ISO', expected: 'true', actual: String(/^\d{4}-\d{2}-\d{2}T/.test(doc.updated_at)) },
  ]);
}


/* ════════════ نص معاينة الإعلان: buildAdMsg ════════════ */
function testAdMsg(port) {
  const src = grabFunction(APP, 'buildAdMsg');
  const ctx = vm.createContext({ console });
  vm.runInContext(src + ';this.__f = buildAdMsg;', ctx);
  const orig = ctx.__f;

  const samples = [
    { ownerName: 'فارس صابر', propType: 'apt', dealType: 'sale', region: 'مدينة مطروح', subRegion: 'الزهور', price: '2500000',
      size: '3', aptArea: '120', floor: '2', finishVal: 'سوبر لوكس', aptFurnish: 'مفروشة', aptPayment: 'كاش',
      services: ['water', 'elec', 'elev'], desc: 'شقة جميلة قريبة من البحر', phone: '01012345678',
      submittedAt: '18/12/2026 10:00 PM' },
    { ownerName: 'أحمد', propType: 'chalet', dealType: 'rent', rentType: 'يومي', region: 'سيدي عبد الرحمن',
      compoundName: 'كوستيلا', price: '3000', size: '2', nearSea: '5 دقائق', chaletPool: 'حمام سباحة خاص',
      services: ['pool', 'privatebeach', 'ac'], desc: '', phone: '01198765432', submittedAt: '18/12/2026 10:05 PM' },
    { ownerName: 'محمود', propType: 'land', dealType: 'sale', region: 'الحمام', price: '900000', size: '300',
      services: [], desc: 'أرض على الطريق الرئيسي', phone: '01234567890', submittedAt: '18/12/2026 10:10 PM' },
    { ownerName: 'سامي', propType: 'shop', dealType: 'rent', region: 'مدينة مطروح', price: '15000', size: '45',
      shopPayment: 'شهري', services: ['sec'], desc: 'محل في شارع تجاري', phone: '01555667788', submittedAt: '18/12/2026 10:15 PM' },
  ];

  check('نص معاينة الإعلان (buildAdMsg)', samples.map((ad) => ({
    input: ad.propType + '/' + ad.dealType,
    expected: orig(ad),
    actual: port.buildAdMsg(ad),
  })));
}


/* ════════════ بحث إعلاناتي: المرادفات والأخطاء الإملائية ════════════ */
function testSearch(port) {
  const syn = APP.match(/var _MYADS_TYPE_SYNONYMS = \{[\s\S]*?\n\};/);
  const src = [
    grabFunction(APP, '_normalizeArabic'),
    grabFunction(APP, '_levenshtein'),
    syn ? syn[0] : '',
    grabFunction(APP, '_fuzzyMatchPropType'),
    grabFunction(APP, '_matchMyAdSearch'),
  ].join('\n');
  const ctx = vm.createContext({ console });
  vm.runInContext(src + ';this.__m = _matchMyAdSearch; this.__f = _fuzzyMatchPropType;', ctx);
  const origM = ctx.__m, origF = ctx.__f;

  const ads = [
    { propType: 'apt', adCode: 'MT-105', region: 'مدينة مطروح', compoundName: '' },
    { propType: 'house', adCode: 'MT-2', region: 'الحمام', compoundName: '' },
    { propType: 'chalet', adCode: 'MT-9', region: 'سيدي عبد الرحمن', compoundName: 'كوستيلا' },
    { propType: 'land', adCode: 'MT-30', region: 'الضبعة', compoundName: '' },
    { propType: 'shop', adCode: 'MT-77', region: 'مدينة مطروح', compoundName: '' },
  ];
  const queries = ['شقتين', 'شقه', 'فيلا', 'شاله', 'ارض', 'محل', '105', 'أرض في الضبعة', 'كوستيلا', 'حاجه مش موجوده', 'بيت', 'دوبلكس'];
  const cases = [];
  for (const ad of ads) for (const q of queries) {
    cases.push({ input: ad.propType + ' ← ' + q, expected: String(origM(ad, q)), actual: String(port.matchMyAdSearch(ad, q)) });
  }
  check('بحث إعلاناتي (مرادفات + إملاء)', cases);

  const words = ['شقتين', 'شقه', 'فيلا', 'فله', 'شاله', 'دوبلكس', 'ارض', 'محلات', 'حاجه', 'بيت'];
  check('تخمين نوع العقار من الكلمة', words.map((w) => ({
    input: w,
    expected: String(origF(w)),
    actual: String(port.fuzzyMatchPropType(w)),
  })));
}

/* ════════════ التشغيل ════════════ */
const port = await loadPort();
testPrice(port);
testLabels(port);
testAdDoc(port);
testAdMsg(port);
testSearch(port);

let failed = 0;
console.log('\n═══ الاختبارات التفاضلية: المنقول مقابل app.js ═══\n');
for (const r of results) {
  if (r.bad.length === 0) {
    console.log(`✅ ${r.name} — ${r.total} حالة، كلها مطابقة`);
  } else {
    failed += r.bad.length;
    console.log(`❌ ${r.name} — ${r.bad.length} فرق من ${r.total}`);
    for (const b of r.bad.slice(0, 8)) {
      console.log(`   input: ${JSON.stringify(b.input)}\n   الأصل: ${JSON.stringify(b.expected)}\n   المنقول: ${JSON.stringify(b.actual)}`);
    }
  }
}
console.log(`\nالنتيجة: ${failed === 0 ? 'كله مطابق ✅' : failed + ' فرق ❌'}\n`);
process.exit(failed === 0 ? 0 : 1);
