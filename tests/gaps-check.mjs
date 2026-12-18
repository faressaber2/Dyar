import puppeteer from 'puppeteer-core';

const URL = 'http://localhost:4180/';
const user = { phone: '01012345678', name: 'فارس صابر', accountType: 'مالك' };
const profile = { name: 'فارس صابر', phone: '01012345678', linkedPhone: '01012345678', accountType: 'مالك', photo: '' };

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});

async function newPage(seedLoggedIn = true) {
  const page = await browser.newPage();
  await page.setViewport({ width: 420, height: 900, deviceScaleFactor: 2 });
  await page.evaluateOnNewDocument((u, p, logged) => {
    localStorage.clear();
    if (logged) {
      localStorage.setItem('fares_current_user', JSON.stringify(u));
      localStorage.setItem('fares_broker_profile', JSON.stringify(p));
    }
    localStorage.setItem('fares_saved_phones', JSON.stringify(['01012345678', '01040986955']));
    localStorage.setItem('diyar_myads_recent_searches_01012345678', JSON.stringify(['أرض في الحمام', 'شقة 105']));
  }, user, profile, seedLoggedIn);
  return page;
}

const out = {};

/* ── 1) شاشة الدخول: الأرقام السابقة ── */
{
  const page = await newPage(false);
  await page.goto(URL, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1200));
  /* افتح شاشة الدخول (المستخدم مش مسجل) */
  await page.evaluate(() => {
    const nav = Array.from(document.querySelectorAll('.nav-btn, .bottom-nav button')).find((b) => (b.textContent || '').includes('حسابي'));
    if (nav) nav.click();
  });
  await new Promise((r) => setTimeout(r, 800));
  out.login = await page.evaluate(() => {
    const wrap = document.getElementById('saved-phones-wrap');
    const btns = document.querySelectorAll('#saved-phones-list .saved-phone-btn');
    const first = btns[0]?.textContent || '';
    if (btns[0]) btns[0].click();
    const phoneVal = document.getElementById('otp-phone')?.value || '';
    const pwFocused = document.activeElement?.id || '';
    return { wrapDisplay: wrap ? getComputedStyle(wrap).display : 'MISSING', count: btns.length, first, phoneVal, pwFocused };
  });
  await page.screenshot({ path: '/downloads/shots/saved-phones.png' });
  await page.close();
}

/* ── 2) إعلاناتي: عمليات البحث الأخيرة ── */
{
  const page = await newPage(true);
  await page.goto(URL, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1200));
  await page.evaluate(() => { location.hash = '#myads'; });
  await new Promise((r) => setTimeout(r, 400));
  await page.evaluate(() => {
    const nav = Array.from(document.querySelectorAll('.nav-btn, .bottom-nav button')).find((b) => (b.textContent || '').includes('إعلاناتي'));
    if (nav) nav.click();
  });
  await new Promise((r) => setTimeout(r, 900));
  out.myAds = await page.evaluate(() => {
    const wrap = document.getElementById('myads-recent-searches');
    const chips = wrap ? Array.from(wrap.querySelectorAll('span')).map((s) => s.textContent) : [];
    return { present: !!wrap, chips, wrapText: (wrap?.textContent || '').slice(0, 120) };
  });
  await page.screenshot({ path: '/downloads/shots/myads-recent.png' });
  await page.close();
}

/* ── 3) لون شريط الحالة + بادج التقييم على الكارت ── */
{
  const page = await newPage(true);
  const ad = {
    id: 'ad_test_1', adCode: 'MT-001', propType: 'apt', dealType: 'sale', region: 'مدينة مطروح',
    price: '2500000', size: '3', ownerName: 'سمسار تجريبي', phone: '01099998888', photos: [],
    submittedAt: '18/12/2026', submitted_ts: new Date().toISOString(), brokerType: 'سمسار',
  };
  await page.evaluateOnNewDocument((a) => {
    localStorage.setItem('fares_db_cache', JSON.stringify({ pending: [], approved: [a], ts: Date.now() }));
  }, ad);
  await page.goto(URL, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1500));
  out.themeHome = await page.evaluate(() => document.querySelector('meta[name="theme-color"]')?.getAttribute('content') || 'MISSING');
  await page.evaluate(() => { location.hash = '#listings'; });
  await new Promise((r) => setTimeout(r, 700));
  await page.evaluate(() => {
    const nav = Array.from(document.querySelectorAll('.nav-btn, .bottom-nav button')).find((b) => (b.textContent || '').includes('تصفح'));
    if (nav) nav.click();
  });
  await new Promise((r) => setTimeout(r, 1500));
  out.listings = await page.evaluate(() => {
    const badge = document.querySelector('.nc-rating-badge');
    const cards = document.querySelectorAll('.nc-card').length;
    return {
      cards,
      badgePresent: !!badge,
      badgePhone: badge?.getAttribute('data-rating-phone') || '',
      badgeText: (badge?.textContent || '').trim(),
      badgeHtml: badge ? badge.outerHTML.slice(0, 160) : '',
      theme: document.querySelector('meta[name="theme-color"]')?.getAttribute('content') || 'MISSING',
    };
  });
  await page.screenshot({ path: '/downloads/shots/listing-rating-badge.png' });
  await page.close();
}

/* ── 4) كروت التحميل (skeleton) وقت أول جلب ── */
{
  const page = await newPage(true);
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    if (req.url().includes('firestore.googleapis.com')) setTimeout(() => req.continue().catch(() => {}), 5000);
    else req.continue().catch(() => {});
  });
  await page.evaluateOnNewDocument(() => { localStorage.removeItem('fares_db_cache'); });
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await new Promise((r) => setTimeout(r, 600));
  await page.evaluate(() => { location.hash = '#listings'; });
  await new Promise((r) => setTimeout(r, 900));
  out.skeleton = await page.evaluate(() => {
    const sk = document.querySelectorAll('#listings-grid .sk-card');
    const wrap = document.querySelector('#listings-grid .shimmer-wrap');
    return { skCards: sk.length, wrapPresent: !!wrap, gridHtml: (document.getElementById('listings-grid')?.innerHTML || '').slice(0, 120) };
  });
  await page.screenshot({ path: '/downloads/shots/listings-skeleton.png' });
  await page.close();
}

console.log(JSON.stringify(out, null, 1));
await browser.close();
