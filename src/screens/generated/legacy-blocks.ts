/* eslint-disable */
/* كتل markup منقولة حرفياً من legacy/index.html (نفس الأصل بالحرف).
   بتتحقن في DOM كما هي، والـ onclick المضمّن بيشتغل لأن registerGlobals بتسجّل الدوال على window كمان. */

export const VERIFY_CARD_HTML = `    <div id="verify-card-overlay" style="display:none;position:fixed;inset:0;z-index:800;background:rgba(5,12,28,.85);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);align-items:center;justify-content:center;padding:16px" onclick="if(event.target===this)closeVerifyCard()">
      <div style="width:100%;max-width:360px;border-radius:28px;overflow:hidden;box-shadow:0 32px 100px rgba(0,0,0,.55),0 0 0 1px rgba(201,168,76,.18);animation:fadeScaleIn .35s cubic-bezier(.34,1.56,.64,1)">

        <!-- ─── HEADER ─── -->
        <div style="background:linear-gradient(145deg,#0a1628 0%,#14243f 60%,#1a2f50 100%);padding:28px 22px 22px;text-align:center;position:relative;overflow:hidden">
          <!-- decorative glow -->
          <div style="position:absolute;top:-40px;left:50%;transform:translateX(-50%);width:200px;height:200px;background:radial-gradient(circle,rgba(201,168,76,.18) 0%,transparent 70%);pointer-events:none"></div>
          <!-- gold shimmer line -->
          <div style="position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,#c9a84c,#e8d08a,#c9a84c,transparent)"></div>

          <button onclick="closeVerifyCard()" style="position:absolute;top:14px;left:14px;width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);color:rgba(255,255,255,.7);cursor:pointer;font-size:14px;display:flex;align-items:center;justify-content:center;transition:background .2s" onmouseover="this.style.background='rgba(255,255,255,.15)'" onmouseout="this.style.background='rgba(255,255,255,.08)'">✕</button>

          <!-- badge icon -->
          <div style="display:inline-flex;align-items:center;justify-content:center;width:68px;height:68px;border-radius:50%;background:linear-gradient(145deg,#c9a84c,#e8c86a,#a8893c);box-shadow:0 8px 32px rgba(201,168,76,.45),0 0 0 6px rgba(201,168,76,.12);margin-bottom:14px;font-size:30px">🏅</div>

          <div style="font-size:20px;font-weight:900;color:#fff;letter-spacing:.3px;font-family:'Cairo',sans-serif">توثيق الحساب</div>
          <div style="margin-top:6px;display:inline-flex;align-items:center;gap:6px;background:rgba(201,168,76,.15);border:1px solid rgba(201,168,76,.3);border-radius:50px;padding:4px 12px">
            <span style="font-size:12px;line-height:1">🏅</span>
            <span style="font-size:11px;color:#c9a84c;font-weight:700;font-family:'Cairo',sans-serif">حساب موثّق ✓</span>
          </div>
        </div>

        <!-- ─── BODY ─── -->
        <div style="background:#fff;padding:20px">

          <!-- price block -->
          <div style="background:linear-gradient(135deg,#fffbeb,#fef9e7);border:1.5px solid rgba(201,168,76,.35);border-radius:16px;padding:14px 16px;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between">
            <div>
              <div style="font-size:10px;color:#92400e;font-weight:800;text-transform:uppercase;letter-spacing:.5px;margin-bottom:2px">رسوم التوثيق</div>
              <div style="display:flex;align-items:baseline;gap:5px">
                <span id="vc-price" style="font-size:30px;font-weight:900;color:#c9a84c;line-height:1;font-family:'Cairo',sans-serif">100</span>
                <span style="font-size:12px;color:#92400e;font-weight:700">جنيه</span>
              </div>
            </div>
            <div style="text-align:center;background:rgba(201,168,76,.12);border-radius:12px;padding:8px 12px">
              <div style="font-size:20px;margin-bottom:2px">📱</div>
              <div style="font-size:10px;color:#92400e;font-weight:700">فودافون كاش</div>
            </div>
          </div>

          <!-- payment number -->
          <div style="margin-bottom:16px">
            <div style="font-size:11px;color:#3d4a5c;font-weight:700;margin-bottom:7px;display:flex;align-items:center;gap:5px">
              <div style="width:18px;height:18px;border-radius:50%;background:#0a1628;display:flex;align-items:center;justify-content:center;flex-shrink:0">
                <span style="font-size:11px;line-height:1">📞</span>
              </div>
              رقم الدفع
            </div>
            <div style="background:#f8f6f1;border:1.5px solid #e8e2d4;border-radius:14px;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;direction:ltr">
              <span id="vc-number" style="font-size:18px;font-weight:900;color:#0a1628;letter-spacing:2.5px;font-family:monospace">01005581620</span>
              <button onclick="copyVerifyNum()" style="background:linear-gradient(135deg,#0a1628,#14243f);color:#c9a84c;border:none;padding:7px 13px;border-radius:10px;font-family:'Cairo',sans-serif;font-weight:800;font-size:11px;cursor:pointer;flex-shrink:0;display:flex;align-items:center;gap:5px;transition:opacity .2s" onmouseover="this.style.opacity='.85'" onmouseout="this.style.opacity='1'">
                <span style="font-size:13px;line-height:1">📋</span>
                نسخ
              </button>
            </div>
          </div>

          <!-- steps -->
          <div style="margin-bottom:18px">
            <div style="font-size:11px;color:#3d4a5c;font-weight:700;margin-bottom:8px">خطوات التوثيق</div>
            <div style="display:flex;flex-direction:column;gap:8px">
              <div style="display:flex;align-items:center;gap:10px;background:#f8faff;border-radius:12px;padding:10px 12px;border-right:3px solid #c9a84c">
                <div style="width:26px;height:26px;border-radius:50%;background:linear-gradient(135deg,#0a1628,#1a2f50);color:#c9a84c;font-size:12px;font-weight:900;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-family:'Cairo',sans-serif">١</div>
                <span style="font-size:12px;color:#1a2a40;font-weight:600">حوّل المبلغ على رقم فودافون كاش</span>
              </div>
              <div style="display:flex;align-items:center;gap:10px;background:#f8faff;border-radius:12px;padding:10px 12px;border-right:3px solid #c9a84c">
                <div style="width:26px;height:26px;border-radius:50%;background:linear-gradient(135deg,#0a1628,#1a2f50);color:#c9a84c;font-size:12px;font-weight:900;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-family:'Cairo',sans-serif">٢</div>
                <span style="font-size:12px;color:#1a2a40;font-weight:600">أرسل صورة بطاقتك الشخصية عبر واتساب</span>
              </div>
              <div style="display:flex;align-items:center;gap:10px;background:#f0fdf4;border-radius:12px;padding:10px 12px;border-right:3px solid #22c55e">
                <div style="width:26px;height:26px;border-radius:50%;background:linear-gradient(135deg,#16a34a,#22c55e);color:white;font-size:12px;font-weight:900;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-family:'Cairo',sans-serif">٣</div>
                <span style="font-size:12px;color:#1a2a40;font-weight:600">يُوثَّق حسابك خلال <strong>24 ساعة</strong> ✅</span>
              </div>
            </div>
          </div>

          <!-- CTA button -->
          <button onclick="sendVerificationWA(event)" style="background:linear-gradient(135deg,#25d366,#1da851);color:white;border:none;padding:15px;width:100%;border-radius:15px;font-family:'Cairo',sans-serif;font-weight:900;font-size:15px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:9px;box-shadow:0 8px 24px rgba(37,211,102,.35);transition:transform .15s,box-shadow .15s" onmouseover="this.style.transform='translateY(-1px)';this.style.boxShadow='0 12px 30px rgba(37,211,102,.45)'" onmouseout="this.style.transform='';this.style.boxShadow='0 8px 24px rgba(37,211,102,.35)'">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" width="20" height="20"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
            تواصل واتساب لإتمام التوثيق
          </button>
        </div>
      </div>
    </div>`;

