/* المساعد الذكي — منقول من ai-assistant.js (الجزء العام للمستخدم).
   نفس الرسائل، نفس البرومبت، نفس شكل بطاقات العقار، ونفس مفاتيح التخزين. */
import { loadDB, loadDBAsync } from './storage';
import { db } from '../services/firebase';
import type { Ad } from '../types';

const OPENROUTER_URL = '/api/chat';

type Deps = {
  user: () => { phone?: string; isAdmin?: boolean } | null;
  openPropModal: (id: string) => void;
};
let deps: Deps = { user: () => null, openPropModal: () => {} };
export function initAssistant(d: Partial<Deps>) { deps = { ...deps, ...d }; }

/* اسم الموديل مبقاش بيتعرض للمستخدم (تفاصيل داخلية) — بنخفي أي عنصر بيعرضه ونسجّل في الكونسول بس */
function _aiSetModelLabel() {
  ['ai-model-label', 'adminai-model-label'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) { el.textContent = ''; el.style.display = 'none'; }
  });
}
function _aiShowModel(resp: Response) {
  try {
    const model = resp.headers.get('X-AI-Model');
    if (!model) return;
    try { console.log('[ai] model:', model, resp.headers.get('X-AI-Provider') || ''); } catch (e) {}
    try { localStorage.removeItem('diyar_ai_model'); } catch (e) {}
    _aiSetModelLabel();
  } catch (e) {}
}

let _aiOpen = false;
let _aiMessages: { role: 'user' | 'assistant'; text: string }[] = [];
let _aiThinking = false;
let _aiAdsCache: Ad[] | null = null;
let _aiCurrentUserPhone: string | null = null;
let _aiBubbleTimer: any = null;

const $ = (id: string) => document.getElementById(id);

function _aiStorageKey(phone?: string | null) { return 'diyar_ai_history_' + (phone || 'guest'); }

function _aiSaveHistory() {
  if (!_aiCurrentUserPhone) return;
  try {
    const toSave = _aiMessages.slice(-40); // آخر 40 رسالة بس
    /* localStorage كـ fallback */
    localStorage.setItem(_aiStorageKey(_aiCurrentUserPhone), JSON.stringify(toSave));
    /* Firestore في الخلفية — نفس الأصل */
    try {
      db.collection('users_data').doc(_aiCurrentUserPhone)
        .set({ ai_history: toSave, ai_updated: new Date().toISOString() }, { merge: true })
        .catch(() => {});
    } catch (e) {}
  } catch (e) {}
}

/* تحميل تاريخ AI من Firestore — نفس الأصل: أي فشل يرجّع [] */
function _aiLoadHistoryFromDB(phone: string): Promise<any[]> {
  return new Promise((resolve) => {
    if (!phone) { resolve([]); return; }
    try {
      db.collection('users_data').doc(phone).get()
        .then((doc: any) => {
          if (doc.exists && doc.data().ai_history && doc.data().ai_history.length > 0) {
            resolve(doc.data().ai_history);
          } else {
            resolve([]);
          }
        })
        .catch(() => { resolve([]); });
    } catch (e) { resolve([]); }
  });
}

function _aiLoadHistory(phone?: string | null) {
  try {
    const raw = localStorage.getItem(_aiStorageKey(phone));
    return raw ? JSON.parse(raw) : [];
  } catch (e) { return []; }
}

function _aiClearHistoryForUser(phone?: string | null) {
  try { localStorage.removeItem(_aiStorageKey(phone)); } catch (e) {}
  /* مسح من Firestore كمان — نفس الأصل */
  if (phone) {
    try {
      db.collection('users_data').doc(phone)
        .set({ ai_history: [], ai_updated: new Date().toISOString() }, { merge: true })
        .catch(() => {});
    } catch (e) {}
  }
}

