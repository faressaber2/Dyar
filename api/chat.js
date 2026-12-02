/* Vercel Serverless Function — /api/chat
   وسيط الذكاء الاصطناعي بين التطبيق و3 مزوّدين، بالترتيب:
     1) Gemini  (الأساسي)
     2) Groq    (لو Gemini فشل)
     3) OpenRouter — موديلات مجانية بتفهم عربي (لو Groq فشل)
   كل المفاتيح بتتقرا من Environment Variables على Vercel ومش بتظهر في الفرونت.

   Environment Variables (Settings → Environment Variables):
     GEMINI_API_KEY      → مفتاح Gemini
     GROQ_API_KEY        → مفتاح Groq
     OPENROUTER_API_KEY  → مفتاح OpenRouter
     PUSH_SECRET         → مطلوب لوضع الأدمن (X-AI-Mode: admin)
   اختياري (لتغيير الموديل من غير تعديل الكود):
     GEMINI_MODEL, GROQ_MODEL, OPENROUTER_MODEL
*/
const crypto = require('crypto');

const LIMITS = {
  public: { maxTokens: 900,  maxChars: 40000,  maxMessages: 12, perMinute: 12 },
  admin:  { maxTokens: 1600, maxChars: 120000, maxMessages: 12, perMinute: 40 }
};
const ATTEMPT_TIMEOUT_MS = 12000;  /* مهلة كل محاولة */
const TOTAL_BUDGET_MS    = 28000;  /* أقصى وقت إجمالي لكل الطلب */

function uniq(list) { return list.filter((m, i) => m && list.indexOf(m) === i); }

/* ترتيب المزوّدين والموديلات. أسماء الموديلات ممكن تتغير مع الوقت، فالسلسلة بتجرّب أكتر من واحد وبتعدّي اللي مش موجود. */
function buildChain() {
  const chain = [];
  if (process.env.GEMINI_API_KEY) {
    chain.push({
      provider: 'gemini',
      url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
      key: process.env.GEMINI_API_KEY,
      models: uniq([process.env.GEMINI_MODEL, 'gemini-3.8-flash', 'gemini-3-flash-preview', 'gemini-2.5-flash']),
      extra: { reasoning_effort: 'low' }
    });
  }
  if (process.env.GROQ_API_KEY) {
    chain.push({
      provider: 'groq',
      url: 'https://api.groq.com/openai/v1/chat/completions',
      key: process.env.GROQ_API_KEY,
      models: uniq([process.env.GROQ_MODEL, 'llama-3.3-70b-versatile', 'openai/gpt-oss-120b']),
      extra: {}
    });
  }
  if (process.env.OPENROUTER_API_KEY) {
    chain.push({
      provider: 'openrouter',
      url: 'https://openrouter.ai/api/v1/chat/completions',
      key: process.env.OPENROUTER_API_KEY,
      /* موديلات مجانية: Qwen وGemma بيدعموا العربي كويس، وآخرها اختيار OpenRouter التلقائي */
      models: uniq([process.env.OPENROUTER_MODEL, 'qwen/qwen-2.5-72b-instruct:free', 'google/gemma-3-27b-it:free',
                    'meta-llama/llama-3.3-70b-instruct:free', 'openrouter/free']),
      extra: {},
      headers: { 'X-Title': 'Diar' }
    });
  }
  return chain;
}

/* موديل فشل: نريّحه فترة قصيرة عشان مانضيعش وقت عليه في كل طلب */
const cooldown = new Map();
function coolOff(id, status) {
  const ms = (status === 404 || status === 400) ? 30 * 60000 : (status === 401 || status === 403) ? 10 * 60000 : status === 429 ? 60000 : 30000;
  cooldown.set(id, Date.now() + ms);
}
function isCool(id) { const t = cooldown.get(id); if (!t) return false; if (Date.now() > t) { cooldown.delete(id); return false; } return true; }

