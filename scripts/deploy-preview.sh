#!/bin/sh
# نشر معاينة على Vercel لفرع react-vite-tailwind — أمر واحد.
# الاستخدام:
#   VERCEL_TOKEN=xxx sh scripts/deploy-preview.sh
# أو بعد ما التوكن يتحفظ في الـvault تحت اسم "Vercel token - dyar preview":
#   tools vault write-file --key password --name "Vercel token - dyar preview" --return-channel app_chat
#   VERCEL_TOKEN="$(cat /home/sandbox/.vault/vercel-token-dyar-preview-*/password)" sh scripts/deploy-preview.sh
set -e
cd "$(dirname "$0")/.."

if [ -z "$VERCEL_TOKEN" ]; then
  echo "محتاج VERCEL_TOKEN (توكن مشروع ديار). مش هينشر من غيره." >&2
  exit 2
fi

echo "== بناء الإنتاج محليًا"
npm run build

echo "== نشر معاينة (مش إنتاج)"
npx --yes vercel@latest deploy --prebuilt --token "$VERCEL_TOKEN" --yes 2>&1 | tee /tmp/vercel-deploy.log

URL=$(grep -Eo 'https://[a-zA-Z0-9._-]+\.vercel\.app' /tmp/vercel-deploy.log | tail -1)
echo "== رابط المعاينة: $URL"

echo "== فحص إن الرابط بيفتح من غير تسجيل دخول (بدون كوكيز)"
CODE=$(curl -s -o /tmp/preview.html -w '%{http_code}' "$URL")
echo "HTTP $CODE"
if grep -qiE 'vercel authentication|_vercel/sso|Authentication Required|Sign in to Vercel' /tmp/preview.html; then
  echo "محجوب: المعاينة ورا Vercel Authentication. لازم Deployment Protection → Vercel Authentication = Disabled for Preview."
else
  echo "مفتوح: الصفحة رجعت تطبيق مش حاجز تسجيل دخول."
fi

echo "== فحص /api/chat على المعاينة"
curl -s -o /tmp/preview-chat.json -w 'HTTP %{http_code}\n' -X POST "$URL/api/chat" \
  -H 'Content-Type: application/json' -H "Origin: $URL" \
  -d '{"messages":[{"role":"user","content":"مرحبا"}]}' --max-time 30
head -c 200 /tmp/preview-chat.json; echo