export function aiOnLogin(phone: string) {
  _aiSetModelLabel();
  const isNewAccount = phone !== _aiCurrentUserPhone;
  _aiCurrentUserPhone = phone;
  if (isNewAccount) {
    _aiMessages = [];
    const list = $('ai-messages');
    if (list) list.innerHTML = '';
    const adsReady = _aiGetAds();
    /* أولاً Firestore، ولو فاضي أو فشل → localStorage (نفس ترتيب الأصل) */
    const fallback = () => {
      const history = _aiLoadHistory(phone);
      if (history.length > 0) {
        _aiMessages = history;
        const listEl = $('ai-messages');
        if (listEl) history.forEach((m: any) => _aiAppendMessage(m.role, m.text));
      }
    };
    Promise.all([_aiLoadHistoryFromDB(phone), Promise.resolve(adsReady)]).then((res) => {
      const dbHistory = res[0];
      if (dbHistory && dbHistory.length > 0) {
        _aiMessages = dbHistory;
        const listEl = $('ai-messages');
        if (listEl) {
          dbHistory.forEach((m: any) => _aiAppendMessage(m.role, m.text));
          if (listEl.parentElement) listEl.parentElement.scrollTop = listEl.parentElement.scrollHeight;
        }
      } else {
        fallback();
      }
    }).catch(() => { fallback(); });
  }
  _aiShowFab();
  const seenKey = 'diyar_ai_bubble_seen_' + phone;
  let seen = false;
  try { seen = !!localStorage.getItem(seenKey); } catch (e) {}
  if (!seen) {
    clearTimeout(_aiBubbleTimer);
    _aiBubbleTimer = setTimeout(() => _aiShowWelcomeBubble(seenKey), 1800);
  }
}

export function aiOnLogout() {
  _aiSaveHistory();
  _aiCurrentUserPhone = null;
  _aiMessages = [];
  _aiOpen = false;
  const panel = $('ai-chat-panel');
  const fab = $('ai-fab') as HTMLElement | null;
  if (panel) { panel.classList.remove('open'); panel.style.display = ''; }
  if (fab) { fab.style.display = 'none'; fab.classList.remove('active'); fab.style.opacity = ''; fab.style.pointerEvents = ''; fab.style.transform = ''; fab.style.animationPlayState = ''; }
  _aiHideWelcomeBubble();
  const list = $('ai-messages');
  if (list) list.innerHTML = '';
  clearTimeout(_aiBubbleTimer);
}

function _aiShowFab() {
  const u = deps.user();
  if (u && u.isAdmin) return;
  const fab = $('ai-fab') as HTMLElement | null;
  if (!fab) return;
  fab.style.display = 'flex';
}

function _aiShowWelcomeBubble(seenKey: string) {
  const bubble = $('ai-welcome-bubble') as HTMLElement | null;
  const fab = $('ai-fab') as HTMLElement | null;
  if (!bubble || !fab) return;
  if (fab.style.display === 'none') return;
  bubble.style.display = 'flex';
  bubble.classList.add('ai-bubble-anim');
  clearTimeout(_aiBubbleTimer);
  _aiBubbleTimer = setTimeout(() => _aiHideWelcomeBubble(), 6000);
  try { localStorage.setItem(seenKey, '1'); } catch (e) {}
}

function _aiHideWelcomeBubble() {
  const bubble = $('ai-welcome-bubble') as HTMLElement | null;
  if (!bubble) return;
  bubble.style.opacity = '0';
  bubble.style.transform = 'scale(0.85) translateY(6px)';
  setTimeout(() => {
    bubble.style.display = 'none';
    bubble.style.opacity = '';
    bubble.style.transform = '';
  }, 300);
}

export function toggleAIChat() {
  _aiOpen = !_aiOpen;
  const panel = $('ai-chat-panel') as HTMLElement | null;
  const fab = $('ai-fab') as HTMLElement | null;
  if (!panel || !fab) return;
  if (_aiOpen) {
    _aiHideWelcomeBubble();
    panel.classList.add('open');
    fab.classList.add('active');
    fab.style.opacity = '0';
    fab.style.pointerEvents = 'none';
    fab.style.transform = 'scale(0.7)';
    fab.style.animationPlayState = 'paused';
    if (_aiMessages.length === 0) _aiShowWelcome();
    setTimeout(() => { const inp = $('ai-input'); if (inp) inp.focus(); }, 350);
  } else {
    panel.classList.remove('open');
    fab.classList.remove('active');
    fab.style.opacity = '';
    fab.style.pointerEvents = '';
    fab.style.transform = '';
    fab.style.animationPlayState = '';
  }
}

export function closeAIChat() {
  _aiOpen = false;
  const panel = $('ai-chat-panel') as HTMLElement | null;
  const fab = $('ai-fab') as HTMLElement | null;
  if (panel) panel.classList.remove('open');
  if (fab) {
    fab.classList.remove('active');
    fab.style.opacity = '';
    fab.style.pointerEvents = '';
    fab.style.transform = '';
    fab.style.animationPlayState = '';
  }
  _aiHideWelcomeBubble();
}

