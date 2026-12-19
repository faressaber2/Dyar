/* eslint-disable */
/* Generated from legacy/index.html — markup parity with the original app. */
import { useEffect, useState } from 'react';
import { act, registerGlobals } from '../../legacy/bridge';
import { LMAP } from '../../lib/pure/labels';
import { toEn, toAr, priceHint as purePriceHint, formatPriceValue } from '../../lib/pure/price';
import { addFlags, resetAddFlags } from '../addFlags';
import { useApp } from '../../context/AppContext';
import { useAddForm } from '../useAddForm';
import { fillAddFormFromProfile } from '../../lib/profile';

const PHOTO_AREA =
  'bg-[#f7faff] border-2 border-dashed border-[#b8d4f0] rounded-[16px] p-[20px] cursor-pointer transition-all duration-300 min-h-[90px] flex items-center justify-center hover:border-[#0077b6] hover:bg-[#eef5ff]';
const PHOTO_PREVIEWS = 'flex flex-wrap gap-[8px] w-full';
const PHOTO_PH = 'text-center';
const TOGGLE_KNOB = 'w-[18px] h-[18px] bg-white rounded-[50%] absolute top-[3px] right-[3px] transition-[right] duration-300 shadow-[0_1px_4px_rgba(0,0,0,.2)]';
const SUBMIT_BTN =
  'bg-transparent bg-[linear-gradient(135deg,#25d366,#1da851)] text-white border-0 border-white p-[18px] w-full rounded-[16px] font-bold text-[17px] cursor-pointer font-[Cairo,sans-serif] shadow-[0_10px_30px_rgba(37,211,102,.35)] hover:-translate-y-[2px] hover:shadow-[0_15px_40px_rgba(37,211,102,.45)]';
const SUBMIT_WRAP = 'relative mt-[4px]';
const SUBMIT_CANCEL =
  'absolute -top-[9px] -left-[9px] w-[26px] h-[26px] rounded-[50%] bg-[#dc2626] text-white border-2 border-white text-[13px] font-black cursor-pointer flex items-center justify-center hover:scale-110';
const SVC_SUMMARY = 'mt-[12px] text-[12px] text-[#0a7a4a] font-semibold';

const SELECT_TRIGGER =
  'group w-full flex items-center justify-between px-[14px] py-[12px] bg-[#fafbfd] border-[1.5px] border-[rgba(10,22,40,.10)] rounded-[10px] cursor-pointer font-[Cairo,sans-serif] text-[14px] transition-all duration-[220ms] [-webkit-tap-highlight-color:transparent] select-none min-h-[48px] box-border relative overflow-hidden hover:border-[rgba(201,168,76,.5)] hover:bg-[#fff8ee] hover:shadow-[0_0_0_3px_rgba(201,168,76,.10)] ' +
  "after:content-[''] after:absolute after:bottom-0 after:left-[14px] after:right-[14px] after:h-[2px] after:bg-[linear-gradient(90deg,transparent,rgba(201,168,76,0),transparent)] hover:after:bg-[linear-gradient(90deg,transparent,rgba(201,168,76,.4),transparent)]";
const SELECT_PH = 'text-[#b0aaa0] text-[13px] font-semibold';
const SELECT_CHOSEN = 'text-[#0a1628] text-[14px] font-extrabold';
const SELECT_ARROW = 'text-[#c9a84c] text-[18px] leading-none shrink-0 transition-transform duration-[250ms] mr-[2px] group-hover:translate-y-[2px]';
const F_GROUP = 'mb-[16px]';
const ROW2 = 'grid grid-cols-2 gap-[14px] mb-[16px]';
const PRICE_HINT = 'text-[12px] text-[#0077b6] font-bold mt-[5px] min-h-[18px] transition-all duration-300';

/* ── أدوات Tailwind بدل أصناف style.css (القيم من القواعد بعد ترتيب الـ cascade) ──
   الأصناف الأصلية (tog-btn2/chip/…) سايبها على العناصر لأن JS بيقلّب على .on، والأدوات
   بـ ! عشان تغلب قواعد style.css اللي كلها !important. */
const TOG_GRID2 = 'grid grid-cols-2 gap-[10px] mb-[18px]';
const TOG_GRID4 = 'grid grid-cols-2 gap-[10px] mb-[16px]';
const TOG_ROW4 = 'grid grid-cols-4 gap-[6px] mb-[16px]';
const TOG_ROW5 = 'grid-cols-5 gap-[5px]';
const TOG_BTN2 =
  'px-[8px] py-[14px] rounded-[10px]! border-[1.5px]! border-[rgba(10,22,40,.09)]! bg-white! text-[#445570]! cursor-pointer font-[Cairo,sans-serif] font-bold text-[14px] flex items-center justify-center gap-[8px] shadow-[0_1px_4px_rgba(10,22,40,.06)]!';
