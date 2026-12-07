import type { HuntScenario } from "./week10HuntDominoContent";

export type HuntSceneSpec = {
  setting: { tr: string; en: string };
  environment: "factory" | "warehouse" | "health" | "digital" | "store";
  anchors: readonly [readonly [number, number], readonly [number, number], readonly [number, number], readonly [number, number], readonly [number, number], readonly [number, number]];
};

const l = (tr: string, en: string) => ({ tr, en });
const A = [[16, 65], [50, 62], [84, 65], [15, 25], [50, 24], [85, 25]] as const;
const settings: Record<string, { setting: HuntSceneSpec["setting"]; environment: HuntSceneSpec["environment"] }> = {
  "EH-MFG-01": { setting: l("Montaj istasyonu", "Assembly station"), environment: "factory" },
  "EH-MFG-02": { setting: l("Paketleme ve etiketleme", "Packing and labeling"), environment: "factory" },
  "EH-MFG-03": { setting: l("Kaynak kalite kabini", "Welding quality booth"), environment: "factory" },
  "EH-MFG-04": { setting: l("Elektronik test tezgâhı", "Electronics test bench"), environment: "factory" },
  "EH-MFG-05": { setting: l("Son kontrol masası", "Final inspection desk"), environment: "factory" },
  "EH-LOG-01": { setting: l("Dağıtım ve palet alanı", "Dispatch and pallet area"), environment: "warehouse" },
  "EH-LOG-02": { setting: l("Raf toplama koridoru", "Shelf-picking aisle"), environment: "warehouse" },
  "EH-LOG-03": { setting: l("Soğuk depo odası", "Cold storage room"), environment: "warehouse" },
  "EH-LOG-04": { setting: l("Sevkiyat yükleme rampası", "Shipping dock"), environment: "warehouse" },
  "EH-LOG-05": { setting: l("İade kabul masası", "Returns desk"), environment: "warehouse" },
  "EH-SVC-01": { setting: l("Hastane hasta kabulü", "Hospital reception"), environment: "health" },
  "EH-SVC-02": { setting: l("Teknik servis çalışma alanı", "Technical service workshop"), environment: "health" },
  "EH-SVC-03": { setting: l("Çağrı merkezi masası", "Call center desk"), environment: "health" },
  "EH-SVC-04": { setting: l("Laboratuvar numune bankosu", "Laboratory sample counter"), environment: "health" },
  "EH-SVC-05": { setting: l("Evde bakım ziyareti", "Home care visit"), environment: "health" },
  "EH-SYS-01": { setting: l("Ödeme sistemi kontrol odası", "Payment system control room"), environment: "digital" },
  "EH-SYS-02": { setting: l("Hesap güvenliği ekranı", "Account security screen"), environment: "digital" },
  "EH-SYS-03": { setting: l("Veri aktarım panosu", "Data transfer dashboard"), environment: "digital" },
  "EH-SYS-04": { setting: l("Çevrim içi başvuru adımı", "Online application step"), environment: "digital" },
  "EH-SYS-05": { setting: l("Stok eşitleme ekranı", "Inventory sync screen"), environment: "digital" },
  "EH-ADM-01": { setting: l("Mağaza ödeme kasası", "Store checkout"), environment: "store" },
  "EH-ADM-02": { setting: l("Çevrim içi sipariş hazırlama masası", "Online order packing desk"), environment: "store" },
  "EH-ADM-03": { setting: l("Mağaza danışma noktası", "Store help desk"), environment: "store" },
  "EH-ADM-04": { setting: l("Sipariş teslim rafı", "Order pickup shelf"), environment: "store" },
  "EH-ADM-05": { setting: l("Ürün destek kuyruğu", "Product support queue"), environment: "store" },
};

export const huntSceneRegistry: Record<string, HuntSceneSpec> = Object.fromEntries(
  Object.entries(settings).map(([id, value]) => [id, { ...value, anchors: A }]),
) as Record<string, HuntSceneSpec>;

const esc = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const n = (id: string) => Number(id.slice(-2));