function _aiShowWelcome() {
  const welcome = 'أهلاً! أنا مساعد ديار الذكي 🏠\n\nأستطيع مساعدتك في:\n• البحث عن إعلانات عقارية في مطروح والساحل\n• مقارنة الأسعار والمناطق\n• الإجابة عن أي سؤال يخص العقارات\n\nاسألني عن أي شيء!';
  _aiMessages.push({ role: 'assistant', text: welcome });
  _aiAppendMessage('assistant', welcome);
}

async function _aiGetAds(): Promise<Ad[]> {
  if (_aiAdsCache) return _aiAdsCache;
  try {
    const db = loadDB();
    let approved = (db && db.approved) ? db.approved : [];
    if (approved.length === 0) {
      const freshDb = await loadDBAsync();
      approved = (freshDb && freshDb.approved) ? freshDb.approved : [];
    }
    _aiAdsCache = approved;
    setTimeout(() => { _aiAdsCache = null; }, 5 * 60 * 1000);
    return approved;
  } catch (e) {
    return [];
  }
}

function _aiFormatAds(ads: Ad[]) {
  if (!ads || ads.length === 0) return 'لا توجد إعلانات متاحة حالياً.';
  const MAX_CHARS = 26000;
  const total = ads.length;
  const byRegion: Record<string, number> = {}, byType: Record<string, number> = {}, byDeal = { sale: 0, rent: 0 };
  const prices: number[] = [];
  ads.forEach((a: any) => {
    const r = a.region || 'غير محددة';
    byRegion[r] = (byRegion[r] || 0) + 1;
    const tp = ({ apt: 'شقة', house: 'بيت', chalet: 'شاليه', land: 'أرض', shop: 'محل' } as any)[a.propType] || 'عقار';
    byType[tp] = (byType[tp] || 0) + 1;
    if (a.dealType === 'sale') byDeal.sale++; else byDeal.rent++;
    const pr = Number(a.price);
    if (!isNaN(pr) && pr > 0) prices.push(pr);
  });
  prices.sort((x, y) => x - y);
  const fmt = (n: any) => Number(n).toLocaleString('ar-EG');
  const out: string[] = [];
  out.push('إجمالي الإعلانات المنشورة على ديار: ' + total + ' إعلان (تمليك: ' + byDeal.sale + ' — إيجار: ' + byDeal.rent + ').');
  out.push('أنواع العقارات: ' + Object.keys(byType).sort((a, b) => byType[b] - byType[a]).map((t) => t + ' ' + byType[t]).join(' · '));
  out.push('التوزيع على المناطق: ' + Object.keys(byRegion).sort((a, b) => byRegion[b] - byRegion[a]).map((r) => r + ' (' + byRegion[r] + ')').join(' · '));
  if (prices.length) {
    out.push('نطاق الأسعار: من ' + fmt(prices[0]) + ' إلى ' + fmt(prices[prices.length - 1]) + ' ج.م — الوسيط ' + fmt(prices[Math.floor(prices.length / 2)]) + ' ج.م.');
  }
  out.push('');
  out.push('قائمة الإعلانات (الأحدث أولاً):');
  let used = 0, shown = 0;
  for (let i = 0; i < ads.length; i++) {
    const a: any = ads[i];
    const type = ({ apt: 'شقة/بيت', land: 'أرض', shop: 'محل' } as any)[a.propType] || 'عقار';
    const deal = a.dealType === 'sale' ? 'تمليك' : ('إيجار ' + (a.rentType || ''));
    const price = fmt(a.price || 0) + ' ج.م';
    const extras: string[] = [];
    if (a.size) extras.push(a.propType === 'apt' ? a.size + ' غرف' : a.size + ' م²');
    if (a.aptArea) extras.push(a.aptArea + ' م²');
    if (a.floor) extras.push('دور ' + a.floor);
    if (a.nearSea) extras.push(a.nearSea);
    if (a.finishVal) extras.push(a.finishVal);
    if (a.aptFurnish) extras.push(a.aptFurnish);
    const extrasStr = extras.length ? ' | ' + extras.join(', ') : '';
    const code = a.adCode ? ' [#' + a.adCode + ']' : '';
    const region = a.subRegion ? (a.region + ' — ' + a.subRegion) : (a.region || 'مطروح');
    const line = (shown + 1) + '. ' + type + ' — ' + region + ' — ' + deal + ' — ' + price + extrasStr + code;
    if (used + line.length > MAX_CHARS) {
      out.push('… وفيه ' + (total - shown) + ' إعلان تاني مش مذكورين فوق (نفس المناطق المذكورة). لو المستخدم سأل عن منطقة أو نوع معيّن، قول له يفلتر بيهم.');
      break;
    }
    out.push(line);
    used += line.length + 1;
    shown++;
  }
  return out.join('\n');
}

