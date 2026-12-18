import { useCallback, useState } from 'react';
import { useApp } from '../context/AppContext';
import { compressImageFile } from '../lib/photos';
import { uploadFile } from '../services/cloudinary';
import { loadDB, saveAdToSB, saveDB } from '../lib/storage';
import { notifyAdminNewAd } from '../services/telegram';
import { normPhone } from '../lib/storage';
import { MAX_IMAGES } from '../constants';
import { getNextAdCode } from '../lib/adcode';
import { addFlags, resetAddFlags } from './addFlags';

const val = (id: string) => ((document.getElementById(id) as HTMLInputElement | null)?.value || '').trim();

/* منطق نموذج إضافة العقار — منقول من handlePhotos/submitAdDirect في app.js */
export function useAddForm() {
  const { user, toast, go, refreshDB, settings, setLastAd } = useApp();
  const [photos, setPhotos] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [pct, setPct] = useState(0);
  const [featured, setFeatured] = useState(false);

  const addPhotos = useCallback(async (files: FileList | null) => {
    if (!files || !files.length) return;
    const room = MAX_IMAGES - photos.length;
    const picked = Array.from(files).slice(0, Math.max(0, room));
    if (!picked.length) { toast('⚠️ الحد الأقصى ' + MAX_IMAGES + ' صور'); return; }
    const out: File[] = [];
    for (const f of picked) out.push(await compressImageFile(f));
    setPhotos((p) => [...p, ...out]);
    setPreviews((p) => [...p, ...out.map((f) => URL.createObjectURL(f))]);
  }, [photos.length, toast]);

  const removePhoto = useCallback((i: number) => {
    setPhotos((p) => p.filter((_, idx) => idx !== i));
    setPreviews((p) => p.filter((_, idx) => idx !== i));
  }, []);

  const submit = useCallback(async () => {
    if (busy) return;
    const ownerName = val('owner-name');
    const phone = normPhone(val('phone'));
    const region = val('region');
    const price = Number(val('price'));
    const size = Number(val('size'));

    if (!ownerName) { toast('⚠️ اكتب اسمك'); return; }
    if (!/^(010|011|012|015)\d{8}$/.test(phone)) { toast('⚠️ رقم موبايل غير صحيح'); return; }
    if (!region) { toast('⚠️ اختر المنطقة'); return; }
    if (!price || price <= 0) { toast('⚠️ اكتب السعر'); return; }
    if (!size || size <= 0) { toast('⚠️ اكتب ' + (['apt', 'house', 'chalet'].includes(val('propType') || '') ? 'عدد الغرف' : 'المساحة')); return; }

    setBusy(true);
    setPct(0);
    try {
      const id = 'ad_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
      const ad: any = {
        id,
        propType: val('propType'),
        dealType: val('dealType'),
        rentType: val('rentType') || '',
        region,
        subRegion: val('subregion'),
        compoundName: val('compound-name'),
        price: String(price),
        size: String(size),
        aptArea: val('apt-area'),
        floor: val('floor'),
        nearSea: addFlags.nearSea,
        chaletPool: addFlags.chaletPool,
        finishVal: addFlags.finishVal,
        aptFurnish: addFlags.aptFurnish,
        aptPayment: addFlags.aptPayment,
        shopPayment: addFlags.shopPayment,
        services: addFlags.services.slice(),
        desc: val('desc'),
        ownerName,
        phone,
        featured: featured,
        submittedAt: new Date().toLocaleString('ar-EG'),
        submitted_ts: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        submitterPhone: user?.phone || phone,
        adCode: 'MT-' + id.slice(-6).toUpperCase(),
        _codeIsTemp: true,
        photos: [] as string[],
      };

      const dbNow = loadDB();
      saveDB({ pending: [ad, ...(dbNow.pending || [])], approved: dbNow.approved || [] });
      setLastAd(ad);
      setPhotos([]); setPreviews([]); setBusy(false); setPct(0); setFeatured(false);
      toast('✅ تم إرسال إعلانك بنجاح!');
      go('success');

      const photoFiles = photos.slice();
      (async () => {
        try {
          const code = await getNextAdCode();
          if (code) { ad.adCode = code; ad._codeIsTemp = false; }
        } catch (e) { }
        try {
          const urls: string[] = [];
          for (let i = 0; i < photoFiles.length; i++) {
            const u = await uploadFile(photoFiles[i], (p) => setPct(Math.round(((i + p / 100) / photoFiles.length) * 100)));
            urls.push(u);
          }
          ad.photos = urls;
        } catch (e: any) {
          console.warn('[submit-bg] فشل رفع الصور:', e?.message);
        }
        const db2 = loadDB();
        db2.pending = (db2.pending || []).map((x) => (x.id === ad.id ? ad : x));
        saveDB(db2);
        setLastAd((prev) => (prev && prev.id === ad.id ? { ...ad } : prev));
        try { await saveAdToSB(ad, 'pending'); } catch (e: any) { console.error('[submit-bg] حفظ Firebase:', e?.message); }
        notifyAdminNewAd(ad).catch(() => {});
        try { await refreshDB(true); } catch (e) {}
      })();
    } catch (e: any) {
      setBusy(false);
      toast('❌ ' + (e?.message || 'حدث خطأ'));
    }
  }, [busy, featured, go, photos, refreshDB, setLastAd, toast, user]);

  /* توليد الوصف بالـ AI — نفس طلب ai-assistant.js: نفس الملخص ونفس التحقق ونفس حالات الزرار */
  const [aiBusy, setAiBusy] = useState(false);
  const aiGenerateDesc = useCallback(async () => {
    const descEl = document.getElementById('desc') as HTMLTextAreaElement | null;
    if (!descEl) return;
    const btn = document.getElementById('ai-desc-btn') as HTMLButtonElement | null;
    const btnIcon = document.getElementById('ai-desc-btn-icon');
    const btnText = document.getElementById('ai-desc-btn-text');
    const region = val('region');
    const subRegion = val('subregion');
    const size = val('size');
    const aptArea = val('apt-area');
    const price = val('price');
    const floor = val('floor');
    const compoundName = val('compound-name');
    const seaBtn = document.querySelector('.sea-btn.on') as HTMLElement | null;
    const nearSea = seaBtn ? (seaBtn.textContent || '').trim().replace(/^\S+\s*/, '') : '';
    const chips = Array.from(document.querySelectorAll('.chip.on')).map((c) =>
      (c.textContent || '').replace(/[\u{1F300}-\u{1FFFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '').replace(/\s+/g, ' ').trim()
    ).filter(Boolean);
    if (!region && !size && !aptArea && chips.length === 0) {
      toast('⚠️ اختر المنطقة والخدمات أولاً حتى يكتب الذكاء الاصطناعي وصفاً دقيقاً');
      return;
    }
    const propBtn = document.querySelector('#btn-apt.on,#btn-house.on,#btn-chalet.on,#btn-land.on,#btn-shop.on') as HTMLElement | null;
    const propType = !propBtn ? '' : propBtn.id === 'btn-apt' ? 'شقة' : propBtn.id === 'btn-house' ? 'بيت' : propBtn.id === 'btn-chalet' ? 'شاليه' : propBtn.id === 'btn-land' ? 'أرض' : 'محل تجاري';
    const dealBtn = document.querySelector('#btn-sale.on,#btn-rent.on,#btn-shop-sale.on,#btn-shop-rent.on') as HTMLElement | null;
    const dealType = !dealBtn ? '' : (dealBtn.id === 'btn-sale' || dealBtn.id === 'btn-shop-sale') ? 'تمليك' : 'إيجار';
    const rentType = dealType === 'إيجار' ? (val('rentType') || '') : '';
    const finBtn = document.querySelector('#fin-super.on,#fin-lux.on,#fin-semi.on,#fin-bare.on') as HTMLElement | null;
    const finish = finBtn ? (finBtn.textContent || '').trim().replace(/^\S+\s*/, '') : '';
    const furnBtn = document.querySelector('#btn-furn-yes.on,#btn-furn-no.on') as HTMLElement | null;
    const furnish = furnBtn ? (furnBtn.textContent || '').trim().replace(/^\S+\s*/, '') : '';
    const payBtn = document.querySelector('#btn-pay-cash.on,#btn-pay-install.on,#btn-apt-cash.on,#btn-apt-install.on') as HTMLElement | null;
    const payment = payBtn ? (payBtn.textContent || '').trim().replace(/^\S+\s*/, '') : '';

    const summary: string[] = [];
    if (propType) summary.push('نوع العقار: ' + propType);
    if (dealType) summary.push('نوع المعاملة: ' + dealType + (rentType ? ' (' + rentType + ')' : ''));
    if (region) summary.push('المنطقة: ' + region + (subRegion ? ' — الحي: ' + subRegion : ''));
    if (compoundName) summary.push('اسم الكومباوند أو البحر: ' + compoundName);
    if (size) summary.push((propType === 'أرض' || propType === 'محل تجاري') ? 'المساحة: ' + size + ' م²' : 'عدد الغرف: ' + size);
    if (aptArea) summary.push('مساحة الشقة: ' + aptArea + ' م²');
    if (floor) summary.push('الدور: ' + floor);
    if (nearSea) summary.push('المسافة عن البحر: ' + nearSea);
    if (finish) summary.push('التشطيب: ' + finish);
    if (furnish) summary.push('الفرش: ' + furnish);
    if (payment) summary.push('طريقة الدفع: ' + payment);
    if (price) summary.push('السعر: ' + Number(price).toLocaleString('ar-EG') + ' ج.م');
    if (chips.length) summary.push('الخدمات المتاحة: ' + chips.join('، '));

    if (btn) { btn.disabled = true; btn.style.opacity = '0.7'; }
    if (btnIcon) btnIcon.textContent = '⏳';
    if (btnText) btnText.textContent = 'جاري الكتابة...';
    setAiBusy(true);
    try {
      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-AI-Mode': 'public', 'HTTP-Referer': window.location.href, 'X-Title': 'Diar - Property Description Generator' },
        body: JSON.stringify({
          model: 'openai/gpt-4o-mini',
          messages: [
            { role: 'system', content: 'أنت خبير تسويق عقاري في مطروح والساحل الشمالي بمصر.\nمهمتك كتابة وصف إعلاني جذاب ومقنع لعقار بناءً على مواصفاته.\n\nشروط الوصف:\n- اكتب بالعربية الفصحى البسيطة المفهومة\n- الوصف بين 3 و5 جمل فقط (لا تطول)\n- ركّز على أبرز مميزات العقار\n- استخدم كلمات تسويقية جاذبة\n- لا تذكر السعر في الوصف\n- لا تستخدم رموز خاصة أو نقاط قائمة\n- اكتب الوصف فقط بدون مقدمة أو خاتمة' },
            { role: 'user', content: 'اكتب وصفاً إعلانياً لهذا العقار:\n\n' + summary.join('\n') },
          ],
          temperature: 0.75,
          max_tokens: 300,
        }),
      });
      if (!resp.ok) {
        let errData: any = {};
        try { errData = await resp.json(); } catch (e) {}
        throw new Error((errData.error && errData.error.message) || 'HTTP ' + resp.status);
      }
      const data = await resp.json();
      const text = String(data?.choices?.[0]?.message?.content || '').trim();
      if (!text) throw new Error('لم يتم توليد وصف');
      descEl.value = text;
      descEl.style.borderColor = '#7c3aed';
      descEl.style.boxShadow = '0 0 0 3px rgba(124,58,237,.15)';
      setTimeout(() => { descEl.style.borderColor = ''; descEl.style.boxShadow = ''; }, 2000);
      toast('✅ تم كتابة الوصف بالذكاء الاصطناعي بنجاح!');
    } catch (e: any) {
      toast('❌ حدث خطأ: ' + (e?.message || 'تحقق من الإنترنت'));
    } finally {
      if (btn) { btn.disabled = false; btn.style.opacity = '1'; }
      if (btnIcon) btnIcon.textContent = '✨';
      if (btnText) btnText.textContent = 'اكتب بالذكاء الاصطناعي';
      setAiBusy(false);
    }
  }, [toast]);

  return { photos, previews, addPhotos, removePhoto, submit, busy, pct, featured, setFeatured, settings, aiGenerateDesc, aiBusy };
}