export const PREVIEW_OVERLAY_HTML = `<div class="preview-overlay hidden" id="preview-overlay">
  <div class="preview-box">
    <div class="preview-title">👁️ مراجعة الإعلان قبل الإرسال</div>
    <div class="preview-sub">تأكد من صحة البيانات — ثم اضغط إرسال</div>
    <div class="preview-msg" id="preview-msg"></div>
    <div class="preview-actions">
      <button class="preview-edit" onclick="closePreview()">✏️ تعديل</button>
      <button class="preview-send" onclick="confirmSend()">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.096.543 4.063 1.494 5.771L0 24l6.381-1.474A11.94 11.94 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.885 0-3.65-.51-5.17-1.4l-.37-.22-3.79.875.944-3.686-.241-.381A9.964 9.964 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/></svg>
        إرسال الآن
      </button>
    </div>
  </div>
</div>`;

export const EDIT_OVERLAY_HTML = `<div class="edit-overlay hidden" id="edit-overlay">
  <div class="edit-box">
    <div class="edit-title">
      ✏️ تعديل الإعلان
      <button class="edit-close" onclick="closeEditModal()">✕</button>
    </div>
    <div class="f-group">
      <label>اسم المعلن</label>
      <input type="text" id="edit-name" placeholder="اسمك">
    </div>
    <div class="f-group">
      <label>المنطقة</label>
      <select id="edit-region" style="display:none">
        <option value="">اختر المنطقة...</option>
        <option>مدينة مطروح</option><option>علم الروم</option>
        <option>الساحل الشمالي</option><option>سيدي عبد الرحمن</option>
        <option>مارينا</option><option>الضبعة</option>
        <option>النجيلة</option><option>أخرى</option>
      </select>
      <div class="diyar-select-trigger" onclick="_openSheet('edit-region')">
        <span id="edit-region-display" class="diyar-select-placeholder">اختر المنطقة...</span>
        <span class="diyar-select-arrow">▾</span>
      </div>
    </div>
    <div class="row2">
      <div>
        <label>السعر (ج.م)</label>
        <input type="number" id="edit-price" placeholder="0">
      </div>
      <div>
        <label id="edit-size-lbl">عدد الغرف / المساحة</label>
        <input type="number" id="edit-size" placeholder="3">
      </div>
    </div>
    <div class="f-group">
      <label>رقم الواتساب</label>
      <input type="tel" id="edit-phone" placeholder="010xxxxxxxx">
    </div>
    <div class="f-group">
      <label>وصف مختصر</label>
      <textarea id="edit-desc"></textarea>
    </div>
    <button class="edit-save" onclick="saveEditAd()">💾 حفظ التعديلات</button>
  </div>
</div>`;

