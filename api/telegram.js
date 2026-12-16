/* Vercel Serverless Function — /api/telegram
   إشعار الأدمن بإعلان جديد عبر بوت تيليجرام.
   التوكن مش في الكود ولا في الريبو — بيتقرأ من متغيرات البيئة على فيرسيل:

     TELEGRAM_BOT_TOKEN  (مطلوب)  التوكن الجديد من BotFather
     TELEGRAM_CHAT_ID    (اختياري) رقم الشات اللي الرسالة تروح له

   الاستخدام:
     POST /api/telegram  {text:"..."}  ->  {ok:true|false}
*/
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'method_not_allowed' });
    return;
  }

  var token = String(process.env.TELEGRAM_BOT_TOKEN || '').trim();
  var chatId = String(process.env.TELEGRAM_CHAT_ID || '7694641943').trim();
  if (!token) {
    res.status(503).json({ ok: false, error: 'not_configured' });
    return;
  }

  var body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  var text = body && body.text != null ? String(body.text) : '';
  if (!text.trim() || text.length > 4000) {
    res.status(400).json({ ok: false, error: 'invalid_text' });
    return;
  }

  try {
    var r = await fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: text, disable_web_page_preview: true })
    });
    var j = null;
    try { j = await r.json(); } catch (e) { j = null; }
    res.status(200).json({ ok: !!(j && j.ok) });
  } catch (e) {
    res.status(502).json({ ok: false, error: 'telegram_unreachable' });
  }
};
