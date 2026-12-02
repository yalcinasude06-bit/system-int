export type Week11Text = { tr: string; en: string };

export type InvestmentCase = {
  id: string;
  title: Week11Text;
  icon: string;
  cost: number;
  annualBenefit: number;
  maxYear: number;
  learning: Week11Text;
};

export const INVESTMENT_SCALE_GAME_ID = "week-11-investment-scale-v1";

export const investmentCases: InvestmentCase[] = [
  { id: "IS1", title: { tr: "Makine yatırımı", en: "Machine investment" }, icon: "⚙️", cost: 100_000, annualBenefit: 18_000, maxYear: 10, learning: { tr: "Altıncı yılın sonunda toplam fayda 108.000 TL olur ve maliyeti ilk kez aşar.", en: "At the end of year six, total benefit reaches 108,000 and exceeds the cost for the first time." } },
  { id: "IS2", title: { tr: "Su kuyusu", en: "Water well" }, icon: "💧", cost: 72_000, annualBenefit: 12_000, maxYear: 10, learning: { tr: "Altıncı yılda maliyet yalnızca karşılanır; yatırım yedinci yılda net faydaya geçer.", en: "Year six only matches the cost; the investment moves into net benefit in year seven." } },
  { id: "IS3", title: { tr: "Güneş enerjisi", en: "Solar energy" }, icon: "☀️", cost: 135_000, annualBenefit: 24_000, maxYear: 10, learning: { tr: "Beş yıl 120.000 TL sağlar; ilk maliyet aşımı altıncı yıldaki 144.000 TL ile gelir.", en: "Five years yield 120,000; the first amount above cost is 144,000 in year six." } },
  { id: "IS4", title: { tr: "Otomasyon sistemi", en: "Automation system" }, icon: "🤖", cost: 168_000, annualBenefit: 30_000, maxYear: 10, learning: { tr: "Altıncı yıldaki 180.000 TL toplam fayda, yatırım maliyetini aşar.", en: "The 180,000 total benefit in year six exceeds the investment cost." } },
  { id: "IS5", title: { tr: "Depo ekipmanı", en: "Warehouse equipment" }, icon: "📦", cost: 96_000, annualBenefit: 22_000, maxYear: 10, learning: { tr: "Dördüncü yıl 88.000 TL'de kalır; beşinci yıl 110.000 TL ile geri ödeme tamamlanır.", en: "Year four remains at 88,000; payback completes at 110,000 in year five." } },
];
