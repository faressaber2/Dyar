/* ════════ لوحة الأدمن: تبويب الإحصائيات ════════
   منقول من app.js: renderStatsPanel + statCard/financeCard/typeBar/valueBar +
   _parseAnyDate/_bucketByDay/_bucketByMonth/_cumulative/renderLineChart/chartCard/setStatsChartMode */
import { el, setHtml } from './dom';
import { loadDB, loadUsers, loadSettings } from './storage';

let _statsChartMode: 'days' | 'months' = 'days';

export function setStatsChartMode(mode: string) {
  if (mode !== 'days' && mode !== 'months') return;
  if (_statsChartMode === mode) return;
  _statsChartMode = mode as 'days' | 'months';
  renderStatsPanel();
}

function statCard(ico: string, lbl: string, val: any, color: string) {
  return '<div style="background:linear-gradient(135deg,' + color + '18,' + color + '08);border:2px solid ' + color + '22;border-radius:14px;padding:14px;text-align:center">' +
    '<div style="font-size:22px">' + ico + '</div>' +
    '<div style="font-size:20px;font-weight:900;color:' + color + ';margin:4px 0">' + val + '</div>' +
    '<div style="font-size:11px;color:#3d4a5c;font-weight:700">' + lbl + '</div>' +
  '</div>';
}

function financeCard(ico: string, lbl: string, val: any, sub: string, color: string) {
  return '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:13px;padding:12px;text-align:center;backdrop-filter:blur(6px)">' +
    '<div style="font-size:18px">' + ico + '</div>' +
    '<div style="font-size:16px;font-weight:900;color:' + color + ';margin:4px 0">' + Number(val).toLocaleString('ar-EG') + ' <span style="font-size:10px">ج.م</span></div>' +
    '<div style="font-size:10px;color:rgba(255,255,255,.65);font-weight:700">' + lbl + '</div>' +
    '<div style="font-size:9px;color:rgba(255,255,255,.4);margin-top:2px">' + sub + '</div>' +
  '</div>';
}

function typeBar(lbl: string, val: number, total: number, color: string) {
  const pct = total ? Math.round((val / total) * 100) : 0;
  return '<div style="margin-bottom:12px">' +
    '<div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;margin-bottom:5px">' +
      '<span>' + lbl + '</span><span style="color:' + color + '">' + val + ' (' + pct + '%)</span>' +
    '</div>' +
    '<div style="background:#f0f7ff;border-radius:50px;height:10px;overflow:hidden">' +
      '<div style="background:' + color + ';width:' + pct + '%;height:100%;border-radius:50px;transition:width .4s"></div>' +
    '</div>' +
  '</div>';
}

function valueBar(lbl: string, val: number, maxVal: number, color: string) {
  const pct = maxVal ? Math.round((val / maxVal) * 100) : 0;
  return '<div style="margin-bottom:12px">' +
    '<div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;margin-bottom:5px">' +
      '<span>' + lbl + '</span><span style="color:' + color + '">' + Number(val).toLocaleString('ar-EG') + ' ج.م</span>' +
    '</div>' +
    '<div style="background:#faf6ea;border-radius:50px;height:10px;overflow:hidden">' +
      '<div style="background:linear-gradient(90deg,' + color + ',#e8d08a);width:' + pct + '%;height:100%;border-radius:50px;transition:width .4s"></div>' +
    '</div>' +
  '</div>';
}

type Bucket = { key: string; date: Date; count: number };

function parseAnyDate(raw: any): Date | null {
  if (!raw) return null;
  const d = new Date(raw);
  if (!isNaN(d.getTime())) return d;
  return null;
}

function bucketByDay(items: any[], dateGetter: (it: any) => any, days = 14): Bucket[] {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const buckets: Bucket[] = [];
  const map: Record<string, Bucket> = {};
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    buckets.push({ key, date: d, count: 0 });
    map[key] = buckets[buckets.length - 1];
  }
  items.forEach((it) => {
    const d = parseAnyDate(dateGetter(it));
    if (!d) return;
    const key = d.toISOString().slice(0, 10);
    if (map[key]) map[key].count++;
  });
  return buckets;
}

function bucketByMonth(items: any[], dateGetter: (it: any) => any, months = 6): Bucket[] {
  const now = new Date();
  const buckets: Bucket[] = [];
  const map: Record<string, Bucket> = {};
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    buckets.push({ key, date: d, count: 0 });
    map[key] = buckets[buckets.length - 1];
  }
  items.forEach((it) => {
    const d = parseAnyDate(dateGetter(it));
    if (!d) return;
    const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    if (map[key]) map[key].count++;
  });
  return buckets;
}