export const PAY_OVERLAY_HTML = `<div class="edit-overlay hidden" id="pay-overlay">
  <div class="edit-box" style="padding:28px 22px 36px">
    <div class="edit-title">
      ⭐ تمييز الإعلان
      <button class="edit-close" onclick="closePayOverlay()">✕</button>
    </div>

    <!-- Amount pill -->
    <div style="text-align:center;margin-bottom:18px">
      <div style="display:inline-flex;align-items:center;gap:8px;background:linear-gradient(135deg,#f5c518,#ff9500);color:white;padding:10px 26px;border-radius:50px;font-size:20px;font-weight:900;box-shadow:0 4px 16px rgba(245,197,24,.4)">
        💰 <span id="pay-price-pill">50</span> ج.م
      </div>
      <div style="font-size:13px;color:#3d4a5c;margin-top:8px">حوّل هذا المبلغ فودافون كاش</div>
    </div>

    <!-- Wallet number -->
    <div style="background:linear-gradient(135deg,#fffbeb,#fef3c7);border:2px solid #f5c518;border-radius:18px;padding:20px;text-align:center;margin-bottom:18px">
      <div style="font-size:12px;color:#92400e;font-weight:700;margin-bottom:6px">📱 رقم فودافون كاش</div>
      <div style="font-size:28px;font-weight:900;color:#023e8a;letter-spacing:3px;direction:ltr" id="pay-wallet-num">01005581620</div>
      <button onclick="copyWalletNum()" style="margin-top:10px;background:white;border:2px solid #fcd34d;color:#92400e;padding:7px 18px;border-radius:50px;font-family:Cairo,sans-serif;font-weight:700;font-size:12px;cursor:pointer">📋 نسخ الرقم</button>
    </div>

    <!-- Steps -->
    <div style="background:#f0f7ff;border-radius:14px;padding:14px 16px;margin-bottom:18px">
      <div style="font-size:13px;font-weight:700;color:#023e8a;margin-bottom:10px">📋 خطوات التمييز:</div>
      <div style="font-size:13px;color:#1a2744;line-height:2">
        ① حوّل <b id="pay-price-step">50</b> ج.م فودافون كاش للرقم أعلاه<br>
        ② اضغط زر الواتساب أدناه<br>
        ③ ستُرسل تفاصيل إعلانك تلقائياً للإدارة<br>
        ④ يتم التمييز خلال دقائق ✅
      </div>
    </div>

    <!-- WhatsApp button -->
    <button class="btn-wa-confirm" id="pay-wa-btn" onclick="sendFeaturedFromPopup()">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.096.543 4.063 1.494 5.771L0 24l6.381-1.474A11.94 11.94 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.885 0-3.65-.51-5.17-1.4l-.37-.22-3.79.875.944-3.686-.241-.381A9.964 9.964 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/></svg>
      تواصل واتساب لتأكيد التحويل
    </button>
  </div>
</div>`;

