/* رفع الصور مباشرة من المتصفح لـ Cloudinary (unsigned preset) — منقول من app.js */
import { CLOUDINARY_UPLOAD_URL, CLOUDINARY_UPLOAD_PRESET } from '../constants';

export const activeUploads: any[] = [];

/* نفس toast في الأصل — بيتوصّل من AppContext */
let toastFn: (m: string) => void = () => {};
export function setUploadToast(fn: (m: string) => void) { toastFn = fn; }
export function abortActiveUploads() {
  activeUploads.forEach((t) => { try { if (typeof t.cancel === 'function') t.cancel(); else t.abort(); } catch (e) {} });
  activeUploads.length = 0;
}

let estimatedKBps = 500;
function updateSpeedEstimate(bytes: number, ms: number) {
  if (ms < 100 || bytes < 1024) return;
  const kbps = (bytes / 1024) / (ms / 1000);
  estimatedKBps = estimatedKBps * 0.6 + kbps * 0.4;
}
function calcUploadTimeout(fileSize: number) {
  const speedKBps = Math.max(estimatedKBps, 50);
  const transferMs = (fileSize / 1024 / speedKBps) * 1000 * 2.5;
  return Math.min(Math.max(90000 + transferMs, 90000), 300000);
}

function uploadFileOnce(file: File, onProgress?: (pct: number) => void): Promise<string> {
  let chunkStart = Date.now(), chunkLoaded = 0;
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    activeUploads.push(xhr);
    xhr.open('POST', CLOUDINARY_UPLOAD_URL);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    if (onProgress) {
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const now = Date.now(), dt = now - chunkStart;
          if (dt > 800 && e.loaded > chunkLoaded) {
            updateSpeedEstimate(e.loaded - chunkLoaded, dt);
            chunkLoaded = e.loaded; chunkStart = now;
          }
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      });
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText);
          if (data && data.secure_url) resolve(data.secure_url);
          else reject(new Error('رد غير متوقع من Cloudinary'));
        } catch (e) { reject(new Error('تعذّر قراءة رد Cloudinary')); }
      } else {
        let msg = 'رفع فاشل (HTTP ' + xhr.status + ')';
        try {
          const errData = JSON.parse(xhr.responseText);
          if (errData?.error?.message) msg = errData.error.message;
        } catch (e) {}
        reject(new Error(msg));
      }
    };
    xhr.onerror = () => reject(new Error('فشل الاتصال بالإنترنت'));
    xhr.ontimeout = () => reject(new Error('انتهت مهلة الرفع — حجم الملف كبير أو الاتصال بطيء'));
    xhr.onabort = () => reject(new Error('تم إلغاء الرفع'));
    xhr.timeout = calcUploadTimeout(file.size);
    xhr.send(fd);
  });
}

const MAX_RETRIES = 1;
const RETRY_DELAYS = [3000];

export async function uploadFile(file: File, onProgress?: (pct: number) => void): Promise<string> {
  let lastErr: any;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try { return await uploadFileOnce(file, onProgress); }
    catch (err: any) {
      lastErr = err;
      const msg = err?.message || '';
      const isAbort = msg.includes('إلغاء');
      const isClientErr = ['400', '401', '403', '404', '500', '502'].some((c) => msg.includes(c));
      if (isAbort || isClientErr || attempt >= MAX_RETRIES) break;
      /* نفس الأصل: توست إعادة المحاولة */
      toastFn('🔄 إعادة رفع... (محاولة ' + (attempt + 2) + '/' + (MAX_RETRIES + 1) + ')');
      await new Promise((r) => setTimeout(r, RETRY_DELAYS[attempt] || 20000));
    }
  }
  throw lastErr || new Error('فشل رفع الملف بعد عدة محاولات');
}

/* نفس _getAdaptiveConcurrency في الأصل: عدد الرفعات المتوازية حسب سرعة الاتصال المقاسة */
export function getAdaptiveConcurrency(): number {
  if (estimatedKBps < 200) return 1;
  if (estimatedKBps < 800) return 3;
  return 4;
}

/* نفس uploadAllPhotos في الأصل: الأصغر حجمًا أولًا، عمال متوازيون، وتقدم إجمالي على كل الملفات */
export async function uploadAllPhotos(files: File[], onProgress?: (pct: number, cur: number, total: number) => void) {
  const total = files.length;
  if (!total) return [] as string[];
  const progArr = new Array(total).fill(0);
  const results: string[] = new Array(total);
  const errors: any[] = [];

  const report = () => {
    const overall = Math.round(progArr.reduce((a, b) => a + b, 0) / total);
    const done = progArr.filter((v) => v >= 100).length;
    onProgress?.(overall, done + 1 <= total ? done + 1 : total, total);
  };

  /* رتّب: الأصغر حجمًا أولًا */
  const order = files.map((_, i) => i).sort((a, b) => files[a].size - files[b].size);
  let ptr = 0;

  const worker = async () => {
    while (ptr < total) {
      const idx = order[ptr++];
      try {
        const url = await uploadFile(files[idx], (pct) => { progArr[idx] = pct; report(); });
        progArr[idx] = 100; report();
        results[idx] = url;
      } catch (err: any) {
        progArr[idx] = 100; report(); /* عشان التقدم يتحرك حتى لو فشل */
        errors.push(err);
        console.error('[upload] فشل الملف ' + (idx + 1) + ':', err?.message);
      }
    }
  };

  const workers = Math.min(getAdaptiveConcurrency(), total);
  await Promise.all(Array.from({ length: workers }, () => worker()));
  const urls = results.filter(Boolean);
  const failedCount = total - urls.length;
  /* نفس الأصل: كل الملفات فشلت → رسالة واحدة فيها السبب */
  if (urls.length === 0 && total > 0) {
    const mainReason = errors[0]?.message || 'تحقق من اتصال الإنترنت';
    throw new Error('فشل رفع جميع الملفات — ' + mainReason);
  }
  if (failedCount > 0) {
    toastFn('⚠️ تعذّر رفع ' + failedCount + ' ملف (تم رفع ' + urls.length + ' بنجاح)');
  }
  return urls;
}
