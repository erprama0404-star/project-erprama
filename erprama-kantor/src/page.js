export const SIZES = { A4: [210, 297], F4: [215, 330], Letter: [215.9, 279.4], Legal: [215.9, 355.6], A5: [148, 210] };
export const defaultPage = () => ({ size: 'A4', landscape: false, top: 2.54, right: 2.54, bottom: 2.54, left: 2.54, header: '', footer: '', pageNumber: false });
export function pageGeometry(p) {
  const [a, b] = SIZES[p.size] || SIZES.A4, mm = 96 / 25.4, cm = 96 / 2.54;
  const width = (p.landscape ? b : a) * mm, height = (p.landscape ? a : b) * mm;
  const top = p.top * cm, right = p.right * cm, bottom = p.bottom * cm, left = p.left * cm;
  return { width, height, top, right, bottom, left, contentWidth: width - left - right, contentHeight: height - top - bottom };
}
// Berkas buatan aplikasi ini, termasuk dari versi yang dulu bernama Erprama Kantor.
export const isOwn = by => /^Erprama (Dokumen|Kantor)$/.test(by || '');
