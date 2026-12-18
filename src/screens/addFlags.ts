/* القيم اللي الأصل (app.js) بيحتفظ بيها في متغيّرات عامة — nearSea / finishVal / aptFurnish / ...
   ماينفعش تتحفظ في input مخفي لأن React بيرجّع قيمته عند أي re-render، فبنحفظها هنا. */
export const addFlags = {
  nearSea: '',
  finishVal: '',
  aptFurnish: '',
  aptPayment: '',
  shopPayment: '',
  chaletPool: '',
  services: [] as string[],
};

export function resetAddFlags() {
  addFlags.nearSea = '';
  addFlags.finishVal = '';
  addFlags.aptFurnish = '';
  addFlags.aptPayment = '';
  addFlags.shopPayment = '';
  addFlags.chaletPool = '';
  addFlags.services = [];
}