/* الحشو ونصف القطر وحجم الخط بدون ! عشان قواعد الصفوف (.tog-row4 .tog-btn / .tog-row5) تقدر تغلبها زي الأصل */
const TOG_BTN =
  'px-[8px] py-[15px] rounded-[10px] border-[1.5px]! border-[rgba(10,22,40,.09)]! bg-white! text-[#445570]! cursor-pointer font-[Cairo,sans-serif] font-bold text-[13px] flex flex-col items-center gap-[6px] shadow-[0_1px_4px_rgba(10,22,40,.06)]!';
const TICON = 'text-[26px] flex items-center justify-center min-w-[26px]';
const CHIPS = 'flex flex-wrap gap-[8px]';
const CHIP =
  'flex items-center gap-[6px] rounded-[50px]! border-[1.5px]! border-[rgba(10,22,40,.10)]! bg-white text-[12px]! font-bold text-[#3d4a5c] font-[Cairo,sans-serif] px-[13px]! py-[8px]! cursor-pointer whitespace-nowrap shadow-[0_1px_4px_rgba(10,22,40,.06)]!';
const CICO = 'text-[16px]';

export default function SAdd({ active }: { active?: boolean }) {
  /* ── منطق النموذج (منقول من selectProp/selectDeal/onRentTypeChange في app.js) ── */
  const { user, toast } = useApp();

  /* شريط بيانات السمسار + تعبئة الاسم/الرقم — نفس fillAddFormFromProfile في الأصل */
  useEffect(() => { if (active) fillAddFormFromProfile(); }, [active, user]);
  const form = useAddForm();

  /* أزرار المعاينة في الـ markup الأصلي بتنادي الدوال بالاسم — نفس أسماء الأصل */
  useEffect(() => {
    registerGlobals({
      openPreview: () => form.openPreview(),
      closePreview: () => form.closePreview(),
      confirmSend: () => form.submit(),
      cancelAdSubmit: () => form.cancelAdSubmit(),
    });
  }, [form]);
  const [propType, setPropType] = useState('');
  const [dealType, setDealType] = useState('');
  const [shopDeal, setShopDeal] = useState('');
  const [rentType, setRentType] = useState('يومي');
  const [region, setRegion] = useState('');
  const [chips, setChips] = useState<Record<string, boolean>>({});

  const isAptHouse = propType === 'apt' || propType === 'house';
  const isSaleable = isAptHouse || propType === 'chalet';
  const isWinterish = rentType === 'شهري (شتوي)' || rentType === 'سنوي';

  const vis: Record<string, boolean> = {
    dealSec: isSaleable,
    shopDealSec: propType === 'shop',
    landNote: propType === 'land',
    compoundRow: propType === 'chalet',
    subregionRow: region === 'مدينة مطروح' && propType !== 'chalet',
    rentBox: dealType === 'rent' && isSaleable,
    svcBox: propType === 'chalet' ? !!dealType : (isAptHouse && (dealType === 'sale' || (dealType === 'rent' && isWinterish))),
    finishBox: isSaleable && dealType === 'sale',
    aptSaleExtras: isSaleable && dealType === 'sale',
    aptAreaWrap: isSaleable && dealType === 'sale',
    floorRow: !!propType && propType !== 'land' && propType !== 'shop',
    seaRow: propType === 'chalet' || ['يومي', 'أسبوعي', 'شهري (صيفي)'].includes(rentType),
    chaletPoolRow: propType === 'chalet',
    shopPaymentRow: propType === 'shop' && shopDeal === 'sale',
    restForm: propType === 'land' || (propType === 'shop' && !!shopDeal) || (isSaleable && !!dealType),
  };

  function selectProp(val: string) {
    /* نفس الأصل: نمسح الحقول الخاصة بالنوع ونحتفظ باسم المالك والهاتف والمنطقة */
    ['price', 'size', 'apt-area', 'floor', 'desc', 'compound-name'].forEach((id) => {
      const el = document.getElementById(id) as HTMLInputElement | null;
      if (el) el.value = '';
    });
    const floorDispEl = document.getElementById('floor-display');
    if (floorDispEl) {
      floorDispEl.textContent = 'اختر...';
      floorDispEl.classList.add('diyar-select-placeholder');
      floorDispEl.classList.remove('diyar-select-chosen');
    }
    const priceHintEl = document.getElementById('price-hint');
    if (priceHintEl) priceHintEl.textContent = '';

    resetAddFlags();
    setPropType(val);
    setDealType(val === 'land' ? 'sale' : '');
    setShopDeal('');
    setChips({});
    setRentType('يومي');
    const sel = document.getElementById('rentType') as HTMLInputElement | null;
    if (sel) sel.value = 'يومي';
    const disp = document.getElementById('rentType-display');
    if (disp) { disp.textContent = 'يومي'; disp.classList.add('diyar-select-chosen'); disp.classList.remove('diyar-select-placeholder'); }
    document.querySelectorAll('.chip,.sea-btn,.finish-btn').forEach((b) => b.classList.remove('on'));
    ['btn-apt','btn-house','btn-chalet','btn-land','btn-shop'].forEach((id) => {
      const b = document.getElementById(id); if (b) b.classList.toggle('on', id === 'btn-' + val);
    });
    ['btn-sale','btn-rent','btn-shop-sale','btn-shop-rent'].forEach((id) => {
      const b = document.getElementById(id); if (b) b.classList.remove('on');
    });

    /* نفس الأصل: تسمية وplaceholder حقلي المساحة والدور + placeholder الوصف حسب النوع */
    const isResType = val === 'apt' || val === 'house' || val === 'chalet';
    const sizeLbl = document.getElementById('size-lbl');
    const sizeInp = document.getElementById('size') as HTMLInputElement | null;
    if (sizeLbl) sizeLbl.textContent = isResType ? 'عدد الغرف' : 'المساحة (م²)';
    if (sizeInp) sizeInp.placeholder = isResType ? '3' : '200';
    const floorLbl = document.getElementById('floor-lbl');
    if (floorLbl) floorLbl.textContent = val === 'house' ? 'كام دور' : 'الدور';
    const floorDisp2 = document.getElementById('floor-display');
    if (floorDisp2) floorDisp2.textContent = val === 'house' ? 'اختر عدد الأدوار...' : 'اختر الدور...';
    const priceLbl = document.getElementById('price-lbl');
    if (priceLbl) priceLbl.textContent = 'السعر (ج.م)';
    const descEl = document.getElementById('desc') as HTMLTextAreaElement | null;
    if (descEl) {
      descEl.placeholder =
        val === 'apt' ? 'مثلاً: شقة بإطلالة بحرية، دور ثالث...'
        : val === 'house' ? 'مثلاً: بيت مستقل بحديقة خاصة، دورين...'
        : val === 'chalet' ? 'مثلاً: شاليه بكومباوند مميز، دور أرضي بحديقة...'
        : val === 'land' ? 'مثلاً: أرض في موقع مميز...'
        : 'مثلاً: محل في موقع حيوي، واجهة زجاجية...';
    }
  }

  function selectDeal(val: string) {
    resetAddFlags();
    setDealType(val);
    setChips({});
    ['btn-sale','btn-rent'].forEach((id) => {
      const b = document.getElementById(id); if (b) b.classList.toggle('on', id === 'btn-' + val);
    });
    document.querySelectorAll('.chip,.finish-btn').forEach((b) => b.classList.remove('on'));
  }

  function selectShopDeal(val: string) {
    setShopDeal(val);
    ['btn-shop-sale','btn-shop-rent'].forEach((id) => {
      const b = document.getElementById(id); if (b) b.classList.toggle('on', id === 'btn-shop-' + val);
    });
    /* نفس الأصل: تسمية السعر بتتغير حسب نوع معاملة المحل */
    const priceLbl = document.getElementById('price-lbl');
    if (priceLbl) priceLbl.textContent = val === 'sale' ? 'سعر التمليك (ج.م)' : 'الإيجار السنوي (ج.م)';
  }

  function onRentTypeChange() {
    const el = document.getElementById('rentType') as HTMLInputElement | null;
    const v = el?.value || 'يومي';
    setRentType(v);
    if (!isWinterish && v !== 'شهري (شتوي)' && v !== 'سنوي') {
      document.querySelectorAll('.chip,.finish-btn').forEach((b) => b.classList.remove('on'));
    }
  }

  function onRegionChange() {
    const el = document.getElementById('region') as HTMLInputElement | null;
    setRegion(el?.value || '');
  }

  function toggleChip(val: string, el: HTMLElement | null) {
    setChips((c) => {
      const next = { ...c, [val]: !c[val] };
      const picked = Object.keys(next).filter((k) => next[k]);
      addFlags.services = picked;
      const sum = document.getElementById('svc-summary');
      if (sum) {
        const labels = picked.map((k) => LMAP[k] || k);
        if (labels.length) { sum.textContent = '✅ ' + labels.join(' · '); sum.classList.remove('hidden'); }
        else sum.classList.add('hidden');
      }
      return next;
    });
    if (el) el.classList.toggle('on');
  }



  function updatePriceHint() {
    const priceEl = document.getElementById('price') as HTMLInputElement | null;
    const hint = document.getElementById('price-hint');
    if (!hint) return;
    hint.textContent = purePriceHint(priceEl ? priceEl.value : '');
  }

  function formatPriceInput(node: any) {
    if (!node) return;
    node.value = formatPriceValue(node.value);
    updatePriceHint();
  }

  useEffect(() => { resetAddFlags(); }, []);

  useEffect(() => {
    registerGlobals({
      selectProp,
      selectDeal,
      selectShopDeal,
      onRentTypeChange,
      onRegionChange,
      toggleChip: (el2: any, key: string) => toggleChip(key, el2 || null),
      selectFurnish: (val: string) => {
        addFlags.aptFurnish = val;
        const y = document.getElementById('btn-furn-yes');
        const n = document.getElementById('btn-furn-no');
        if (y) y.classList.toggle('on', val === 'مفروشة');
        if (n) n.classList.toggle('on', val === 'غير مفروشة');
      },
      selectAptPayment: (val: string) => {
        addFlags.aptPayment = val;
        const c = document.getElementById('btn-apt-cash');
        const i = document.getElementById('btn-apt-install');
        if (c) c.classList.toggle('on', val === 'كاش');
        if (i) i.classList.toggle('on', val === 'أقساط');
      },
      selectShopPayment: (val: string) => {
        addFlags.shopPayment = val;
        const c = document.getElementById('btn-pay-cash');
        const i = document.getElementById('btn-pay-install');
        if (c) c.classList.toggle('on', val === 'كاش');
        if (i) i.classList.toggle('on', val === 'أقساط');
      },
      selectSea: (el2: HTMLElement, val: string) => {
        addFlags.nearSea = val;
        document.querySelectorAll('.sea-btn').forEach((b) => b.classList.remove('on'));
        if (el2 && el2.classList) el2.classList.add('on');
      },
      selectChaletPool: (val: string) => {
        addFlags.chaletPool = val;
        const y = document.getElementById('btn-pool-yes');
        const n = document.getElementById('btn-pool-no');
        if (y) y.classList.toggle('on', val === 'حمام سباحة');
        if (n) n.classList.toggle('on', val === 'بدون');
      },
      selectFinish: (val: string) => {
        addFlags.finishVal = val;
        document.querySelectorAll('.finish-btn').forEach((b) => b.classList.remove('on'));
        const id = ({ 'سوبر لوكس': 'fin-super', 'لوكس': 'fin-lux', 'نص تشطيب': 'fin-semi', 'عظم': 'fin-bare' } as any)[val];
        const btn = id ? document.getElementById(id) : null;
        if (btn) btn.classList.add('on');
        const summary = document.getElementById('finish-summary');
        if (summary) { summary.textContent = '🎨 التشطيب: ' + val; summary.classList.remove('hidden'); }
      },
      updatePriceHint: () => updatePriceHint(),
      formatPriceInput: (el2: any) => formatPriceInput(el2),
    });
  });

  return (
<div id="s-add" className={'screen' + (active ? ' active' : '')}>
    <button className="back-btn" onClick={(e) => act('go(\'home\')')(e)}>← رجوع</button>
    <div className="form-card">
      <div className="form-title">📝 أضف إعلانك مجاناً</div>

      
      <div className="broker-info-bar" id="add-broker-bar" style={{display: 'none'}}>
        <div className="broker-bar-avatar" id="add-broker-avatar">👤<img id="add-broker-avatar-img" src="" style={{display: 'none', width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', top: '0', left: '0'}} /></div>
        <div style={{flex: '1'}}>
          <div style={{fontSize: '13px', fontWeight: '800', color: '#023e8a'}} id="add-broker-name-lbl">—</div>
          <div style={{fontSize: '11px', color: '#3d4a5c', marginTop: '2px'}} id="add-broker-phone-lbl">—</div>
          <div style={{fontSize: '10px', fontWeight: '700', padding: '2px 8px', borderRadius: '50px', background: '#e0f0ff', color: '#023e8a', display: 'inline-block', marginTop: '3px'}} id="add-broker-type-lbl"></div>
        </div>
        <button onClick={(e) => act('go(\'register\')')(e)} style={{background: '#f0f7ff', border: '1px solid #d0e8ff', color: '#0077b6', borderRadius: '10px', padding: '7px 12px', fontFamily: '\'Cairo\',sans-serif', fontWeight: '700', fontSize: '11px', cursor: 'pointer'}}>✏️ تعديل</button>
      </div>

      <div className={F_GROUP} id="add-name-group">
        <label>اسمك (صاحب الإعلان)</label>
        <input type="text" id="owner-name" placeholder="مثلاً: أحمد محمد" />
      </div>

      <label id="prop-type-lbl">① نوع العقار</label>
      <div className="tog-row4 tog-row5">
        <button className={'tog-btn ' + TOG_BTN} id="btn-apt" onClick={(e) => act('selectProp(\'apt\')')(e)}><span className={'ticon ' + TICON}>🏠</span>شقة</button>
        <button className={'tog-btn ' + TOG_BTN} id="btn-house" onClick={(e) => act('selectProp(\'house\')')(e)}><span className={'ticon ' + TICON}>🏡</span>بيت</button>
        <button className={'tog-btn ' + TOG_BTN} id="btn-chalet" onClick={(e) => act('selectProp(\'chalet\')')(e)}><span className={'ticon ' + TICON}>🏖️</span>شاليه</button>
        <button className={'tog-btn ' + TOG_BTN} id="btn-land" onClick={(e) => act('selectProp(\'land\')')(e)}><span className={'ticon ' + TICON}>🌍</span>أرض</button>
        <button className={'tog-btn ' + TOG_BTN} id="btn-shop" onClick={(e) => act('selectProp(\'shop\')')(e)}><span className={'ticon ' + TICON}>🏪</span>محل</button>
      </div>
      <div id="deal-sec" className={`${vis.dealSec ? "" : "hidden"}`}>
        <label id="deal-sec-lbl">② نوع المعاملة</label>
        <div className={TOG_GRID2}>
          <button className={'tog-btn2 ' + TOG_BTN2} id="btn-sale" onClick={(e) => act('selectDeal(\'sale\')')(e)}><span style={{fontSize: '18px'}}>🔑</span>تمليك</button>
          <button className={'tog-btn2 ' + TOG_BTN2} id="btn-rent" onClick={(e) => act('selectDeal(\'rent\')')(e)}><span style={{fontSize: '18px'}}>🗓️</span>إيجار</button>
        </div>
      </div>
      <div id="land-note" className={`info-box${vis.landNote ? "" : " hidden"}`}>🔑 الأراضي — تمليك فقط</div>
      <div id="shop-deal-sec" className={`${vis.shopDealSec ? "" : "hidden"}`}>
        <label id="shop-deal-sec-lbl">② نوع المعاملة</label>
        <div className={TOG_GRID2}>
          <button className={'tog-btn2 ' + TOG_BTN2} id="btn-shop-sale" onClick={(e) => act('selectShopDeal(\'sale\')')(e)}><span style={{fontSize: '18px'}}>🔑</span>تمليك</button>
          <button className={'tog-btn2 ' + TOG_BTN2} id="btn-shop-rent" onClick={(e) => act('selectShopDeal(\'rent\')')(e)}><span style={{fontSize: '18px'}}>🗓️</span>إيجار سنوي</button>
        </div>
      </div>

      <div id="rent-box" className={`rent-box${vis.rentBox ? "" : " hidden"}`}>
        <label id="rent-box-lbl">نوع الإيجار</label>
        <input type="hidden" id="propType" value={propType} readOnly />
        <input type="hidden" id="dealType" value={dealType} readOnly />
        <input type="hidden" id="shopDeal" value={shopDeal} readOnly />
        <select id="rentType" style={{display: 'none'}}>
          <option defaultValue="يومي">يومي</option>
          <option defaultValue="أسبوعي">أسبوعي</option>
          <option defaultValue="شهري (صيفي)">شهري (صيفي)</option>
          <option defaultValue="شهري (شتوي)">شهري (شتوي)</option>
          <option defaultValue="سنوي">سنوي</option>
        </select>
        <div className={SELECT_TRIGGER} onClick={(e) => act('_openSheet(\'rentType\')')(e)}>
          <span id="rentType-display" className={SELECT_PH}>اختر نوع الإيجار...</span>
          <span className={SELECT_ARROW}>▾</span>
        </div>
      </div>

      <div id="svc-box" className={`svc-box${vis.svcBox ? "" : " hidden"}`}>
        <label id="svc-lbl">③ الخدمات والمرافق المتاحة</label>
        <div className={CHIPS} id="svc-chips-rent">
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'water\')')(e)}><span className={CICO}>💧</span>مياه</button>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'gas\')')(e)}><span className={CICO}>🔥</span>غاز</button>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'elec\')')(e)}><span className={CICO}>⚡</span>كهرباء</button>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'sewage\')')(e)}><span className={CICO}>🚿</span>صرف صحي</button>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'elev\')')(e)}><span className={CICO}>🛗</span>أسانسير</button>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'park\')')(e)}><span className={CICO}>🚗</span>جراج</button>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'sec\')')(e)}><span className={CICO}>🔐</span>أمن وحراسة</button>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'seaview\')')(e)}><span className={CICO}>🌊</span>إطلالة بحر</button>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'furn\')')(e)}><span className={CICO}>🛋️</span>مفروشة</button>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'ac\')')(e)}><span className={CICO}>❄️</span>تكييف</button>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'pool\')')(e)}><span className={CICO}>🏊</span>حمام سباحة</button>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'privatebeach\')')(e)}><span className={CICO}>🏖️</span>شاطئ خاص</button>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'gym\')')(e)}><span className={CICO}>🏋️</span>جيم</button>
        </div>
        
        <div className={CHIPS} id="svc-chips-sale" style={{display: 'none'}}>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'water\')')(e)}><span className={CICO}>💧</span>مياه</button>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'gas\')')(e)}><span className={CICO}>🔥</span>غاز</button>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'elec\')')(e)}><span className={CICO}>⚡</span>كهرباء</button>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'elev\')')(e)}><span className={CICO}>🛗</span>أسانسير</button>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'seaview\')')(e)}><span className={CICO}>🌊</span>إطلالة بحر</button>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'ac\')')(e)}><span className={CICO}>❄️</span>تكييف</button>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'privatebeach\')')(e)}><span className={CICO}>🏖️</span>شاطئ خاص</button>
        </div>
        
        <div className={CHIPS} id="svc-chips-chalet" style={{display: 'none'}}>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'privatebeach\')')(e)}><span className={CICO}>🏖️</span>شاطئ خاص</button>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'pool\')')(e)}><span className={CICO}>🏊</span>حمام سباحة</button>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'compsec\')')(e)}><span className={CICO}>🔐</span>كومباوند أمن</button>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'seaview\')')(e)}><span className={CICO}>🌊</span>إطلالة بحر</button>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'furn\')')(e)}><span className={CICO}>🛋️</span>مفروشة</button>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'ac\')')(e)}><span className={CICO}>❄️</span>تكييف</button>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'gym\')')(e)}><span className={CICO}>🏋️</span>جيم</button>
          <button className={'chip ' + CHIP} onClick={(e) => act('toggleChip(this,\'park\')')(e)}><span className={CICO}>🚗</span>جراج</button>
        </div>
        <div id="svc-summary" className="svc-summary hidden"></div>
      </div>

      <div id="finish-box" className={`finish-box${vis.finishBox ? "" : " hidden"}`}>
        <label id="finish-lbl">🎨 التشطيب</label>
        <div className={TOG_GRID4} style={{gap: '8px'}}>
          <button className="finish-btn" id="fin-super" onClick={(e) => act('selectFinish(\'سوبر لوكس\')')(e)}><span className="fico">✨</span>سوبر لوكس</button>
          <button className="finish-btn" id="fin-lux" onClick={(e) => act('selectFinish(\'لوكس\')')(e)}><span className="fico">🏅</span>لوكس</button>
          <button className="finish-btn" id="fin-semi" onClick={(e) => act('selectFinish(\'نص تشطيب\')')(e)}><span className="fico">🔨</span>نص تشطيب</button>
          <button className="finish-btn" id="fin-bare" onClick={(e) => act('selectFinish(\'عظم\')')(e)}><span className="fico">🧱</span>عظم</button>
        </div>
        <div id="finish-summary" className="finish-summary hidden"></div>
      </div>

      
      <div id="apt-sale-extras" className={`${vis.aptSaleExtras ? "" : "hidden"}`}>
        <div style={{background: 'linear-gradient(135deg,#f0f7ff,#e8f4ff)', border: '1px solid #c8e6ff', borderRadius: '16px', padding: '16px', marginBottom: '16px'}}>
          <label style={{color: '#023e8a', marginBottom: '12px', display: 'block'}}>🛋️ الفرش</label>
          <div className={TOG_GRID2}>
            <button className={'tog-btn2 ' + TOG_BTN2} id="btn-furn-yes" onClick={(e) => act('selectFurnish(\'مفروشة\')')(e)}><span style={{fontSize: '18px'}}>🛋️</span>مفروشة</button>
            <button className={'tog-btn2 ' + TOG_BTN2} id="btn-furn-no" onClick={(e) => act('selectFurnish(\'غير مفروشة\')')(e)}><span style={{fontSize: '18px'}}>🏠</span>غير مفروشة</button>
          </div>
        </div>
        <div style={{background: 'linear-gradient(135deg,#f0fff8,#e8fff2)', border: '1px solid #b8f0d8', borderRadius: '16px', padding: '16px', marginBottom: '16px'}}>
          <label style={{color: '#0a7a4a', marginBottom: '12px', display: 'block'}}>💳 طريقة الدفع</label>
          <div className={TOG_GRID2}>
            <button className={'tog-btn2 ' + TOG_BTN2} id="btn-apt-cash" onClick={(e) => act('selectAptPayment(\'كاش\')')(e)}><span style={{fontSize: '18px'}}>💵</span>كاش</button>
            <button className={'tog-btn2 ' + TOG_BTN2} id="btn-apt-install" onClick={(e) => act('selectAptPayment(\'أقساط\')')(e)}><span style={{fontSize: '18px'}}>📅</span>أقساط</button>
          </div>
        </div>
      </div>

      <div id="rest-form" className={`${vis.restForm ? "" : "hidden"}`}>
        <div className={F_GROUP}>
          <label id="region-lbl">المنطقة في مطروح</label>
          <select id="region" style={{display: 'none'}}>
            <option value="">اختر المنطقة...</option>
            <option>مدينة مطروح</option><option>علم الروم</option>
            <option>الساحل الشمالي</option><option>سيدي عبد الرحمن</option>
            <option>مارينا</option><option>الضبعة</option>
            <option>النجيلة</option><option>أخرى</option>
          </select>
          <div className={SELECT_TRIGGER} onClick={(e) => act('_openSheet(\'region\')')(e)}>
            <span id="region-display" className={SELECT_PH}>اختر المنطقة...</span>
            <span className={SELECT_ARROW}>▾</span>
          </div>
        </div>
        <div id="compound-row" className={`f-group${vis.compoundRow ? "" : " hidden"}`}>
          <label>اسم الكومباوند أو البحر</label>
          <input type="text" id="compound-name" placeholder="مثلاً: مراسي، هاسيندا، تلال الساحل..." />
        </div>
        <div id="subregion-row" className={`f-group${vis.subregionRow ? "" : " hidden"}`}>
          <label>الحي / المنطقة في مرسى مطروح</label>
          <input type="text" id="subregion" placeholder="اكتب اسم الحي أو المنطقة..." />
        </div>
        <div className={ROW2}>
          <div>
            <label id="price-lbl">السعر (ج.م)</label>
            <input type="number" id="price" placeholder="0" onInput={(e) => act('updatePriceHint()')(e)} />
            <div className={PRICE_HINT} id="price-hint"></div>
          </div>
          <div>
            <label id="size-lbl">عدد الغرف</label>
            <input type="number" id="size" placeholder="3" />
            <div id="apt-area-wrap" className={`${vis.aptAreaWrap ? '' : 'hidden'}`} style={{marginTop: '8px'}}>
              <label style={{fontSize: '12px', color: '#3d4a5c', fontWeight: '700', marginBottom: '4px', display: 'block'}}>المساحة (م²)</label>
              <input type="number" id="apt-area" placeholder="120" />
            </div>
          </div>
        </div>
        <div id="floor-row" className={`f-group${vis.floorRow ? "" : " hidden"}`}>
          <label id="floor-lbl">الدور</label>
          <select id="floor" style={{display: 'none'}}>
            <option value="">اختر الدور...</option>
            <option>أرضي</option><option>أول</option><option>ثاني</option>
            <option>ثالث</option><option>رابع</option><option>خامس</option>
            <option>سادس فأعلى</option><option>روف</option>
          </select>
          <div className={SELECT_TRIGGER} onClick={(e) => act('_openSheet(\'floor\')')(e)}>
            <span id="floor-display" className={SELECT_PH}>اختر الدور...</span>
            <span className={SELECT_ARROW}>▾</span>
          </div>
        </div>
        <div id="sea-row" className={`f-group${vis.seaRow ? "" : " hidden"}`}>
          <label id="sea-lbl">🌊 المسافة عن البحر</label>
          <div className={TOG_GRID4} id="sea-options-normal">
            <button className="sea-btn" onClick={(e) => act('selectSea(this,\'على البحر مباشرة\')')(e)}><span className="sico">🏖️</span>على البحر مباشرة</button>
            <button className="sea-btn" onClick={(e) => act('selectSea(this,\'أقل من 500م\')')(e)}><span className="sico">🚶</span>أقل من 500م</button>
            <button className="sea-btn" onClick={(e) => act('selectSea(this,\'500م - 1كم\')')(e)}><span className="sico">🛤️</span>500م - 1كم</button>
            <button className="sea-btn" onClick={(e) => act('selectSea(this,\'أكثر من 1كم\')')(e)}><span className="sico">📍</span>أكثر من 1كم</button>
          </div>
          <div className="tog-row4 tog-row5" id="sea-options-chalet" style={{display: 'none'}}>
            <button className="sea-btn" onClick={(e) => act('selectSea(this,\'صف أول\')')(e)}><span className="sico">🥇</span>صف أول</button>
            <button className="sea-btn" onClick={(e) => act('selectSea(this,\'صف تاني\')')(e)}><span className="sico">🥈</span>صف تاني</button>
            <button className="sea-btn" onClick={(e) => act('selectSea(this,\'صف تالت\')')(e)}><span className="sico">🥉</span>صف تالت</button>
            <button className="sea-btn" onClick={(e) => act('selectSea(this,\'صف رابع\')')(e)}><span className="sico">🏘️</span>صف رابع</button>
            <button className="sea-btn" onClick={(e) => act('selectSea(this,\'أكثر من 500 متر\')')(e)}><span className="sico">📍</span>أكثر من 500م</button>
          </div>
        </div>
        <div id="chalet-pool-row" className={`f-group${vis.chaletPoolRow ? "" : " hidden"}`}>
          <label>🏊 حمام سباحة</label>
          <div className={TOG_GRID2}>
            <button className={'tog-btn2 ' + TOG_BTN2} id="btn-pool-yes" onClick={(e) => act('selectChaletPool(\'حمام سباحة\')')(e)}><span style={{fontSize: '18px'}}>🏊</span>حمام سباحة</button>
            <button className={'tog-btn2 ' + TOG_BTN2} id="btn-pool-no" onClick={(e) => act('selectChaletPool(\'بدون\')')(e)}><span style={{fontSize: '18px'}}>🚫</span>بدون</button>
          </div>
        </div>
        <div id="shop-area-row" className="f-group hidden" style={{display: 'none!important'}}></div>
        <div id="shop-payment-row" className={`f-group${vis.shopPaymentRow ? "" : " hidden"}`}>
          <label>💳 طريقة الدفع</label>
          <div className={TOG_GRID2}>
            <button className={'tog-btn2 ' + TOG_BTN2} id="btn-pay-cash" onClick={(e) => act('selectShopPayment(\'كاش\')')(e)}><span style={{fontSize: '18px'}}>💵</span>كاش</button>
            <button className={'tog-btn2 ' + TOG_BTN2} id="btn-pay-install" onClick={(e) => act('selectShopPayment(\'أقساط\')')(e)}><span style={{fontSize: '18px'}}>📅</span>أقساط</button>
          </div>
        </div>
        <div className={F_GROUP} id="add-phone-group">
          <label>رقم واتساب الخاص بك</label>
          <input type="tel" id="phone" placeholder="010xxxxxxxx" />
        </div>
        <div className={F_GROUP}>
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px'}}>
            <label style={{marginBottom: '0'}}>وصف مختصر (اختياري)</label>
            <button type="button" id="ai-desc-btn" onClick={() => form.aiGenerateDesc()} style={{background: 'linear-gradient(135deg,#5b21b6,#7c3aed)', color: 'white', border: 'none', padding: '7px 13px', borderRadius: '50px', fontFamily: '\'Cairo\',sans-serif', fontWeight: '800', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', boxShadow: '0 3px 10px rgba(124,58,237,.35)', transition: 'all .2s', whiteSpace: 'nowrap'}} onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-1px)'; }} onMouseOut={(e) => { e.currentTarget.style.transform = ''; }}>
              <span id="ai-desc-btn-icon">✨</span>
              <span id="ai-desc-btn-text">اكتب بالذكاء الاصطناعي</span>
            </button>
          </div>
          <textarea id="desc" placeholder="سيُكتب تلقائياً بالذكاء الاصطناعي عند الضغط على الزر أعلاه، أو اكتب وصفك يدوياً..."></textarea>
        </div>
        <div className={F_GROUP}>
          <label id="photo-area-label">{`📸 صور العقار — اختياري (حتى 5 صور) · ${form.photos.length}/5 صور`}</label>
          <div className={PHOTO_AREA} id="photo-area" onClick={(e) => act('document.getElementById(\'photo-input\').click()')(e)}>
            <div className={PHOTO_PH} id="photo-placeholder">
              <span style={{fontSize: '36px'}}>📷</span>
              <div style={{fontWeight: '700', color: '#0077b6', marginTop: '6px'}}>اضغط لإضافة صور</div>
              <div style={{fontSize: '12px', color: '#3d4a5c', marginTop: '3px'}}>JPG, PNG</div>
            </div>
            <div className={PHOTO_PREVIEWS} id="photo-previews" style={{display: form.previews.length ? 'flex' : 'none'}}>
              {form.previews.map((src, i) => (
                <div className="photo-preview" key={i} style={{ position: 'relative' }}>
                  <img src={src} alt="" />
                  <button type="button" onClick={(e) => { e.stopPropagation(); form.removePhoto(i); }} style={{ position: 'absolute', top: '-6px', left: '-6px', width: '22px', height: '22px', borderRadius: '50%', background: '#dc2626', color: '#fff', border: '2px solid #fff', fontSize: '11px', fontWeight: 900, cursor: 'pointer', lineHeight: 1 }}>✕</button>
                </div>
              ))}
            </div>
          </div>
          <input type="file" id="photo-input" accept="image/*" multiple style={{display: 'none'}} onChange={(e) => { form.addPhotos(e.target.files); e.currentTarget.value = ''; }} />
        </div>
        
        <div className="featured-toggle-row" onClick={() => form.setFeatured(!form.featured)} id="featured-toggle-row">
          <div>
            <div style={{fontSize: '15px', fontWeight: '800', color: '#92400e'}}>⭐ مَيِّز إعلانك</div>
            <div style={{fontSize: '12px', color: '#b45309', marginTop: '3px'}}>يظهر في الأعلى بإطار ذهبي · <span id="form-feat-price-hint">50</span> ج.م فقط</div>
          </div>
          <div className={'toggle-switch' + (form.featured ? ' on' : '')} id="featured-toggle-sw"><div className={TOGGLE_KNOB}></div></div>
        </div>

        
        <div className="featured-payment-box" id="featured-payment-box">
          <div className="payment-title">⭐ تفاصيل التمييز</div>
          <div className="payment-sub">حوّل <strong id="form-feat-price-sub">50</strong> ج.م فودافون كاش إلى الرقم أدناه، ثم اضغط زر الواتساب وسيُرسل تفاصيل إعلانك تلقائياً</div>
          <div className="payment-wallet">
            <div className="payment-wallet-label">رقم فودافون كاش</div>
            <div className="payment-wallet-num" id="form-feat-wallet">01005581620</div>
          </div>
          <div style={{textAlign: 'center', marginBottom: '16px'}}><span className="payment-amount">💰 <span id="form-feat-price-pill">50</span> ج.م</span></div>
          <button className="btn-wa-confirm" onClick={(e) => act('sendFeaturedRequest()')(e)}>
            <svg width={18} height={18} viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" /><path d="M12 0C5.373 0 0 5.373 0 12c0 2.096.543 4.063 1.494 5.771L0 24l6.381-1.474A11.94 11.94 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.885 0-3.65-.51-5.17-1.4l-.37-.22-3.79.875.944-3.686-.241-.381A9.964 9.964 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" /></svg>
            تواصل واتساب لتمييز إعلانك
          </button>
        </div>

        <div className={SUBMIT_WRAP} id="submit-btn-wrap">
          <button className={SUBMIT_BTN} id="submit-ad-btn" onClick={() => form.submitDirect()} disabled={form.busy}>
            <svg width={20} height={20} viewBox="0 0 24 24" fill="white" style={{flexShrink: '0'}}><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" /></svg>
            إرسال الإعلان
          </button>
          <button className="submit-cancel-btn hidden" id="submit-cancel-btn" onClick={(e) => act('cancelAdSubmit()')(e)} title="إلغاء الإرسال">✕</button>
        </div>
        <p style={{textAlign: 'center', fontSize: '12px', color: '#3d4a5c', marginTop: '10px'}}>⏳ سيصلك رد خلال دقائق بعد المراجعة</p>
      </div>
    </div>
  </div>
  );
}