function _aiBuildMessages(systemPrompt: string) {
  const messages: { role: string; content: string }[] = [];
  messages.push({ role: 'system', content: systemPrompt });
  const msgs = _aiMessages;
  const start = Math.max(0, msgs.length - 8);
  for (let i = start; i < msgs.length; i++) {
    const msg = msgs[i];
    const role = msg.role === 'user' ? 'user' : 'assistant';
    if (messages.length > 1 && messages[messages.length - 1].role === role) continue;
    messages.push({ role, content: msg.text });
  }
  if (messages.length === 1 || messages[messages.length - 1].role === 'assistant') {
    messages.push({ role: 'user', content: 'مرحباً' });
  }
  return messages;
}

export async function aiSendMessage() {
  if (_aiThinking) return;
  const input = $('ai-input') as HTMLTextAreaElement | null;
  if (!input) return;
  const text = (input.value || '').trim();
  if (!text) return;

  input.value = '';
  _aiResizeInput();
  _aiAppendMessage('user', text);
  _aiMessages.push({ role: 'user', text });

  _aiThinking = true;
  _aiShowTyping();

  try {
    const ads = await _aiGetAds();
    const adsText = _aiFormatAds(ads);

    const systemPrompt =
      'أنت مساعد عقاري اسمك "ديار"، بتساعد ناس مطروح والساحل الشمالي يلاقوا عقارات.\n\n' +
      'أسلوبك:\n' +
      '- اتكلم بالعامية المصرية الودودة، زي ما بتكلم جار أو صاحب\n' +
      '- استخدم كلام أهل مطروح المعتاد، مثل: "يسطا"، "تمام"، "حلو أوي"، "والله"، "ماشي"\n' +
      '- كن مرح وخفيف ودافي في ردودك، مش رسمي ومتشدد\n' +
      '- أجب بإيجاز ووضوح، متطولش\n\n' +
      'قواعد العرض:\n' +
      '- لا تستخدم جداول أبداً (لا تكتب | أو ---)\n' +
      '- اعرض كل عقار كبطاقة منفصلة بالشكل ده:\n' +
      '\n' +
      '🏠 (نوع العقار) — (المنطقة)\n' +
      '💰 السعر: (السعر)\n' +
      '📋 (تفاصيل زي المساحة أو الدور أو التشطيب)\n' +
      '📞 (رقم الهاتف لو موجود)\n' +
      '#(كود الإعلان)\n' +
      '──────────\n' +
      '\n' +
      'مهم جداً بخصوص كود الإعلان: اكتب علامة # متبوعة مباشرة بالكود الرقمي الفعلي بدون أي أقواس أو رموز حوله.\n' +
      'مثال حقيقي: لو كود الإعلان هو 1234، اكتب بالضبط: #1234\n' +
      'ممنوع تكتب أقواس مربعة [ ] أو قوسين ( ) حوالين الكود — دول كانوا بس رموز توضيحية في الشرح مش جزء من الصيغة المطلوبة.\n\n' +
      '- لو ملقتش حاجة تناسبه، قوله بأسلوب ودود\n' +
      '- لو عنده سؤال تاني، شجعه يسأل\n\n' +
      'الإعلانات المتاحة دلوقتي (' + ads.length + ' إعلان):\n' +
      adsText;

    const messages = _aiBuildMessages(systemPrompt);

    const resp = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-AI-Mode': 'public',
        'HTTP-Referer': window.location.href,
        'X-Title': 'Diar - Real Estate Assistant',
      },
      body: JSON.stringify({ model: 'openai/gpt-4o-mini', messages, temperature: 0.7, max_tokens: 800 }),
    });

    if (!resp.ok) {
      let errData: any = {};
      try { errData = await resp.json(); } catch (e) {}
      throw new Error((errData.error && errData.error.message) || 'HTTP ' + resp.status);
    }

    _aiShowModel(resp);
    const data = await resp.json();
    const replyText =
      (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content)
      || 'عذراً، لم أتمكن من الرد. حاول مرة أخرى.';

    _aiHideTyping();
    _aiMessages.push({ role: 'assistant', text: replyText });
    _aiAppendMessage('assistant', replyText);
    _aiSaveHistory();
  } catch (err: any) {
    _aiHideTyping();
    const errMsg = 'حدث خطأ: ' + (err.message || 'تحقق من الإنترنت وحاول مجدداً');
    _aiMessages.push({ role: 'assistant', text: errMsg });
    _aiAppendMessage('assistant', errMsg, true);
  } finally {
    _aiThinking = false;
  }
}