function cumulative(buckets: Bucket[]): Bucket[] {
  let running = 0;
  return buckets.map((b) => {
    running += b.count;
    return { key: b.key, date: b.date, count: running };
  });
}

function renderLineChart(points: Bucket[], color: string, opts: any = {}) {
  const w = 300, h = 132, padL = 8, padR = 8, padT = 24, padB = 22;
  const innerW = w - padL - padR, innerH = h - padT - padB;
  let maxVal = Math.max.apply(null, points.map((p) => p.count).concat([opts.minMax || 1]));
  if (maxVal <= 0) maxVal = 1;
  const n = points.length;
  const stepX = n > 1 ? innerW / (n - 1) : 0;
  const coords = points.map((p, i) => {
    const x = padL + i * stepX;
    const y = padT + innerH - (p.count / maxVal) * innerH;
    return { x, y, val: p.count, date: p.date };
  });
  const linePath = coords.map((c, i) => (i === 0 ? 'M' : 'L') + c.x.toFixed(1) + ',' + c.y.toFixed(1)).join(' ');
  const areaPath = linePath + ' L' + coords[coords.length - 1].x.toFixed(1) + ',' + (padT + innerH) + ' L' + coords[0].x.toFixed(1) + ',' + (padT + innerH) + ' Z';
  const gradId = 'chartGrad' + Math.random().toString(36).slice(2, 8);
  const isMonthMode = _statsChartMode === 'months';
  const labelIdxs = n > 1 ? [0, Math.floor((n - 1) / 2), n - 1] : [0];
  const dateLabels = labelIdxs.map((i) => {
    const c = coords[i];
    let lbl = '';
    if (c.date) {
      lbl = isMonthMode
        ? c.date.toLocaleDateString('ar-EG', { month: 'short', year: '2-digit' })
        : c.date.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
    }
    return '<text x="' + c.x.toFixed(1) + '" y="' + (h - 6) + '" font-size="8" fill="#8a97ad" text-anchor="middle" font-family="Cairo,sans-serif">' + lbl + '</text>';
  }).join('');
  const labelEvery = n <= 8 ? 1 : (n <= 16 ? 2 : 3);
  const valueLabels = coords.map((c, i) => {
    const showIt = (i % labelEvery === 0) || (i === n - 1);
    if (!showIt || !c.val) return '';
    const txt = Number(c.val).toLocaleString('ar-EG');
    const ly = Math.max(9, c.y - 8);
    return '<text x="' + c.x.toFixed(1) + '" y="' + ly.toFixed(1) + '" font-size="8.5" font-weight="800" fill="' + color + '" text-anchor="middle" font-family="Cairo,sans-serif">' + txt + '</text>';
  }).join('');
  const lastC = coords[coords.length - 1];
  return '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;height:auto;display:block" preserveAspectRatio="none">' +
    '<defs><linearGradient id="' + gradId + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="' + color + '" stop-opacity="0.35"/>' +
      '<stop offset="100%" stop-color="' + color + '" stop-opacity="0"/>' +
    '</linearGradient></defs>' +
    '<path d="' + areaPath + '" fill="url(#' + gradId + ')" stroke="none"/>' +
    '<path d="' + linePath + '" fill="none" stroke="' + color + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
    valueLabels +
    '<circle cx="' + lastC.x.toFixed(1) + '" cy="' + lastC.y.toFixed(1) + '" r="3.5" fill="' + color + '" stroke="white" stroke-width="1.5"/>' +
    dateLabels +
  '</svg>';
}