export const ADMIN_OVERLAY_HTML = `<div class="admin-overlay hidden" id="admin-overlay">
  <div class="admin-box">

    <!-- Sticky header -->
    <div class="bg-[linear-gradient(150deg,#060e1c_0%,#0a1628_45%,#123258_85%,#0d3a6e_100%)] text-white pt-[calc(20px_+_env(safe-area-inset-top,0px))] px-[16px] pb-[16px] relative z-10 shadow-[0_6px_28px_rgba(0,0,0,.4)] border-b border-b-[rgba(201,168,76,.25)] overflow-hidden before:content-[''] before:absolute before:-top-[60px] before:-right-[40px] before:w-[180px] before:h-[180px] before:bg-[radial-gradient(circle,rgba(201,168,76,.16)_0%,transparent_70%)] before:pointer-events-none after:content-[''] after:absolute after:-bottom-[80px] after:-left-[40px] after:w-[200px] after:h-[200px] after:bg-[radial-gradient(circle,rgba(0,119,182,.22)_0%,transparent_70%)] after:pointer-events-none">
      <div class="flex items-center justify-between mb-[14px] relative z-[2]">
        <div class="text-[17px] font-black flex items-center gap-[8px] tracking-[.2px]">⚙️ لوحة التحكم <span class="bg-[linear-gradient(135deg,rgba(201,168,76,.28),rgba(232,208,138,.16))] border border-[rgba(201,168,76,.4)] rounded-[10px] px-[11px] py-[4px] text-[11.5px] font-extrabold text-[#e8d08a]">فارس</span></div>
        <div style="display:flex;align-items:center;gap:6px">
          <button onclick="switchAdminTab('adminai', document.querySelector('.atab[onclick*=adminai]'))" style="background:linear-gradient(135deg,#c9a84c,#e8d08a);border:1px solid rgba(255,255,255,.3);color:#0a1628;border-radius:20px;padding:7px 13px;font-family:'Cairo',sans-serif;font-weight:800;font-size:11px;cursor:pointer;display:flex;align-items:center;gap:4px;box-shadow:0 4px 14px rgba(201,168,76,.4)">🤖 مساعد AI</button>
          <button onclick="adminLogout()" style="background:rgba(220,38,38,.15);border:1px solid rgba(220,38,38,.5);color:#ff8a8a;border-radius:20px;padding:7px 13px;font-family:'Cairo',sans-serif;font-weight:800;font-size:11px;cursor:pointer;display:flex;align-items:center;gap:4px">🚪 خروج</button>
        </div>
      </div>
      <div class="grid grid-cols-[repeat(8,1fr)] gap-[6px] overflow-x-auto [scrollbar-width:none]" id="admin-stats-row">
        <div class="bg-[rgba(255,255,255,.10)]! border border-[rgba(255,255,255,.14)]! rounded-[10px]! px-[4px] py-[8px] text-center min-w-[68px] transition-[background] duration-200"><div class="text-[13px]! font-black leading-[1.2] text-white" id="stat-pending">0</div><div class="text-[9px] opacity-70 mt-[2px] font-semibold">قيد المراجعة</div></div>
        <div class="bg-[rgba(255,255,255,.10)]! border border-[rgba(255,255,255,.14)]! rounded-[10px]! px-[4px] py-[8px] text-center min-w-[68px] transition-[background] duration-200"><div class="text-[13px]! font-black leading-[1.2] text-white" id="stat-approved">0</div><div class="text-[9px] opacity-70 mt-[2px] font-semibold">منشور</div></div>
        <div class="bg-[rgba(255,255,255,.10)]! border border-[rgba(255,255,255,.14)]! rounded-[10px]! px-[4px] py-[8px] text-center min-w-[68px] transition-[background] duration-200"><div class="text-[13px]! font-black leading-[1.2] text-white" id="stat-featured">0</div><div class="text-[9px] opacity-70 mt-[2px] font-semibold">مميز ⭐</div></div>
        <div class="bg-[rgba(255,255,255,.10)]! border border-[rgba(255,255,255,.14)]! rounded-[10px]! px-[4px] py-[8px] text-center min-w-[68px] transition-[background] duration-200"><div class="text-[13px]! font-black leading-[1.2] text-white" id="stat-users">0</div><div class="text-[9px] opacity-70 mt-[2px] font-semibold">مستخدم</div></div>
        <div class="bg-[rgba(255,255,255,.10)]! border border-[rgba(255,255,255,.14)]! rounded-[10px]! px-[4px] py-[8px] text-center min-w-[68px] transition-[background] duration-200"><div class="text-[13px]! font-black leading-[1.2] text-white" id="stat-verified">0</div><div class="text-[9px] opacity-70 mt-[2px] font-semibold">موثّق 🏅</div></div>
        <div class="bg-[rgba(255,255,255,.10)]! border border-[rgba(255,255,255,.14)]! rounded-[10px]! px-[4px] py-[8px] text-center min-w-[68px] transition-[background] duration-200"><div class="text-[13px]! font-black leading-[1.2] text-white" id="stat-avgprice">0</div><div class="text-[9px] opacity-70 mt-[2px] font-semibold">متوسط سعر</div></div>
        <div class="bg-[rgba(201,168,76,.18)]! border border-[rgba(201,168,76,.35)]! rounded-[10px]! px-[4px] py-[8px] text-center min-w-[68px] transition-[background] duration-200"><div class="text-[11px]! font-black leading-[1.2] text-[#fbbf24]" id="stat-revenue">0</div><div class="text-[9px] opacity-70 mt-[2px] font-semibold">دخل تقديري 💰</div></div>
        <div class="bg-[rgba(201,168,76,.18)]! border border-[rgba(201,168,76,.35)]! rounded-[10px]! px-[4px] py-[8px] text-center min-w-[68px] transition-[background] duration-200"><div class="text-[11px]! font-black leading-[1.2] text-[#fbbf24]" id="stat-marketvalue">0</div><div class="text-[9px] opacity-70 mt-[2px] font-semibold">قيمة السوق 🏘️</div></div>
      </div>
    </div>

    <!-- Login screen -->
    <div id="admin-login-sec">
      <div class="admin-login-full">
        <div class="admin-login-card">
          <div class="admin-login-ico">🔐</div>
          <div class="admin-login-title">دخول الإدارة</div>
          <div class="admin-login-sub">أدخل كلمة السر للوصول إلى لوحة التحكم</div>
          <input class="admin-login-input" type="password" id="admin-pass" placeholder="••••••••" onkeydown="if(event.key==='Enter')adminLogin()">
          <button class="admin-login-btn" onclick="adminLogin()">🔓 دخول</button>
        </div>
      </div>
    </div>

    <!-- Admin content -->
    <div id="admin-content" class="hidden">
      <!-- Tabs -->
      <div class="flex bg-white border-b border-b-[#eef2f9]! overflow-x-auto overflow-y-hidden sticky top-[calc(118px_+_env(safe-area-inset-top,0px))] z-[9] shadow-[0_3px_14px_rgba(10,22,40,.06)]! [scrollbar-width:none] [scroll-snap-type:x_mandatory] gap-[2px] px-[4px] pt-[4px] pb-0 [-webkit-overflow-scrolling:touch]" id="admin-tabs-bar">
        <button class="atab relative flex-[0_0_auto] min-w-[74px] pt-[10px] px-[8px] pb-[9px] border-0 rounded-t-[12px] bg-transparent cursor-pointer font-bold! text-[10px]! text-[#96a5bc]! tracking-[.2px] transition-all duration-200 flex flex-col items-center gap-[3px] [scroll-snap-align:start] whitespace-nowrap [&.on]:text-[#023e8a]! [&.on]:bg-[linear-gradient(180deg,#f0f7ff,#f8fbff)]! [&.on]:after:content-[''] [&.on]:after:absolute [&.on]:after:-bottom-[1px] [&.on]:after:left-[14%] [&.on]:after:right-[14%] [&.on]:after:h-[3px] [&.on]:after:bg-[linear-gradient(90deg,#0077b6,#c9a84c)]! [&.on]:after:rounded-t-[3px] on" onclick="switchAdminTab('ads',this)"><span class="text-[19px] transition-transform duration-200 [.on_&]:scale-110">📋</span>الإعلانات</button>
        <button class="atab relative flex-[0_0_auto] min-w-[74px] pt-[10px] px-[8px] pb-[9px] border-0 rounded-t-[12px] bg-transparent cursor-pointer font-bold! text-[10px]! text-[#96a5bc]! tracking-[.2px] transition-all duration-200 flex flex-col items-center gap-[3px] [scroll-snap-align:start] whitespace-nowrap [&.on]:text-[#023e8a]! [&.on]:bg-[linear-gradient(180deg,#f0f7ff,#f8fbff)]! [&.on]:after:content-[''] [&.on]:after:absolute [&.on]:after:-bottom-[1px] [&.on]:after:left-[14%] [&.on]:after:right-[14%] [&.on]:after:h-[3px] [&.on]:after:bg-[linear-gradient(90deg,#0077b6,#c9a84c)]! [&.on]:after:rounded-t-[3px]" onclick="switchAdminTab('featured',this)"><span class="text-[19px] transition-transform duration-200 [.on_&]:scale-110">⭐</span>المميزة</button>
        <button class="atab relative flex-[0_0_auto] min-w-[74px] pt-[10px] px-[8px] pb-[9px] border-0 rounded-t-[12px] bg-transparent cursor-pointer font-bold! text-[10px]! text-[#96a5bc]! tracking-[.2px] transition-all duration-200 flex flex-col items-center gap-[3px] [scroll-snap-align:start] whitespace-nowrap [&.on]:text-[#023e8a]! [&.on]:bg-[linear-gradient(180deg,#f0f7ff,#f8fbff)]! [&.on]:after:content-[''] [&.on]:after:absolute [&.on]:after:-bottom-[1px] [&.on]:after:left-[14%] [&.on]:after:right-[14%] [&.on]:after:h-[3px] [&.on]:after:bg-[linear-gradient(90deg,#0077b6,#c9a84c)]! [&.on]:after:rounded-t-[3px]" onclick="switchAdminTab('users',this)"><span class="text-[19px] transition-transform duration-200 [.on_&]:scale-110">👥</span>المستخدمون</button>
        <button class="atab relative flex-[0_0_auto] min-w-[74px] pt-[10px] px-[8px] pb-[9px] border-0 rounded-t-[12px] bg-transparent cursor-pointer font-bold! text-[10px]! text-[#96a5bc]! tracking-[.2px] transition-all duration-200 flex flex-col items-center gap-[3px] [scroll-snap-align:start] whitespace-nowrap [&.on]:text-[#023e8a]! [&.on]:bg-[linear-gradient(180deg,#f0f7ff,#f8fbff)]! [&.on]:after:content-[''] [&.on]:after:absolute [&.on]:after:-bottom-[1px] [&.on]:after:left-[14%] [&.on]:after:right-[14%] [&.on]:after:h-[3px] [&.on]:after:bg-[linear-gradient(90deg,#0077b6,#c9a84c)]! [&.on]:after:rounded-t-[3px]" onclick="switchAdminTab('brokers',this)"><span class="text-[19px] transition-transform duration-200 [.on_&]:scale-110">🏢</span>السماسرة</button>
        <button class="atab relative flex-[0_0_auto] min-w-[74px] pt-[10px] px-[8px] pb-[9px] border-0 rounded-t-[12px] bg-transparent cursor-pointer font-bold! text-[10px]! text-[#96a5bc]! tracking-[.2px] transition-all duration-200 flex flex-col items-center gap-[3px] [scroll-snap-align:start] whitespace-nowrap [&.on]:text-[#023e8a]! [&.on]:bg-[linear-gradient(180deg,#f0f7ff,#f8fbff)]! [&.on]:after:content-[''] [&.on]:after:absolute [&.on]:after:-bottom-[1px] [&.on]:after:left-[14%] [&.on]:after:right-[14%] [&.on]:after:h-[3px] [&.on]:after:bg-[linear-gradient(90deg,#0077b6,#c9a84c)]! [&.on]:after:rounded-t-[3px]" onclick="switchAdminTab('stats',this)"><span class="text-[19px] transition-transform duration-200 [.on_&]:scale-110">📊</span>إحصائيات</button>
        <button class="atab relative flex-[0_0_auto] min-w-[74px] pt-[10px] px-[8px] pb-[9px] border-0 rounded-t-[12px] bg-transparent cursor-pointer font-bold! text-[10px]! text-[#96a5bc]! tracking-[.2px] transition-all duration-200 flex flex-col items-center gap-[3px] [scroll-snap-align:start] whitespace-nowrap [&.on]:text-[#023e8a]! [&.on]:bg-[linear-gradient(180deg,#f0f7ff,#f8fbff)]! [&.on]:after:content-[''] [&.on]:after:absolute [&.on]:after:-bottom-[1px] [&.on]:after:left-[14%] [&.on]:after:right-[14%] [&.on]:after:h-[3px] [&.on]:after:bg-[linear-gradient(90deg,#0077b6,#c9a84c)]! [&.on]:after:rounded-t-[3px]" onclick="switchAdminTab('settings',this)"><span class="text-[19px] transition-transform duration-200 [.on_&]:scale-110">⚙️</span>الإعدادات</button>
        <button class="atab relative flex-[0_0_auto] min-w-[74px] pt-[10px] px-[8px] pb-[9px] border-0 rounded-t-[12px] bg-transparent cursor-pointer font-bold! text-[10px]! text-[#96a5bc]! tracking-[.2px] transition-all duration-200 flex flex-col items-center gap-[3px] [scroll-snap-align:start] whitespace-nowrap [&.on]:text-[#023e8a]! [&.on]:bg-[linear-gradient(180deg,#f0f7ff,#f8fbff)]! [&.on]:after:content-[''] [&.on]:after:absolute [&.on]:after:-bottom-[1px] [&.on]:after:left-[14%] [&.on]:after:right-[14%] [&.on]:after:h-[3px] [&.on]:after:bg-[linear-gradient(90deg,#0077b6,#c9a84c)]! [&.on]:after:rounded-t-[3px] [&:not(.on)]:bg-[linear-gradient(180deg,#fdf8f0,#fffbf2)]" onclick="switchAdminTab('adminai',this)"><span class="text-[19px] transition-transform duration-200 [.on_&]:scale-110">🤖</span>مساعد AI</button>
        <button class="atab relative flex-[0_0_auto] min-w-[74px] pt-[10px] px-[8px] pb-[9px] border-0 rounded-t-[12px] bg-transparent cursor-pointer font-bold! text-[10px]! text-[#96a5bc]! tracking-[.2px] transition-all duration-200 flex flex-col items-center gap-[3px] [scroll-snap-align:start] whitespace-nowrap [&.on]:text-[#023e8a]! [&.on]:bg-[linear-gradient(180deg,#f0f7ff,#f8fbff)]! [&.on]:after:content-[''] [&.on]:after:absolute [&.on]:after:-bottom-[1px] [&.on]:after:left-[14%] [&.on]:after:right-[14%] [&.on]:after:h-[3px] [&.on]:after:bg-[linear-gradient(90deg,#0077b6,#c9a84c)]! [&.on]:after:rounded-t-[3px]" onclick="switchAdminTab('subadmins',this)"><span class="text-[19px] transition-transform duration-200 [.on_&]:scale-110">🔑</span>حسابات فرعية</button>
      </div>

      <!-- SUB-ADMIN HOME DASHBOARD -->
      <div id="subadmin-home" class="hidden" style="padding:16px"></div>

      <!-- ADS TAB -->
      <div class="admin-tab-content active" id="atab-ads">
        <div class="flex gap-[8px] mb-[16px]">
          <input type="text" class="flex-1 px-[16px] py-[13px] border-[1.8px] border-[#e4ecf9] rounded-[14px] font-[Cairo,sans-serif] text-[14px] outline-none bg-[#f6f9ff] text-right transition-all duration-200 font-semibold focus:border-[#0077b6] focus:bg-white focus:shadow-[0_0_0_4px_rgba(0,119,182,.08)]" id="admin-search-input" placeholder="ابحث بكود الإعلان مثل 105 أو الاسم..." oninput="adminSearchAds()">
        </div>
        <div id="admin-search-results" style="display:none"></div>
        <div id="pending-list"></div>
        <div id="approved-section"></div>
      </div>

      <!-- FEATURED TAB -->
      <div class="admin-tab-content" id="atab-featured">
        <div id="featured-list"></div>
      </div>

      <!-- USERS TAB -->
      <div class="admin-tab-content" id="atab-users">
        <div id="users-list"></div>
      </div>

      <!-- BROKERS TAB -->
      <div class="admin-tab-content" id="atab-brokers">
        <div id="brokers-list"></div>
      </div>

      <!-- STATS TAB -->
      <div class="admin-tab-content" id="atab-stats">
        <div id="stats-content"></div>
      </div>

      <!-- SETTINGS TAB -->
      <div class="admin-tab-content" id="atab-settings">
        <div class="bg-white rounded-[22px]! p-[18px] mb-[14px] shadow-[0_1px_4px_rgba(10,22,40,.06)]! border-[1px]! border-[rgba(10,22,40,.06)]!">
          <div class="text-[12px] font-extrabold text-[#3d4a5c] tracking-[1px] mb-[14px] pb-[10px] border-b border-b-[#f0f7ff] uppercase">💰 الأسعار والمدفوعات</div>
          <div class="flex items-center justify-between py-[12px] px-0 border-b border-b-[#f5f9ff] gap-[12px] last:border-b-0 last:pb-0">
            <div><div class="text-[14px] font-bold text-[#1a2744]">سعر التمييز</div><div class="text-[11px] text-[#3d4a5c] mt-[2px]">تكلفة الإطار الذهبي ⭐</div></div>
            <input class="px-[12px] py-[10px] border-2 border-[#e8f0f8] rounded-[12px] font-[Cairo,sans-serif] text-[14px] w-[155px] text-center outline-none bg-[#f7faff] transition-[border-color] duration-200" type="number" id="setting-price" placeholder="50">
          </div>
          <div class="flex items-center justify-between py-[12px] px-0 border-b border-b-[#f5f9ff] gap-[12px] last:border-b-0 last:pb-0">
            <div><div class="text-[14px] font-bold text-[#1a2744]">سعر التوثيق</div><div class="text-[11px] text-[#3d4a5c] mt-[2px]">تكلفة توثيق حساب السمسار/المالك 🏅</div></div>
            <input class="px-[12px] py-[10px] border-2 border-[#e8f0f8] rounded-[12px] font-[Cairo,sans-serif] text-[14px] w-[155px] text-center outline-none bg-[#f7faff] transition-[border-color] duration-200" type="number" id="setting-verify-price" placeholder="100">
          </div>
          <div class="flex items-center justify-between py-[12px] px-0 border-b border-b-[#f5f9ff] gap-[12px] last:border-b-0 last:pb-0">
            <div><div class="text-[14px] font-bold text-[#1a2744]">رقم فودافون كاش</div><div class="text-[11px] text-[#3d4a5c] mt-[2px]">لاستقبال مدفوعات التمييز</div></div>
            <input class="px-[12px] py-[10px] border-2 border-[#e8f0f8] rounded-[12px] font-[Cairo,sans-serif] text-[14px] w-[155px] text-center outline-none bg-[#f7faff] transition-[border-color] duration-200" type="text" id="setting-vodafone" placeholder="01005581620" style="direction:ltr">
          </div>
        </div>
        <div class="bg-white rounded-[22px]! p-[18px] mb-[14px] shadow-[0_1px_4px_rgba(10,22,40,.06)]! border-[1px]! border-[rgba(10,22,40,.06)]!">
          <div class="text-[12px] font-extrabold text-[#3d4a5c] tracking-[1px] mb-[14px] pb-[10px] border-b border-b-[#f0f7ff] uppercase">📱 التواصل</div>
          <div class="flex items-center justify-between py-[12px] px-0 border-b border-b-[#f5f9ff] gap-[12px] last:border-b-0 last:pb-0">
            <div><div class="text-[14px] font-bold text-[#1a2744]">واتساب الإدارة</div><div class="text-[11px] text-[#3d4a5c] mt-[2px]">لاستقبال الإشعارات والتأكيدات</div></div>
            <input class="px-[12px] py-[10px] border-2 border-[#e8f0f8] rounded-[12px] font-[Cairo,sans-serif] text-[14px] w-[155px] text-center outline-none bg-[#f7faff] transition-[border-color] duration-200" type="text" id="setting-wa" placeholder="01040986955" style="direction:ltr">
          </div>
        </div>
        <div class="bg-white rounded-[22px]! p-[18px] mb-[14px] shadow-[0_1px_4px_rgba(10,22,40,.06)]! border-[1px]! border-[rgba(10,22,40,.06)]!">
          <div class="text-[12px] font-extrabold text-[#3d4a5c] tracking-[1px] mb-[14px] pb-[10px] border-b border-b-[#f0f7ff] uppercase">🔐 الأمان</div>
          <div class="flex items-center justify-between py-[12px] px-0 border-b border-b-[#f5f9ff] gap-[12px] last:border-b-0 last:pb-0">
            <div><div class="text-[14px] font-bold text-[#1a2744]">كلمة سر الأدمن</div><div class="text-[11px] text-[#3d4a5c] mt-[2px]">تغيير كلمة الدخول للوحة التحكم</div></div>
            <input class="px-[12px] py-[10px] border-2 border-[#e8f0f8] rounded-[12px] font-[Cairo,sans-serif] text-[14px] w-[155px] text-center outline-none bg-[#f7faff] transition-[border-color] duration-200" type="password" id="setting-pass" placeholder="••••••••" style="direction:ltr">
          </div>
        </div>
        <button class="bg-[linear-gradient(135deg,#0a2455,#0077b6)]! text-white border-0 p-[14px] w-full rounded-[10px]! font-[Cairo,sans-serif] font-bold text-[15px] cursor-pointer shadow-[0_6px_20px_rgba(2,62,138,.25)] mt-[6px]" onclick="saveSettings()">💾 حفظ الإعدادات</button>

        <div class="bg-white rounded-[22px]! p-[18px] mb-[14px] shadow-[0_1px_4px_rgba(10,22,40,.06)]! border-[1px]! border-[rgba(10,22,40,.06)]!" style="margin-top:20px">
          <div class="text-[12px] font-extrabold text-[#3d4a5c] tracking-[1px] mb-[14px] pb-[10px] border-b border-b-[#f0f7ff] uppercase">🗑️ إدارة البيانات</div>
          <div class="flex items-center justify-between py-[12px] px-0 border-b border-b-[#f5f9ff] gap-[12px] last:border-b-0 last:pb-0">
            <div><div class="text-[14px] font-bold text-[#1a2744]">مسح جميع البيانات</div><div class="text-[11px] text-[#3d4a5c] mt-[2px]">حذف كل الإعلانات + المستخدمين + الصور نهائياً</div></div>
            <button onclick="clearAllData()" style="background:linear-gradient(135deg,#e53e3e,#c53030);color:#fff;border:none;padding:10px 16px;border-radius:8px;font-family:'Cairo',sans-serif;font-weight:700;font-size:12px;cursor:pointer;box-shadow:0 2px 8px rgba(229,62,62,0.35)">🗑️ مسح الكل</button>
          </div>
        </div>

        <!-- ══ بيانات وهمية ══ -->
        <div class="bg-white rounded-[22px]! p-[18px] mb-[14px] shadow-[0_1px_4px_rgba(10,22,40,.06)]! border-[1px]! border-[rgba(10,22,40,.06)]!" style="margin-top:20px;background:linear-gradient(135deg,#f0fdf4,#dcfce7);border:2px solid #86efac;border-radius:16px;padding:18px">
          <div class="text-[12px] font-extrabold text-[#3d4a5c] tracking-[1px] mb-[14px] pb-[10px] border-b border-b-[#f0f7ff] uppercase" style="color:#166534">🏠 بيانات تجريبية (200 عقار)</div>
          <p style="font-size:12px;color:#166534;margin:6px 0 14px;line-height:1.7">
            يضيف 200 إعلان عقاري وهمي بصور شقق حقيقية متنوعة (غرف معيشة، غرف نوم، مطابخ، واجهات)، مناطق مختلفة، أسعار واقعية — مفيدة لعرض التطبيق على العملاء.
          </p>
          <div style="display:flex;flex-direction:column;gap:10px">
            <button
              id="btn-add-dummy"
              onclick="addDummyProperties()"
              style="background:linear-gradient(135deg,#16a34a,#22c55e);color:#fff;border:none;padding:14px 20px;border-radius:12px;font-family:'Cairo',sans-serif;font-weight:800;font-size:14px;cursor:pointer;box-shadow:0 4px 14px rgba(22,163,74,.35);display:flex;align-items:center;justify-content:center;gap:8px;transition:all .2s"
              onmouseover="this.style.transform='translateY(-1px)'"
              onmouseout="this.style.transform=''"
            >
              <span style="font-size:18px">🏘️</span>
              <span>إضافة 200 عقار وهمي بصور حقيقية</span>
            </button>
            <button
              id="btn-clear-dummy"
              onclick="clearDummyProperties()"
              style="background:linear-gradient(135deg,#dc2626,#ef4444);color:#fff;border:none;padding:12px 20px;border-radius:12px;font-family:'Cairo',sans-serif;font-weight:800;font-size:13px;cursor:pointer;box-shadow:0 4px 14px rgba(220,38,38,.3);display:flex;align-items:center;justify-content:center;gap:8px;transition:all .2s"
              onmouseover="this.style.transform='translateY(-1px)'"
              onmouseout="this.style.transform=''"
            >
              <span style="font-size:16px">🗑️</span>
              <span>مسح الإعلانات الوهمية فقط</span>
            </button>
          </div>
          <div id="dummy-progress" style="display:none;margin-top:12px;background:rgba(255,255,255,.7);border-radius:10px;padding:12px;text-align:center">
            <div style="font-size:13px;font-weight:700;color:#166534" id="dummy-progress-text">⏳ جاري الإضافة...</div>
            <div style="background:#e0e0e0;border-radius:50px;height:8px;margin-top:8px;overflow:hidden">
              <div id="dummy-progress-bar" style="height:100%;background:linear-gradient(90deg,#16a34a,#22c55e);border-radius:50px;width:0%;transition:width .3s"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- ADMIN AI TAB -->
      <div class="admin-tab-content" id="atab-adminai">
        <div id="adminai-chat-wrap">
          <!-- header -->
          <div id="adminai-header">
            <div class="adminai-avatar">🤖</div>
            <div class="adminai-header-info">
              <div class="adminai-name">مساعد ديار الذكي — وضع الأدمن</div>
              <div class="adminai-status"><span class="adminai-dot"></span> مطلع على كل البيانات • <span id="adminai-model-label">يتحدد عند أول رد</span></div>
            </div>
            <button class="adminai-clear-btn" onclick="adminAIClear()" title="محادثة جديدة">🔄</button>
          </div>
          <!-- messages -->
          <div id="adminai-body">
            <div id="adminai-messages"></div>
          </div>
          <!-- input -->
          <div id="adminai-footer">
            <textarea id="adminai-input" placeholder="اسأل عن الإعلانات، المستخدمين، الإحصائيات..." rows="1"></textarea>
            <button id="adminai-send-btn" onclick="adminAISend()">✈️</button>
          </div>
        </div>
      </div><!-- /atab-adminai -->

      <!-- SUB-ADMINS TAB -->
      <div class="admin-tab-content" id="atab-subadmins">
        <div id="subadmins-content"></div>
      </div>

    </div><!-- /admin-content -->

    <button class="admin-logout-btn" onclick="adminLogout()">🚪 تسجيل خروج الأدمن</button>
  </div>
</div>`;

