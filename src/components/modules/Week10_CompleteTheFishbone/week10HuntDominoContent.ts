import { funnelScenarios, qualityScenarios, type LocaleText } from "./week10ReplacementContent.ts";

export type HuntObject = { id: string; label: LocaleText; normalState: LocaleText; faultyState: LocaleText };
export type HuntScenario = { id: string; pool: string; title: LocaleText; problem: LocaleText; objects: HuntObject[] };
export type DominoScenario = { id: string; pool: string; title: LocaleText; target: number; total: number; unit: LocaleText; categories: { id: string; label: LocaleText; value: number }[] };

const tx = (tr: string, en: string): LocaleText => ({ tr, en });
const poolNames: Record<string, string> = { manufacturing: "production", logistics: "logistics", service: "services", systems: "information-technology", administration: "retail-services" };
const dominoPoolNames: Record<string,string>={...poolNames,administration:"work-processes"};
const retailCases: Record<string,{title:LocaleText;problem:LocaleText;focus:LocaleText;cause:LocaleText;checkpoint:LocaleText}> = {
 "ADM-01":{title:tx("Kasada kuyruk uzuyor","Checkout queues are growing"),problem:tx("Yoğun saatte bekleme süresi belirgin biçimde arttı.","Waiting time rose sharply during peak hours."),focus:tx("Kasa 3 ödeme adımı","Checkout 3 payment step"),cause:tx("Barkod okuyucu aralıklı bağlantı kaybediyor","Barcode scanner intermittently disconnects"),checkpoint:tx("Vardiya işlem kayıtları","Shift transaction log")},
 "ADM-02":{title:tx("Mağaza siparişleri karışıyor","Store orders are mixed up"),problem:tx("Hazırlanan siparişlerde yanlış ürün teslimi arttı.","Wrong-item handoffs increased in prepared orders."),focus:tx("Çevrim içi sipariş hazırlama masası","Online order picking station"),cause:tx("Raf konumu ekranı sipariş yenilenince güncellenmiyor","Bin-location screen does not refresh when an order changes"),checkpoint:tx("Teslim öncesi tarama kaydı","Pre-handoff scan record")},
 "ADM-03":{title:tx("Müşteri yönlendirmesi aksıyor","Customer routing is failing"),problem:tx("Danışma önünde aynı konuda tekrar sıra oluşuyor.","Customers repeatedly queue at the service desk for the same request."),focus:tx("Mağaza danışma noktası","Store information desk"),cause:tx("Bölüm yönlendirme ekranı son yerleşim planını göstermiyor","Department-routing display does not show the latest floor plan"),checkpoint:tx("Yönlendirme sayacı","Routing counter")},
 "ADM-04":{title:tx("Ürün teslimi gecikiyor","Product handoff is delayed"),problem:tx("Reyondan teslim noktasına ulaşma süresi uzadı.","Time from shelf selection to pickup handoff increased."),focus:tx("Sipariş teslim rafı","Order pickup shelf"),cause:tx("Hazır bildirimi sipariş paketlenmeden gönderiliyor","Ready notification is sent before the order is packed"),checkpoint:tx("Paket teslim taraması","Package handoff scan")},
 "ADM-05":{title:tx("Servis talepleri birikiyor","Service requests are accumulating"),problem:tx("Mağaza içi ürün desteği talepleri kapanmadan bekliyor.","In-store product support requests remain open longer."),focus:tx("Ürün destek kuyruğu","Product support queue"),cause:tx("Uzman görev listesi yeni talepleri atamıyor","Specialist task list is not assigning new requests"),checkpoint:tx("Talep durum panosu","Request status board")},
};

// The learner receives scene observations only. The answer key lives exclusively in PostgreSQL.
export const huntScenarios: HuntScenario[] = funnelScenarios.map((source) => {
  const id = source.id.replace("PF-", "EH-");
  const override=retailCases[source.id.slice(3)];
  const title=override?.title??source.title;const problem=override?.problem??source.problem;
  const focus = override?.focus??source.stages[1]?.options[0]?.text ?? source.title;
  const mechanism = override?.cause??source.stages[3]?.options[0]?.text ?? source.title;
  const checkpoint = override?.checkpoint??source.stages[2]?.options[0]?.text ?? source.title;
  const objects: HuntObject[] = [
    { id: `${id}-O1`, label: focus, normalState: tx("Akış hedef sürede ilerliyor.", "The flow is moving within its target time."), faultyState: tx(`${problem.tr}; bu istasyonda bekleme görülüyor.`, `${problem.en}; a queue is visible at this station.`) },
    { id: `${id}-O2`, label: mechanism, normalState: tx("Gösterge normal çalışma aralığında.", "The indicator is within its normal operating range."), faultyState: tx(`${override?.cause.tr??source.stages[3]?.evidence.tr??problem.tr} Ölçüm doğrulanmalı.`, `${override?.cause.en??source.stages[3]?.evidence.en??problem.en} The measurement needs verification.`) },
    { id: `${id}-O3`, label: checkpoint, normalState: tx("Kontrol kaydı zamanında tamamlanmış.", "The checkpoint record was completed on time."), faultyState: tx(`${source.stages[2]?.evidence.tr ?? problem.tr} Kayıt gecikmiş.`, `${source.stages[2]?.evidence.en ?? problem.en} The record is delayed.`) },
    { id: `${id}-O4`, label: tx("Duvar saati", "Wall clock"), normalState: tx("Saat 10.15'i gösteriyor.", "Clock reads 10:15."), faultyState: tx("Saat 10.18'i gösteriyor.", "Clock reads 10:18.") },
    { id: `${id}-O5`, label: tx("Bilgilendirme panosu", "Information board"), normalState: tx("Pano çerçevesi koyu renk.", "Board frame is dark."), faultyState: tx("Pano çerçevesi açık renk.", "Board frame is light.") },
    { id: `${id}-O6`, label: tx("Yedek malzeme rafı", "Supply shelf"), normalState: tx("Kutular iki sıra halinde.", "Boxes are in two rows."), faultyState: tx("Kutular üç sıra halinde.", "Boxes are in three rows.") },
  ];
  return { id, pool: source.pool==="administration"?"retail-services":poolNames[source.pool] ?? source.pool, title, problem, objects };
});

export const dominoScenarios: DominoScenario[] = qualityScenarios.map((source) => {
  const id = source.id.replace("QO-", "DE-");
  const total = source.categories.reduce((sum, item) => sum + item.count, 0);
  return {
    id, pool: dominoPoolNames[source.pool] ?? source.pool, title: source.title, target: source.target, total,
    unit: tx("kayıt", "records"),
    categories: source.categories.map((item) => ({ id: item.id.replace(source.id, id), label: item.label, value: item.count })),
  };
});

export const huntById = new Map(huntScenarios.map((scenario) => [scenario.id, scenario]));
export const dominoById = new Map(dominoScenarios.map((scenario) => [scenario.id, scenario]));
export const huntPools = ["production", "logistics", "services", "information-technology", "retail-services"] as const;
export const dominoPools = ["production", "logistics", "services", "information-technology", "work-processes"] as const;

export function week10V3GameId(moduleId: number) { return moduleId === 1 ? "week-10-error-hunt-v3" : "week-10-domino-effect-v3"; }