function chartCard(icon: string, title: string, points: Bucket[], color: string, opts: any = {}) {
  const latest = points.length ? points[points.length - 1].count : 0;
  const totalNew = points.reduce((s, p) => s + (opts.cumulative ? 0 : p.count), 0);
  const displayVal = opts.cumulative ? latest : totalNew;
  const valLabel = opts.cumulative ? 'الإجمالي حتى الآن' : ('إجمالي الفترة (' + points.length + ' يوم)');
  const formattedVal = opts.isMoney ? Number(displayVal).toLocaleString('ar-EG') + ' ج.م' : Number(displayVal).toLocaleString('ar-EG');
  return '<div style="margin-bottom:18px">' +
    '<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:8px">' +
      '<div style="font-size:13px;font-weight:800;color:#1a2744;display:flex;align-items:center;gap:6px">' + icon + ' ' + title + '</div>' +
      '<div style="text-align:left"><div style="font-size:16px;font-weight:900;color:' + color + '">' + formattedVal + '</div><div style="font-size:9px;color:#9aaabb;font-weight:600">' + valLabel + '</div></div>' +
    '</div>' +
    '<div style="background:#fafbfd;border:1px solid #f0f3f9;border-radius:12px;padding:8px 6px 4px">' +
      renderLineChart(points, color, opts) +
    '</div>' +
  '</div>';
}