export const BROKER_ADS_ADMIN_HTML = `<div id="broker-ads-admin-overlay" style="display:none;position:fixed;inset:0;z-index:700;background:rgba(2,15,35,.82);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);align-items:flex-end;justify-content:center;display:none" onclick="_closeBrokerAdsAdmin(event)">
  <div id="broker-ads-admin-sheet" style="background:linear-gradient(175deg,#0f1e3d,#0a1628);width:100%;max-width:600px;max-height:88vh;border-radius:24px 24px 0 0;overflow:hidden;display:flex;flex-direction:column;transform:translateY(100%);transition:transform .38s cubic-bezier(.28,1.25,.5,1);border-top:2px solid rgba(201,168,76,.25)">
    <div style="padding:14px 20px 10px;border-bottom:1px solid rgba(255,255,255,.08);display:flex;align-items:center;justify-content:space-between;flex-shrink:0">
      <div>
        <div id="baa-title" style="font-size:15px;font-weight:900;color:white">إعلانات السمسار</div>
        <div id="baa-sub" style="font-size:11px;color:rgba(255,255,255,.5);margin-top:2px"></div>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <button id="baa-del-all-btn" onclick="adminDeleteAllBrokerAds()" style="background:linear-gradient(135deg,#dc2626,#b91c1c);color:white;border:none;padding:8px 14px;border-radius:12px;font-family:Cairo,sans-serif;font-weight:800;font-size:12px;cursor:pointer;display:flex;align-items:center;gap:4px">🗑️ حذف الكل</button>
        <button onclick="_closeBrokerAdsAdminBtn()" style="background:rgba(255,255,255,.1);border:none;color:white;width:34px;height:34px;border-radius:50%;font-size:16px;cursor:pointer;display:flex;align-items:center;justify-content:center">✕</button>
      </div>
    </div>
    <div id="baa-list" style="overflow-y:auto;padding:12px 14px 20px;flex:1"></div>
  </div>
</div>`;

