import type { Week11Text } from "../Week11_InvestmentScale/investmentScaleContent";

export type ProductionLine = { total: number; good: number };
export type QualityCase = { id: string; title: Week11Text; lineA: ProductionLine; lineB: ProductionLine; learning: Week11Text };

export const QUALITY_GATE_GAME_ID = "week-11-quality-gate-v1";

export const qualityCases: QualityCase[] = [
  { id: "QG1", title: { tr: "Montaj vardiyası", en: "Assembly shift" }, lineA: { total: 12, good: 9 }, lineB: { total: 10, good: 8 }, learning: { tr: "A hattı %75, B hattı %80 sağlam ürün üretir. Daha az ürün üretse de B daha verimlidir.", en: "Line A yields 75% and line B 80%. Although it makes fewer items, B is more efficient." } },
  { id: "QG2", title: { tr: "Paketleme partisi", en: "Packaging batch" }, lineA: { total: 15, good: 13 }, lineB: { total: 14, good: 12 }, learning: { tr: "A hattının %86,7 oranı, B hattının %85,7 oranından biraz yüksektir.", en: "Line A's 86.7% rate is slightly higher than line B's 85.7%." } },
  { id: "QG3", title: { tr: "Elektronik kontrolü", en: "Electronics inspection" }, lineA: { total: 18, good: 15 }, lineB: { total: 16, good: 13 }, learning: { tr: "A hattı %83,3; B hattı %81,3 sağlam ürün oranına sahiptir.", en: "Line A has an 83.3% good-product rate; line B has 81.3%." } },
  { id: "QG4", title: { tr: "Dolum günü", en: "Filling day" }, lineA: { total: 14, good: 11 }, lineB: { total: 17, good: 14 }, learning: { tr: "B hattının %82,4 oranı, A hattının %78,6 oranından yüksektir.", en: "Line B's 82.4% rate is higher than line A's 78.6%." } },
  { id: "QG5", title: { tr: "Son kalite turu", en: "Final quality round" }, lineA: { total: 20, good: 17 }, lineB: { total: 18, good: 15 }, learning: { tr: "A hattı %85, B hattı %83,3 sağlam ürün üretir; küçük fark doğru oran hesabıyla görünür.", en: "Line A yields 85% and line B 83.3%; calculating the rate reveals the small difference." } },
];