/* rate limit بسيط في الذاكرة — best-effort */
const hits = new Map();
function limited(key, max) {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter(t => now - t < 60000);
  arr.push(now);
  hits.set(key, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > max;
}

function safeEqual(a, b) {
  const x = Buffer.from(String(a || ''));
  const y = Buffer.from(String(b || ''));
  if (x.length !== y.length) return false;
  return crypto.timingSafeEqual(x, y);
}

async function callOne(p, model, payload, timeoutMs) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(p.url, {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + p.key }, p.headers || {}),
      body: JSON.stringify(Object.assign({}, payload, p.extra, { model })),
      signal: ctrl.signal
    });
    const text = await r.text();
    if (!r.ok) return { ok: false, status: r.status };
    let data; try { data = JSON.parse(text); } catch (_) { return { ok: false, status: 502 }; }
    const content = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (typeof content !== 'string' || !content.trim()) return { ok: false, status: 204 }; /* رد فاضي */
    return { ok: true, data };
  } catch (e) {
    return { ok: false, status: e && e.name === 'AbortError' ? 408 : 0 };
  } finally {
    clearTimeout(timer);
  }
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: { message: 'POST only' } });

  const chain = buildChain();
  if (!chain.length) return res.status(500).json({ error: { message: 'السيرفر مش متظبط: مفيش ولا مفتاح AI متضاف' } });

  const mode = req.headers['x-ai-mode'] === 'admin' ? 'admin' : 'public';
  const cfg = LIMITS[mode];

  if (mode === 'admin') {
    const secret = process.env.PUSH_SECRET;
    if (!secret || !safeEqual(req.headers['x-push-secret'], secret)) {
      return res.status(401).json({ error: { message: 'غير مصرّح' } });
    }
  } else {
    const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').toLowerCase();
    let from = '';
    try { from = new URL(req.headers.origin || req.headers.referer || '').host.toLowerCase(); } catch (_) {}
    if (!host || from !== host) return res.status(403).json({ error: { message: 'forbidden origin' } });
  }

  const ip = String(req.headers['x-forwarded-for'] || (req.socket && req.socket.remoteAddress) || '').split(',')[0].trim();
  if (limited(mode + ':' + ip, cfg.perMinute)) {
    return res.status(429).json({ error: { message: 'طلبات كتير، جرّب بعد دقيقة' } });
  }

  let b = req.body || {};
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (_) { b = {}; } }

  const msgs = Array.isArray(b.messages) ? b.messages : [];
  if (!msgs.length) return res.status(400).json({ error: { message: 'messages مطلوبة' } });

  let chars = 0;
  const clean = [];
  for (const m of msgs) {
    if (!m || typeof m.content !== 'string') continue;
    const role = ['system', 'user', 'assistant'].includes(m.role) ? m.role : 'user';
    chars += m.content.length;
    clean.push({ role, content: m.content });
  }
  if (!clean.length || chars > cfg.maxChars || clean.filter(m => m.role !== 'system').length > cfg.maxMessages) {
    return res.status(413).json({ error: { message: 'الطلب كبير أكتر من المسموح' } });
  }

  const payload = {
    messages: clean,
    temperature: Math.min(Math.max(Number(b.temperature) || 0.7, 0), 1),
    max_tokens: Math.min(Number(b.max_tokens) || cfg.maxTokens, cfg.maxTokens)
  };

  const started = Date.now();
  const tried = [];
  /* مرّتين: الأولى بتتخطى الموديلات المريّحة، والتانية (لو كله فشل) بتجرّب أي حاجة */
  for (let pass = 0; pass < 2; pass++) {
    for (const p of chain) {
      for (const model of p.models) {
        const id = p.provider + ':' + model;
        if (pass === 0 && isCool(id)) continue;
        if (pass === 1 && tried.indexOf(id) !== -1) continue;
        const left = TOTAL_BUDGET_MS - (Date.now() - started);
        if (left < 2000) break;
        const out = await callOne(p, model, payload, Math.min(ATTEMPT_TIMEOUT_MS, left));
        if (out.ok) {
          res.setHeader('X-AI-Provider', p.provider);
          res.setHeader('X-AI-Model', model); /* الموديل اللي رد فعليًا (بيتغيّر لو السيرفر بدّل لاحتياطي) */
          return res.status(200).json(out.data);
        }
        tried.push(id);
        coolOff(id, out.status);
        console.error('[ai] فشل', id, 'status=' + out.status);
      }
    }
    if (pass === 0 && tried.length === 0) break; /* ماجرّبناش حاجة (كله مريّح) → نعمل الباس التانية */
    if (tried.length) break;
  }

  return res.status(502).json({ error: { message: 'المساعد مش متاح دلوقتي، جرّب كمان شوية' } });
};
