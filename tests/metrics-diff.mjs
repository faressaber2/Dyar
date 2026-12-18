/* مقارنة مقاييس الشاشة: الأصل الحيّ × نسختنا — كل عنصر بمقاساته وألوانه ونصه.
   node tests/metrics-diff.mjs tourist resident ...
   القبول: صفر فروق في المقاييس/الألوان/الترتيب/النص. فرق البكسل المتبقي = anti-aliasing بس. */
import puppeteer from 'puppeteer-core';

const screens = process.argv.slice(2).filter((a) => !a.startsWith('-'));
const PORT = process.env.PORT || '4186';
const LIVE = process.env.REF_URL || 'https://dyarapp.vercel.app/';
const LOCAL = `http://localhost:${PORT}/`;
const FREEZE = `*,*::before,*::after{animation-duration:0s !important;animation-delay:0s !important;transition:none !important;caret-color:transparent !important}`;

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-device-scale-factor=2', '--font-render-hinting=none'],
});

async function grab(url, screen, tag) {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await page.evaluateOnNewDocument((seedDb) => {
    try {
      localStorage.clear();
      localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678', isAdmin: false }));
      localStorage.setItem('diar_push_ask_n', '3');
      /* نفس قايمة المفضلة على الطرفين — عشان المقارنة تبقى على نفس البيانات */
      localStorage.setItem('fares_favs', JSON.stringify(['dummy_1793777101496_196']));
      localStorage.setItem('diar_push_ask_ts', String(Date.now()));
      if (seedDb) {
        localStorage.setItem('fares_db_cache', JSON.stringify(seedDb));
        localStorage.setItem('fares_users_cache', JSON.stringify([{ phone: '01012345678', name: 'فارس', isAdmin: true, verified: true }]));
        localStorage.setItem('fares_settings_cache', JSON.stringify({ adminPass: '1234', featuredPrice: 50, verifyPrice: 100 }));
      }
    } catch (e) {}
  }, process.env.SEED_DB ? JSON.parse(process.env.SEED_DB) : null);
  if (process.env.BLOCK_WRITES) {
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      const u = req.url();
      /* قراءة مسموحة، كتابة ممنوعة — عشان نقارن على بيانات فايربيس الحقيقية من غير أي تعديل */
      if (/firestore\.googleapis\.com.*(Write|Commit)/.test(u) || /onesignal\.com/.test(u)) return req.abort();
      req.continue();
    });
  }
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
  await new Promise((r) => setTimeout(r, 3000));
  await page.addStyleTag({ content: FREEZE });
  const NAV = process.env.NAV_EXPR;
  if (process.env.ROOT) await page.evaluate((r) => { window.__ROOT_SEL__ = r; }, process.env.ROOT);
  /* لو الشاشة مفتوحة أصلًا منبهدهاش — الأصل فيه race في go('home') بيرسم قسم الإعلانات وهو فاضي
     فيخفيه للأبد، وده مش اللي المستخدم بيشوفه لما يفتح التطبيق. */
  await page.evaluate(([s, expr]) => {
    try {
      const el = document.getElementById('s-' + s);
      if (expr) (0, eval)(expr);
      else if (!(el && el.classList.contains('active'))) window.go(s);
    } catch (e) {}
  }, [screen, NAV || '']);
  await new Promise((r) => setTimeout(r, 2500));
  await page.addStyleTag({ content: FREEZE });
  await page.addStyleTag({ content: '#ai-fab,#ai-welcome-bubble,#ai-chat-panel,#otp-overlay,[id^="native-splash"]{display:none !important}' });
  /* بعض الشاشات مش بتتفتح بـ go() — بنفعّلها بنفس الطريقة على الجهتين عشان المقارنة تبقى للشاشة نفسها */
  await page.evaluate((s) => {
    const el = document.getElementById('s-' + s);
    if (!el) return;
    document.querySelectorAll('.screen.active').forEach((e) => e.classList.remove('active'));
    el.classList.add('active');
  }, screen);
  await new Promise((r) => setTimeout(r, 800));
  await page.evaluate(() => (document.fonts ? document.fonts.ready : null));
  await new Promise((r) => setTimeout(r, 500));

  const items = await page.evaluate((s) => {
    const rootSel = window.__ROOT_SEL__ || ('#s-' + s);
    const root = document.querySelector(rootSel) || document.getElementById('s-' + s) || document.querySelector('.screen.active');
    if (!root) return null;
    const out = [];
    const walk = (el, path) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      out.push({
        path,
        tag: el.tagName.toLowerCase(),
        x: +r.x.toFixed(2), y: +r.y.toFixed(2), w: +r.width.toFixed(2), h: +r.height.toFixed(2),
        fs: cs.fontSize, fw: cs.fontWeight, lh: cs.lineHeight, ls: cs.letterSpacing,
        color: cs.color, bg: cs.backgroundColor, bgi: cs.backgroundImage.slice(0, 200).replace(/ 0%/g, '').replace(/ 100%/g, ''),
        br: cs.borderRadius, bd: cs.borderTopWidth + ' ' + cs.borderTopColor,
        disp: cs.display, ta: cs.textAlign, hidden: el.getClientRects().length === 0, mt: cs.marginTop, mb: cs.marginBottom, ml: cs.marginLeft, mr: cs.marginRight,
        pt: cs.paddingTop, pr: cs.paddingRight, pb: cs.paddingBottom, pl: cs.paddingLeft, lhn: cs.lineHeight, ov: cs.overflow,
        text: el.children.length === 0 ? (el.textContent || '').trim() : undefined,
      });
      [...el.children].forEach((c, i) => walk(c, path + '/' + i));
    };
    walk(root, '0');
    return out;
  }, screen);

  await page.screenshot({ path: `/tmp/px-${tag}-${screen}.png` });
  await page.close();
  return items;
}