function sceneCue(index: number, faulty: boolean) {
  if (index === 0) return `<g><path d="M27-23h18v18H27z" rx="4" fill="#52685c" stroke="#f5f2df" stroke-width="3"/><circle cx="36" cy="-14" r="5" fill="${faulty ? '#eeb357' : '#69bd91'}"/><path d="M29 1h14" stroke="#f5f2df" stroke-width="3" stroke-linecap="round"/></g>`;
  if (index === 1) return `<g><circle r="22" fill="#edf2e9" fill-opacity=".94" stroke="#61786b" stroke-width="3"/><path d="M-14-8a17 17 0 0 1 28 0" fill="none" stroke="#6eaa89" stroke-width="4"/><path d="M0 0 ${faulty ? '14 -12' : '4 -16'}" stroke="${faulty ? '#d78657' : '#486c59'}" stroke-width="3" stroke-linecap="round"/><circle r="3" fill="#405b4c"/></g>`;
  if (index === 2) return `<g><path d="M-15-18h25l8 8v28h-33z" fill="#f8f6ec" fill-opacity=".96" stroke="#71877a" stroke-width="3"/><path d="M10-18v9h8m-29 1h18m-18 7h18" fill="none" stroke="#91a28e" stroke-width="2"/><circle cx="9" cy="10" r="7" fill="${faulty ? '#d88b62' : '#68a987'}"/><path d="${faulty ? 'M6 10h6' : 'm5 10 3 3 5-6'}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>`;
  if (index === 3) return `<g><circle r="22" fill="#f7f3e6" fill-opacity=".96" stroke="#788a77" stroke-width="3"/><path d="M0-16v16l${faulty ? '10 6' : '-8 8'}" fill="none" stroke="#40594d" stroke-width="3" stroke-linecap="round"/><circle r="3" fill="#40594d"/></g>`;
  if (index === 4) return `<g><rect x="-24" y="-16" width="48" height="32" rx="3" fill="#eff2e7" fill-opacity=".85" stroke="${faulty ? '#b4a079' : '#71897a'}" stroke-width="4"/><path d="M-16-7h32m-32 8h23m-23 8h30" stroke="#8ba08d" stroke-width="2"/></g>`;
  const boxes = Array.from({length:(faulty?3:2)},(_,i)=>`<path d="M${-16+(i%2)*17} ${8-Math.floor(i/2)*15}h15v13h-15z" fill="${i%2?'#cc9a65':'#d9b176'}" stroke="#8c6d49" stroke-width="1.5"/>`).join('');
  return `<g><path d="M-24-20h48v40h-48z" fill="#788c7d" fill-opacity=".88" stroke="#4f685a" stroke-width="3"/><path d="M-20-10h40m-40 14h40" stroke="#e7bb6a" stroke-width="3"/>${boxes}</g>`;
}

export function getHuntSceneSpec(questionId: string) {
  return huntSceneRegistry[questionId] ?? null;
}

export function renderHuntSceneSvg(scenario: HuntScenario, faulty: boolean, locale: "tr" | "en") {
  const spec = getHuntSceneSpec(scenario.id);
  if (!spec) throw new Error(`Missing Hata Avı scene mapping: ${scenario.id}`);
  const title = esc(`${spec.setting[locale]} — ${faulty ? scenario.title[locale] : (locale === "tr" ? "Normal karşılaştırma görünümü" : "Normal comparison view")}`);
  const variant = n(scenario.id);
  const asset = `/week10/hunt-scenes/${scenario.id}.webp`;
  const cues = scenario.objects.map((object, index) => {
    const [x, y] = spec.anchors[index];
    const state = faulty ? object.faultyState[locale] : object.normalState[locale];
    return `<g data-object-id="${esc(object.id)}" data-environment="${spec.environment}" data-variant="${variant}" transform="translate(${x * 9.6} ${y * 4.2})"><title>${esc(`${object.label[locale]}: ${state}`)}</title>${sceneCue(index, faulty)}</g>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 420" role="img" aria-label="${title}" preserveAspectRatio="xMidYMid meet" data-scene-id="${scenario.id}"><title>${esc(spec.setting[locale].toLocaleUpperCase(locale))}</title><image href="${asset}" x="0" y="0" width="960" height="420" preserveAspectRatio="none"/>${cues}</svg>`;
}

export function huntSceneSignature(questionId: string) {
  const spec = getHuntSceneSpec(questionId);
  return spec ? `${spec.setting.tr}|${spec.environment}|${spec.anchors.map(([x, y]) => `${x},${y}`).join(";")}` : "";
}