function _aiAppendMessage(role: string, text: string, isError?: boolean) {
  const list = $('ai-messages');
  if (!list) return;
  const div = document.createElement('div');
  div.className = 'ai-msg ai-msg-' + role + (isError ? ' ai-msg-error' : '');
  if (role === 'assistant') {
    const withCards = _aiRenderPropertyCards(text);
    div.innerHTML = '<div class="ai-msg-avatar">🤖</div><div class="ai-msg-bubble">' + withCards + '</div>';
  } else {
    div.innerHTML = '<div class="ai-msg-bubble">' + _aiEscapeHtml(text) + '</div>';
  }
  list.appendChild(div);
  setTimeout(() => {
    const body = $('ai-chat-body');
    if (body) body.scrollTop = body.scrollHeight;
  }, 50);
}

function _aiRenderPropertyCards(text: string) {
  const ads = _aiAdsCache || [];
  if (!ads.length) return _aiFormatText(text);

  const byCode: Record<string, Ad> = {};
  ads.forEach((a: any) => { if (a.adCode) byCode[String(a.adCode)] = a; });

  const codeLineRe = /([\[\(]?)#([A-Za-z0-9\u0600-\u06FF\-]+)([\]\)]?)[ \t]*\n?/g;
  const matches: { code: string; start: number; end: number }[] = [];
  let m: RegExpExecArray | null;
  while ((m = codeLineRe.exec(text)) !== null) {
    const openBr = m[1], code = m[2], closeBr = m[3];
    const bracketsMatch = (openBr === '') || (openBr === '[' && closeBr === ']') || (openBr === '(' && closeBr === ')');
    if (byCode[code]) {
      const start = bracketsMatch ? m.index : m.index + openBr.length;
      matches.push({ code, start, end: m.index + m[0].length });
    }
  }
  if (!matches.length) return _aiFormatText(text);

  const pieces: { type: 'text' | 'card'; content?: string; code?: string }[] = [];
  let cursor = 0;
  let prevEnd = 0;
  matches.forEach((mt) => {
    const searchFrom = Math.max(prevEnd, cursor);
    let blockStart = text.lastIndexOf('\n\n', mt.start);
    if (blockStart === -1 || blockStart < searchFrom) blockStart = searchFrom;
    else blockStart += 2;
    if (blockStart > cursor) pieces.push({ type: 'text', content: text.slice(cursor, blockStart) });
    pieces.push({ type: 'card', code: mt.code });
    cursor = mt.end;
    const afterDash = text.slice(cursor).match(/^[\s─]*\n?/);
    if (afterDash) cursor += afterDash[0].length;
    prevEnd = cursor;
  });
  if (cursor < text.length) pieces.push({ type: 'text', content: text.slice(cursor) });

  let html = '';
  let i = 0;
  while (i < pieces.length) {
    const p = pieces[i];
    if (p.type === 'card') {
      const row: string[] = [];
      while (i < pieces.length && pieces[i].type === 'card') {
        row.push(_aiPropertyCardHtml(byCode[pieces[i].code as string]));
        i++;
      }
      html += '<div class="ai-prop-cards-row">' + row.join('') + '</div>';
    } else {
      const t = (p.content || '').replace(/^\n+|\n+$/g, '');
      html += t ? _aiFormatText(t) : '';
      i++;
    }
  }
  return html;
}

function _aiPropertyCardHtml(a: any) {
  if (!a) return '';
  const pl: any = { apt: 'شقة', house: 'بيت', chalet: 'شاليه', land: 'أرض', shop: 'محل' };
  const pe: any = { apt: '🏠', house: '🏡', chalet: '🏖️', land: '🌍', shop: '🏪' };
  const title = (pl[a.propType] || 'عقار') + ' في ' + _aiEscHtmlPlain(a.region || '');
  const price = Number(a.price || 0).toLocaleString('ar-EG') + ' ج.م';
  const tags: string[] = [];
  if (a.size) tags.push((a.propType === 'apt' || a.propType === 'house' || a.propType === 'chalet') ? a.size + ' غرف' : a.size + ' م²');
  if (a.floor) tags.push('دور ' + a.floor);
  if (a.nearSea) tags.push(a.nearSea);
  tags.push(a.dealType === 'sale' ? 'تمليك' : ('إيجار' + (a.rentType ? ' ' + a.rentType : '')));
  const imgHtml = (a.photos && a.photos.length)
    ? '<img class="ai-prop-card-img" src="' + _aiEscHtmlPlain(a.photos[0]) + '" alt="">'
    : '<div class="ai-prop-card-imgph">' + (pe[a.propType] || '🏠') + '</div>';
  const id = _aiEscHtmlPlain(String(a.id || ''));
  return '' +
    '<div class="ai-prop-card" data-ai-prop="' + id + '">' +
      imgHtml +
      '<div class="ai-prop-card-body">' +
        '<div class="ai-prop-card-title">' + title + '</div>' +
        '<div class="ai-prop-card-price">' + price + '</div>' +
        '<div class="ai-prop-card-tags">' + tags.join(' · ') + '</div>' +
      '</div>' +
    '</div>';
}

export function _aiOpenPropFromCard(id: string) {
  if (!id) return;
  closeAIChat();
  setTimeout(() => deps.openPropModal(id), 200);
}

export function invalidateAssistantAdsCache() { _aiAdsCache = null; }

function _aiEscHtmlPlain(text: any) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

export function _aiEscapeHtml(text: any) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/\n/g, '<br>');
}

