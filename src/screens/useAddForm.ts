import { useCallback, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { compressImageFile, IMAGE_TARGET_SIZE } from '../lib/photos';
import { abortActiveUploads, uploadFile } from '../services/cloudinary';
import { loadDB, saveAdToSB, saveDB } from '../lib/storage';
import { notifyAdminNewAd } from '../services/telegram';
import { normPhone } from '../lib/storage';
import { MAX_IMAGES } from '../constants';
import { getNextAdCode } from '../lib/adcode';
import { buildAdMsg } from '../lib/pure/adMsg';
import { addFlags, resetAddFlags } from './addFlags';

const val = (id: string) => ((document.getElementById(id) as HTMLInputElement | null)?.value || '').trim();

/* اهتزاز خفيف للحقل الغلط — بيحترم prefers-reduced-motion من الـ CSS */
const shakeField = (id: string) => {
  const el = document.getElementById(id) as HTMLElement | null;
  if (!el) return;
  el.classList.remove('dy-shake');
  void el.offsetWidth;
  el.classList.add('dy-shake');
  setTimeout(() => el.classList.remove('dy-shake'), 320);
};

/* منطق نموذج إضافة العقار — منقول من validateForm/openPreview/confirmSend/cancelAdSubmit في app.js */
export function useAddForm() {
  const { user, toast, go, refreshDB, settings, setLastAd } = useApp();
  const [photos, setPhotos] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [pct, setPct] = useState(0);
  const [featured, setFeatured] = useState(false);
  const pendingAd = useRef<any>(null);
  const inProgress = useRef(false);

  /* نفس handlePhotos في الأصل: فحص النوع (بما فيه HEIC)، حد أقصى للصور، 50MB لكل صورة،
     تصغير قبل الرفع، ونفس رسائل التنبيه بالحرف */
  const addPhotos = useCallback(async (files: FileList | null) => {
    if (!files || !files.length) return;
    const list = Array.from(files);
    const isImage = (f: File) => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name);
    const incoming = list.filter(isImage);
    const unknown = list.filter((f) => !isImage(f));
    if (unknown.length) toast('⚠️ تم تجاهل ' + unknown.length + ' ملف غير مدعوم (فقط صور)');

    const remain = Math.max(0, MAX_IMAGES - photos.length);
    let accepted = incoming;
    if (accepted.length > remain) {
      toast('⚠️ يمكن إضافة ' + remain + ' صورة فقط (وصلت الحد الأقصى ' + MAX_IMAGES + ')');
      accepted = accepted.slice(0, remain);
    }

    const MAX_IMAGE_SIZE = 50 * 1024 * 1024;
    const out: File[] = [];
    for (const f of accepted) {
      if (f.size > MAX_IMAGE_SIZE) { toast('❌ الصورة كبيرة جداً (الحد 50MB): ' + (f.name || '')); continue; }
      let finalFile = f;
      if (f.size > IMAGE_TARGET_SIZE) {
        toast('⏳ جاري تصغير الصورة...');
        const compressed = await compressImageFile(f, IMAGE_TARGET_SIZE);
        finalFile = new File([compressed], f.name || 'image.jpg', { type: compressed.type || 'image/jpeg' });
      }
      out.push(finalFile);
    }
    if (!out.length) return;
    setPhotos((p) => [...p, ...out]);
    setPreviews((p) => [...p, ...out.map((f) => URL.createObjectURL(f))]);
  }, [photos.length, toast]);

  const removePhoto = useCallback((i: number) => {
    setPhotos((p) => p.filter((_, idx) => idx !== i));
    setPreviews((p) => p.filter((_, idx) => idx !== i));
  }, []);

  /* نفس validateForm في الأصل: تحقق من الحقول ثم بناء الإعلان — بدون أي كتابة */
  const buildAd = useCallback((): any | null => {
   try {
    const ownerName = val('owner-name');
    const phone = normPhone(val('phone'));
    const region = val('region');
    const price = Number(val('price'));
    const size = Number(val('size'));

    /* نفس ترتيب ونصوص validateForm في الأصل بالحرف */
    if (!ownerName) { toast('❌ الاسم مطلوب — من فضلك أدخل اسمك الكامل'); shakeField('owner-name'); return null; }
    if (!val('propType')) { toast('❌ اختر نوع العقار أولاً (شقة / بيت / شاليه / أرض / محل)'); shakeField('btn-apt'); return null; }
    if (!val('dealType')) { toast('❌ اختر نوع المعاملة (بيع / إيجار)'); shakeField('btn-sale'); return null; }
    if (!region) { toast('❌ اختر المنطقة من القائمة'); shakeField('region-display'); return null; }
    if (region === 'مدينة مطروح' && val('propType') !== 'chalet' && !val('subregion')) {
      toast('❌ اكتب اسم الحي أو المنطقة في مدينة مطروح'); shakeField('subregion'); return null;
    }
    if (!price || isNaN(Number(price)) || Number(price) <= 0) { toast('❌ السعر مطلوب ويجب أن يكون رقمًا أكبر من الصفر'); shakeField('price'); return null; }
    if (!phone) { toast('❌ رقم الواتساب مطلوب — من فضلك أدخله'); shakeField('phone'); return null; }
    if (!/^(010|011|012|015)\d{8}$/.test(phone)) { toast('⚠️ رقم الواتساب غير صحيح — من فضلك تأكد منه'); shakeField('phone'); return null; }
    if (!size || size <= 0) { toast('⚠️ اكتب ' + (['apt', 'house', 'chalet'].includes(val('propType') || '') ? 'عدد الغرف' : 'المساحة')); shakeField('size'); return null; }

    const id = 'ad_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
    /* نفس شروط validateForm في الأصل: كل حقل بيتقرأ بس في الحالة اللي بيظهر فيها */
    const propType = val('propType');
    const dealType = val('dealType');
    const isRes = propType === 'apt' || propType === 'house' || propType === 'chalet';
    return {
      id,
      propType,
      dealType,
      rentType: dealType === 'rent' && isRes ? val('rentType') : '',
      region,
      subRegion: val('subregion'),
      compoundName: propType === 'chalet' ? val('compound-name') : '',
      price: String(price),
      size: String(size),
      aptArea: isRes && dealType === 'sale' ? val('apt-area') : '',
      floor: propType === 'apt' || propType === 'house' ? val('floor') : '',
      nearSea: addFlags.nearSea,
      chaletPool: addFlags.chaletPool,
      finishVal: addFlags.finishVal,
      aptFurnish: addFlags.aptFurnish,
      aptPayment: addFlags.aptPayment,
      shopPayment: propType === 'shop' && dealType === 'sale' ? addFlags.shopPayment : '',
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
   } catch (e: any) {
     /* نفس validateForm في الأصل */
     console.error('validateForm error:', e);
     toast('❌ حدث خطأ أثناء التحقق من البيانات');
     return null;
   }
  }, [featured, toast, user]);

  /* نفس openPreview في الأصل: يعرض المعاينة بنص buildAdMsg قبل أي إرسال */
  const openPreview = useCallback(() => {
    try {
      const ad = buildAd();
      if (!ad) return;
      pendingAd.current = ad;
      const msgEl = document.getElementById('preview-msg');
      if (msgEl) msgEl.textContent = buildAdMsg(ad);
      const ov = document.getElementById('preview-overlay');
      if (ov) ov.classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e: any) {
      console.error('openPreview error:', e);
      toast('❌ حدث خطأ أثناء فتح المعاينة');
    }
  }, [buildAd, toast]);

  /* نفس closePreview في الأصل */
  const closePreview = useCallback(() => {
    const ov = document.getElementById('preview-overlay');
    if (ov) ov.classList.add('hidden');
    pendingAd.current = null;
  }, []);

  /* نفس _setSubmitBtnBusy / _resetSubmitBtnUI في الأصل */
  const setSubmitBtnBusy = useCallback((on: boolean) => {
    const btn = document.getElementById('submit-ad-btn') as HTMLButtonElement | null;
    const cancelBtn = document.getElementById('submit-cancel-btn');
    if (btn) {
      if (on) {
        btn.dataset.origHtml = btn.dataset.origHtml || btn.innerHTML;
        btn.disabled = true;
        btn.style.opacity = '0.75';
      } else if (btn.dataset.origHtml) {
        btn.innerHTML = btn.dataset.origHtml;
        btn.disabled = false;
        btn.style.opacity = '1';
      }
    }
    if (cancelBtn) cancelBtn.classList.toggle('hidden', !on);
  }, []);

  /* المسارين منفصلين زي الأصل:
     submitAdDirect = زر «إرسال الإعلان» (من غير معاينة) · confirmSend = زر الإرسال جوه المعاينة */
  const doSubmit = useCallback(async (ad: any, mode: 'direct' | 'review') => {
    if (busy) return;
    closePreview();

    setBusy(true);
    setPct(0);
    inProgress.current = true;
    setSubmitBtnBusy(true);
    try {
      const dbNow = loadDB();
      saveDB({ pending: [ad, ...(dbNow.pending || [])], approved: dbNow.approved || [] });
      setLastAd(ad);
      setPhotos([]); setPreviews([]); setBusy(false); setPct(0); setFeatured(false);
      resetAddFlags();
      toast(mode === 'direct' ? '✅ تم إرسال إعلانك بنجاح!' : '✅ تم إرسال إعلانك للمراجعة!');
      go('success');

      const photoFiles = photos.slice();
      (async () => {
        try {
          const code = await getNextAdCode();
          if (code) { ad.adCode = code; ad._codeIsTemp = false; }
        } catch (e) { }
        let uploadFailed = false;
        /* نفس _withTimeout في الأصل: سقف زمني شامل 5 دقائق على رفع الصور */
        const BG_FINISH_TIMEOUT_MS = 300000;
        try {
          const uploadAll = (async () => {
            const urls: string[] = [];
            for (let i = 0; i < photoFiles.length; i++) {
              const u = await uploadFile(photoFiles[i], (p) => setPct(Math.round(((i + p / 100) / photoFiles.length) * 100)));
              urls.push(u);
            }
            return urls;
          })();
          ad.photos = await Promise.race([
            uploadAll,
            new Promise<string[]>((_, reject) => setTimeout(() => reject(new Error('انتهت مهلة رفع الصور')), BG_FINISH_TIMEOUT_MS)),
          ]);
        } catch (e: any) {
          uploadFailed = true;
          console.warn('[submit-bg] فشل رفع الصور:', e?.message);
        }
        const db2 = loadDB();
        db2.pending = (db2.pending || []).map((x) => (x.id === ad.id ? ad : x));
        saveDB(db2);
        setLastAd((prev) => (prev && prev.id === ad.id ? { ...ad } : prev));
        try {
          await saveAdToSB(ad, 'pending');
          /* نفس الأصل: الإعلان اتحفظ لكن من غير صوره — تحذير واضح بدل الصمت */
          if (uploadFailed && photoFiles.length > 0 && (!ad.photos || !ad.photos.length)) {
            toast('⚠️ تم حفظ الإعلان لكن فشل رفع الصور — راجع "إعلاناتي" لإعادة المحاولة');
          }
        } catch (e: any) {
          /* نفس الأصل: فشل الحفظ النهائي — الإعلان محلي بس، والمستخدم لازم يعرف */
          console.error('[submit-bg] فشل حفظ الإعلان نهائياً:', e?.message);
          ad._sendFailed = true;
          const db3 = loadDB();
          db3.pending = (db3.pending || []).map((x) => (x.id === ad.id ? ad : x));
          saveDB(db3);
          toast('⚠️ تعذّر إرسال إعلانك (' + (ad.adCode || '') + ') — تحقق من الاتصال وأعد المحاولة من "إعلاناتي"');
        }
        notifyAdminNewAd(ad).catch(() => {});
        try { await refreshDB(true); } catch (e) {}
        inProgress.current = false;
        setSubmitBtnBusy(false);
      })();
    } catch (err: any) {
      setBusy(false);
      inProgress.current = false;
      setSubmitBtnBusy(false);
      /* نفس submitAdDirect في الأصل: رسالة الخطأ أو «حدث خطأ غير معروف»، وأخطاء الشبكة ليها نص مختلف */
      /* نفس الأصل: رسالة مختلفة لكل مسار — submitAdDirect بتقول «حدث خطأ غير معروف»، وconfirmSend «حدث خطأ أثناء إرسال الإعلان» */
      let msg = err?.message || (mode === 'direct' ? 'حدث خطأ غير معروف' : 'حدث خطأ أثناء إرسال الإعلان');
      if (String(msg).includes('network') || String(msg).includes('fetch')) msg = 'تحقق من اتصال الإنترنت';
      toast('❌ ' + msg);
    }
  }, [busy, closePreview, go, photos, refreshDB, setLastAd, setSubmitBtnBusy, toast]);

  /* زر «إرسال الإعلان» في الأصل بينادي submitAdDirect — من غير معاينة */
  const submitDirect = useCallback(() => {
    const ad: any = buildAd();
    if (!ad) return;
    return doSubmit(ad, 'direct');
  }, [buildAd, doSubmit]);

  /* زر الإرسال جوه المعاينة في الأصل بينادي confirmSend */
  const submit = useCallback(() => {
    const ad: any = pendingAd.current;
    if (!ad) return;
    return doSubmit(ad, 'review');
  }, [doSubmit]);

  /* نفس cancelAdSubmit في الأصل */
  const cancelAdSubmit = useCallback(() => {
    if (!inProgress.current) return;
    abortActiveUploads();
    inProgress.current = false;
    setBusy(false);
    setPct(0);
    setSubmitBtnBusy(false);
    toast('🚫 تم إلغاء إرسال الإعلان');
  }, [setSubmitBtnBusy, toast]);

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

  return {
    photos, previews, addPhotos, removePhoto,
    buildAd, openPreview, closePreview, submit, submitDirect, cancelAdSubmit,
    busy, pct, featured, setFeatured, settings, aiGenerateDesc, aiBusy,
  };
}