export const AI_FAB_HTML = `<button id="ai-fab" onclick="toggleAIChat()" title="المساعد الذكي" style="display:none">
  <div class="ai-fab-badge"></div>
  <span class="ai-fab-icon">🤖</span>
</button>`;

export const AI_PANEL_HTML = `<div id="ai-chat-panel">
  <!-- الرأس -->
  <div id="ai-chat-header">
    <div class="ai-header-avatar">🤖</div>
    <div class="ai-header-info">
      <div class="ai-header-name">مساعد ديار الذكي</div>
      <div class="ai-header-status">
        <span class="ai-status-dot"></span>
        <span class="ai-model-line">متاح الآن • <span id="ai-model-label">يتحدد عند أول رد</span></span>
      </div>
    </div>
    <div class="ai-header-btns">
      <button class="ai-header-btn" onclick="aiClearChat()" title="محادثة جديدة">🔄</button>
      <button class="ai-header-btn" onclick="closeAIChat()" title="إغلاق">✕</button>
    </div>
  </div>

  <!-- اقتراحات سريعة -->
  <div id="ai-quick-suggestions">
    <button class="ai-quick-btn" onclick="aiQuickAsk('ما هي الإعلانات المتاحة حالياً؟')">📋 كل الإعلانات</button>
    <button class="ai-quick-btn" onclick="aiQuickAsk('ابحث لي عن شقق للإيجار اليومي')">📅 إيجار يومي</button>
    <button class="ai-quick-btn" onclick="aiQuickAsk('ما هي أرخص إعلانات التمليك؟')">🔑 تمليك رخيص</button>
    <button class="ai-quick-btn" onclick="aiQuickAsk('أعلانات بالقرب من البحر')">🌊 قريب البحر</button>
    <button class="ai-quick-btn" onclick="aiQuickAsk('قارن الأسعار بين المناطق المختلفة')">📊 مقارنة أسعار</button>
    <button class="ai-quick-btn" onclick="aiQuickAsk('ما هي أفضل المناطق للاستثمار في مطروح؟')">💰 استثمار</button>
  </div>

  <!-- الرسائل -->
  <div id="ai-chat-body">
    <div id="ai-messages"></div>
  </div>

  <!-- الإدخال -->
  <div id="ai-chat-footer">
    <textarea
      id="ai-input"
      placeholder="اسأل عن أي عقار أو منطقة..."
      rows="1"
    ></textarea>
    <button id="ai-send-btn" onclick="aiSendMessage()" title="إرسال">
      ✈️
    </button>
  </div>
</div>`;

export const AI_WELCOME_HTML = `<div id="ai-welcome-bubble" style="display:none">
  <div id="ai-welcome-bubble-text">أنا مساعدك الذكي 🤖<br>اسألني الآن!</div>
  <div id="ai-welcome-bubble-arrow"></div>
</div>`;

export const IAB_BANNER_HTML = `<div id="iab-banner" style="display:none;position:fixed;top:0;left:0;right:0;z-index:9999;background:#0a1628;color:#fff;padding:12px 16px;text-align:center;font-family:'Cairo',sans-serif;font-size:13px;line-height:1.6;box-shadow:0 2px 10px rgba(0,0,0,.3)">
  ⚠️ لتجربة أفضل، افتح هذا الرابط من متصفحك (Chrome / Safari) بدل متصفح التطبيق.
</div>`;

export const PWA_OVERLAY_HTML = `<div id="pwa-overlay" style="display:none;position:fixed;top:0;left:0;right:0;bottom:0;z-index:10000;overflow-y:auto"></div>`;
