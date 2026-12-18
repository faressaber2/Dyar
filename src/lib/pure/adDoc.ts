/* شكل مستند الإعلان في Firestore — نفس _upsertAdSB في app.js بالحرف.
   القواعد المنشورة بتشترط المفاتيح الأربعة دي على المستوى الأعلى. */
export function adDoc(id: string, data: Record<string, unknown>, status: string, now?: string) {
  return {
    id,
    data,
    status,
    updated_at: now || new Date().toISOString(),
  };
}