export function _aiFormatText(text: string) {
  const lines = text.split('\n');
  const result: string[] = [];
  let i = 0;
  while (i < lines.length) {
    if (i + 1 < lines.length && lines[i].includes('|') && /^[\|\s\-:]+$/.test(lines[i + 1])) {
      const tableLines = [lines[i]];
      i += 2;
      while (i < lines.length && lines[i].includes('|')) { tableLines.push(lines[i++]); }
      let tHtml = '<table class="ai-table">';
      tableLines.forEach((tl, idx) => {
        const cells = tl.split('|').map((c) => c.trim()).filter(Boolean);
        tHtml += '<tr>' + cells.map((cell) => {
          const tag = idx === 0 ? 'th' : 'td';
          return '<' + tag + '>' + _aiEscHtmlPlain(cell) + '</' + tag + '>';
        }).join('') + '</tr>';
      });
      tHtml += '</table>';
      result.push('\x00TABLE\x00' + tHtml);
      continue;
    }
    result.push(lines[i++]);
  }
  text = result.join('\n');

  const tables: string[] = [];
  text = text.replace(/\x00TABLE\x00([\s\S]+?)(?=\x00TABLE\x00|$)/g, (_: string, t: string) => {
    tables.push(t.trim()); return '___T' + (tables.length - 1) + '___';
  });

  let s = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  s = s.replace(/___T(\d+)___/g, (_: string, n: string) => tables[+n]);
  s = s.replace(/^### (.+)$/gm, '<div class="ai-h3">$1</div>');
  s = s.replace(/^## (.+)$/gm, '<div class="ai-h2">$1</div>');
  s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/^[•\-\*] (.+)$/gm, '<span class="ai-bullet">•</span> $1');
  s = s.replace(/^(\d+)\. /gm, '<span class="ai-num">$1.</span> ');
  s = s.replace(/\n/g, '<br>');
  return s;
}

function _aiShowTyping() {
  const list = $('ai-messages');
  if (!list) return;
  const old = $('ai-typing-indicator');
  if (old) old.remove();
  const div = document.createElement('div');
  div.className = 'ai-msg ai-msg-assistant';
  div.id = 'ai-typing-indicator';
  div.innerHTML = '<div class="ai-msg-avatar">🤖</div><div class="ai-msg-bubble ai-typing-bubble"><span></span><span></span><span></span></div>';
  list.appendChild(div);
  const body = $('ai-chat-body');
  if (body) body.scrollTop = body.scrollHeight;
}

function _aiHideTyping() {
  const el = $('ai-typing-indicator');
  if (el) el.remove();
}

export function aiQuickAsk(question: string) {
  const input = $('ai-input') as HTMLTextAreaElement | null;
  if (!input) return;
  input.value = question;
  _aiResizeInput();
  aiSendMessage();
}

export function aiClearChat() {
  _aiMessages = [];
  const list = $('ai-messages');
  if (list) list.innerHTML = '';
  _aiClearHistoryForUser(_aiCurrentUserPhone);
  _aiShowWelcome();
}

export function _aiResizeInput() {
  const el = $('ai-input') as HTMLTextAreaElement | null;
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 120) + 'px';
}

export function _aiHandleKey(event: any) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    aiSendMessage();
  }
}