const report = {};
for (const s of screens) {
  try {
    const L = await grab(LIVE, s, 'live');
    const P = await grab(LOCAL, s, 'port');
    if (!L || !P) { report[s] = { error: 'screen missing', live: !!L, port: !!P }; continue; }
    /* مطابقة بالمسار مش بالاندكس — أول ما عدد العناصر يختلف، الاندكس بيزحزح كل حاجة بعده */
    const lm = new Map(L.map((x) => [x.path, x]));
    const pm = new Map(P.map((x) => [x.path, x]));
    const diffs = [];
    const missingInPort = [];
    const extraInPort = [];
    for (const [path, a] of lm) {
      const b = pm.get(path);
      if (!b) { missingInPort.push({ path, tag: a.tag }); continue; }
      if (a.tag !== b.tag) { diffs.push({ path, kind: 'tag', live: a.tag, port: b.tag, hidden: a.hidden && b.hidden }); continue; }
      for (const k of ['x', 'y', 'w', 'h', 'fs', 'fw', 'lh', 'ls', 'color', 'bg', 'bgi', 'br', 'bd', 'disp', 'ta', 'mt', 'mb', 'ml', 'mr', 'pt', 'pr', 'pb', 'pl']) {
        if (typeof a[k] === 'number' && typeof b[k] === 'number') {
          if (Math.abs(a[k] - b[k]) > 0.05) diffs.push({ path, kind: 'metric', tag: a.tag, prop: k, live: a[k], port: b[k], hidden: a.hidden && b.hidden });
        } else if (String(a[k]) !== String(b[k])) {
          diffs.push({ path, kind: 'metric', tag: a.tag, prop: k, live: a[k], port: b[k], hidden: a.hidden && b.hidden });
        }
      }
      if ((a.text || '') !== (b.text || '')) diffs.push({ path, kind: 'text', tag: a.tag, live: a.text, port: b.text, hidden: a.hidden && b.hidden });
    }
    for (const [path, b] of pm) if (!lm.has(path)) extraInPort.push({ path, tag: b.tag });
    const visible = diffs.filter((d) => !d.hidden);
    const summary = {
      metricOrText: diffs.length,
      visible: visible.length,
      missingInPort: missingInPort.length,
      extraInPort: extraInPort.length,
    };
    report[s] = { elements: { live: L.length, port: P.length }, ...summary, visibleDetail: visible.slice(0, 30), detail: diffs.slice(0, 300), missing: missingInPort.slice(0, 10), extra: extraInPort.slice(0, 10) };
  } catch (e) {
    report[s] = { error: String(e).slice(0, 200) };
  }
}
console.log(JSON.stringify(report, null, 1));
await browser.close();