export function renderStatsPanel() {
  const db = loadDB();
  const users = loadUsers();
  const settings = loadSettings();
  const approved = db.approved || [];
  const pending = db.pending || [];
  const featured = approved.filter((a: any) => a.featured);
  const byType: any = { apt: 0, house: 0, chalet: 0, land: 0, shop: 0 };
  approved.forEach((a: any) => { byType[a.propType] = (byType[a.propType] || 0) + 1; });
  const byRegion: any = {};
  approved.forEach((a: any) => { byRegion[a.region] = (byRegion[a.region] || 0) + 1; });
  const regionRows = Object.entries(byRegion).sort((a: any, b: any) => b[1] - a[1]).slice(0, 6);
  const totalPrice = approved.reduce((s: number, a: any) => s + Number(a.price || 0), 0);
  const avgPrice = approved.length ? Math.round(totalPrice / approved.length) : 0;

  const featuredPrice = Number(settings.featuredPrice || 50);
  const verifyPrice = Number(settings.verifyPrice || 100);
  const verifiedUsers = users.filter((u: any) => !!u.verified);
  const verifiedCount = verifiedUsers.length;
  const featuredRevenue = featured.length * featuredPrice;
  const verifyRevenue = verifiedCount * verifyPrice;
  const totalRevenue = featuredRevenue + verifyRevenue;
  const totalMarketValue = totalPrice;
  const revenuePerApprovedAd = approved.length ? Math.round(totalRevenue / approved.length) : 0;
  const valueByRegion: any = {};
  approved.forEach((a: any) => { valueByRegion[a.region] = (valueByRegion[a.region] || 0) + Number(a.price || 0); });
  const valueRegionRows = Object.entries(valueByRegion).sort((a: any, b: any) => b[1] - a[1]).slice(0, 5);
  const maxRegionValue = valueRegionRows.length ? (valueRegionRows[0][1] as number) : 0;
  const byAccType: any = { 'سمسار': 0, 'مالك': 0, 'شركة تسويق عقاري': 0 };
  users.forEach((u: any) => {
    const t = u.profile_type;
    if (t && byAccType[t] !== undefined) byAccType[t]++;
  });
  const totalAccTyped = byAccType['سمسار'] + byAccType['مالك'] + byAccType['شركة تسويق عقاري'];

  const CHART_DAYS = 14;
  const CHART_MONTHS = 6;
  const bucketFn = _statsChartMode === 'months' ? bucketByMonth : bucketByDay;
  const bucketWindow = _statsChartMode === 'months' ? CHART_MONTHS : CHART_DAYS;
  const chartUnitLabel = _statsChartMode === 'months' ? ('آخر ' + bucketWindow + ' أشهر') : ('آخر ' + bucketWindow + ' يوم');
  const allAdsForChart = approved.concat(pending);
  const adsNewPerDay = bucketFn(allAdsForChart, (a: any) => a.submitted_ts || a.submittedAt, bucketWindow);
  const usersNewPerDay = bucketFn(users, (u: any) => u.joinedAt, bucketWindow);
  const usersCumulative = cumulative(usersNewPerDay);
  const featuredPerDay = bucketFn(featured, (a: any) => a.submitted_ts || a.submittedAt, bucketWindow);
  const verifiedPerDay = bucketFn(verifiedUsers, (u: any) => u.joinedAt, bucketWindow);
  const revenuePerDay = featuredPerDay.map((fp, i) => {
    const vp = verifiedPerDay[i];
    return { key: fp.key, date: fp.date, count: (fp.count * featuredPrice) + (vp.count * verifyPrice) };
  });

  const holder = el('stats-content');
  if (!holder) return;
  holder.innerHTML =
    '<div class="bg-white rounded-[22px]! p-[18px] mb-[14px] shadow-[0_1px_4px_rgba(10,22,40,.06)]! border-[1px]! border-[rgba(10,22,40,.06)]!">' +
      '<div class="text-[12px] font-extrabold text-[#3d4a5c] tracking-[1px] mb-[14px] pb-[10px] border-b border-b-[#f0f7ff] uppercase">📊 نظرة عامة</div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
        statCard('📋', 'إجمالي الإعلانات', approved.length + pending.length, '#023e8a') +
        statCard('✅', 'منشورة', approved.length, '#0a7a4a') +
        statCard('⏳', 'قيد المراجعة', pending.length, '#92400e') +
        statCard('⭐', 'مميزة', featured.length, '#b45309') +
        statCard('👥', 'المستخدمون', users.length, '#5b21b6') +
        statCard('💰', 'متوسط سعر العقار', avgPrice.toLocaleString('ar-EG') + ' ج.م', '#0077b6') +
      '</div>' +
    '</div>' +
    '<div class="settings-section finance-section" style="background:linear-gradient(135deg,#0a1628,#0d1e40);border-radius:16px;padding:16px">' +
      '<div class="text-[12px] font-extrabold text-[#3d4a5c] tracking-[1px] mb-[14px] pb-[10px] border-b border-b-[#f0f7ff] uppercase" style="color:#e8d08a;display:flex;align-items:center;gap:6px">💵 الإحصائيات المالية <span style="font-size:9px;font-weight:700;color:rgba(232,208,138,.7);background:rgba(201,168,76,.15);padding:2px 8px;border-radius:50px;border:1px solid rgba(201,168,76,.3)">تقديري</span></div>' +
      '<div style="background:linear-gradient(135deg,#c9a84c,#e8d08a);border-radius:14px;padding:16px;text-align:center;margin:10px 0 12px;box-shadow:0 6px 20px rgba(201,168,76,.25)">' +
        '<div style="font-size:11px;font-weight:800;color:#5a4712;margin-bottom:4px">إجمالي الدخل التقديري</div>' +
        '<div style="font-size:26px;font-weight:900;color:#0a1628">' + totalRevenue.toLocaleString('ar-EG') + ' <span style="font-size:14px">ج.م</span></div>' +
        '<div style="font-size:10px;color:#5a4712;margin-top:4px;font-weight:700">من رسوم التمييز + التوثيق</div>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px">' +
        financeCard('⭐', 'دخل التمييز', featuredRevenue, featured.length + ' إعلان × ' + featuredPrice.toLocaleString('ar-EG') + ' ج.م', '#fbbf24') +
        financeCard('🏅', 'دخل التوثيق', verifyRevenue, verifiedCount + ' حساب × ' + verifyPrice.toLocaleString('ar-EG') + ' ج.م', '#60a5fa') +
      '</div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
        financeCard('📈', 'متوسط دخل / إعلان منشور', revenuePerApprovedAd, 'تقدير تقريبي', '#34d399') +
        financeCard('🏘️', 'إجمالي قيمة السوق', totalMarketValue, approved.length + ' عقار معروض', '#a78bfa') +
      '</div>' +
    '</div>' +
    '<div class="bg-white rounded-[22px]! p-[18px] mb-[14px] shadow-[0_1px_4px_rgba(10,22,40,.06)]! border-[1px]! border-[rgba(10,22,40,.06)]!">' +
      '<div class="text-[12px] font-extrabold text-[#3d4a5c] tracking-[1px] mb-[14px] pb-[10px] border-b border-b-[#f0f7ff] uppercase" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">' +
        '<span>📈 النشاط على مر الوقت</span>' +
        '<div style="display:flex;align-items:center;gap:8px">' +
          '<span style="font-size:9px;font-weight:700;color:#9aaabb;text-transform:none;letter-spacing:0">' + chartUnitLabel + '</span>' +
          '<div style="display:flex;background:#eef2f8;border-radius:50px;padding:3px;gap:2px">' +
            '<button onclick="setStatsChartMode(\'days\')" style="border:none;cursor:pointer;padding:5px 12px;border-radius:50px;font-size:10px;font-weight:800;font-family:inherit;transition:all .2s;' + (_statsChartMode === 'days' ? 'background:#023e8a;color:#fff;box-shadow:0 2px 8px rgba(2,62,138,.3)' : 'background:transparent;color:#5b6b80') + '">أيام</button>' +
            '<button onclick="setStatsChartMode(\'months\')" style="border:none;cursor:pointer;padding:5px 12px;border-radius:50px;font-size:10px;font-weight:800;font-family:inherit;transition:all .2s;' + (_statsChartMode === 'months' ? 'background:#023e8a;color:#fff;box-shadow:0 2px 8px rgba(2,62,138,.3)' : 'background:transparent;color:#5b6b80') + '">شهور</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      chartCard('👥', 'مستخدمون جدد', usersNewPerDay, '#5b21b6') +
      chartCard('📊', 'إجمالي المستخدمين (تراكمي)', usersCumulative, '#0077b6', { cumulative: true }) +
      chartCard('🏠', 'إعلانات جديدة', adsNewPerDay, '#0a7a4a') +
      chartCard('💵', 'الدخل التقديري ' + (_statsChartMode === 'months' ? 'الشهري' : 'اليومي'), revenuePerDay, '#c9a84c', { isMoney: true }) +
    '</div>' +
    (valueRegionRows.length ? '<div class="bg-white rounded-[22px]! p-[18px] mb-[14px] shadow-[0_1px_4px_rgba(10,22,40,.06)]! border-[1px]! border-[rgba(10,22,40,.06)]!">' +
      '<div class="text-[12px] font-extrabold text-[#3d4a5c] tracking-[1px] mb-[14px] pb-[10px] border-b border-b-[#f0f7ff] uppercase">💎 أعلى المناطق قيمةً (إجمالي أسعار العقارات)</div>' +
      valueRegionRows.map((r: any) => valueBar(r[0], r[1], maxRegionValue, '#c9a84c')).join('') +
    '</div>' : '') +
    '<div class="bg-white rounded-[22px]! p-[18px] mb-[14px] shadow-[0_1px_4px_rgba(10,22,40,.06)]! border-[1px]! border-[rgba(10,22,40,.06)]!">' +
      '<div class="text-[12px] font-extrabold text-[#3d4a5c] tracking-[1px] mb-[14px] pb-[10px] border-b border-b-[#f0f7ff] uppercase">🏠 الإعلانات حسب النوع</div>' +
      typeBar('🏠 شقق', byType.apt || 0, approved.length, '#0077b6') +
      typeBar('🏡 بيوت', byType.house || 0, approved.length, '#d97706') +
      typeBar('🏖️ شاليهات', byType.chalet || 0, approved.length, '#0891b2') +
      typeBar('🌍 أراضي', byType.land || 0, approved.length, '#16a34a') +
      typeBar('🏪 محلات', byType.shop || 0, approved.length, '#7c3aed') +
    '</div>' +
    (totalAccTyped ? '<div class="bg-white rounded-[22px]! p-[18px] mb-[14px] shadow-[0_1px_4px_rgba(10,22,40,.06)]! border-[1px]! border-[rgba(10,22,40,.06)]!">' +
      '<div class="text-[12px] font-extrabold text-[#3d4a5c] tracking-[1px] mb-[14px] pb-[10px] border-b border-b-[#f0f7ff] uppercase">🧑‍💼 الحسابات حسب النوع</div>' +
      typeBar('🤝 سماسرة', byAccType['سمسار'] || 0, totalAccTyped, '#0077b6') +
      typeBar('🏠 ملاك', byAccType['مالك'] || 0, totalAccTyped, '#16a34a') +
      typeBar('🏢 شركات تسويق', byAccType['شركة تسويق عقاري'] || 0, totalAccTyped, '#7c3aed') +
      '<div style="display:flex;align-items:center;gap:6px;margin-top:6px;font-size:11px;color:#5b21b6;font-weight:700">🏅 ' + verifiedCount + ' من ' + users.length + ' حساب موثّق</div>' +
    '</div>' : '') +
    (regionRows.length ? '<div class="bg-white rounded-[22px]! p-[18px] mb-[14px] shadow-[0_1px_4px_rgba(10,22,40,.06)]! border-[1px]! border-[rgba(10,22,40,.06)]!">' +
      '<div class="text-[12px] font-extrabold text-[#3d4a5c] tracking-[1px] mb-[14px] pb-[10px] border-b border-b-[#f0f7ff] uppercase">📍 أكثر المناطق إعلانات</div>' +
      regionRows.map((r: any) => typeBar(r[0], r[1], approved.length, '#0077b6')).join('') +
    '</div>' : '');
}

export { setHtml };
