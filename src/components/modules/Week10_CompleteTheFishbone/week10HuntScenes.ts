import type { HuntScenario } from "./week10HuntDominoContent";

const caseAccents: Record<string, string> = {
  "EH-MFG-01":"#d7aa70","EH-MFG-02":"#4f8f78","EH-MFG-03":"#dc9a51","EH-MFG-04":"#478e8b","EH-MFG-05":"#8c9c6c",
  "EH-LOG-01":"#d2a36b","EH-LOG-02":"#76a198","EH-LOG-03":"#79a3ad","EH-LOG-04":"#c38661","EH-LOG-05":"#8c9f74",
  "EH-SVC-01":"#67a78d","EH-SVC-02":"#c58c55","EH-SVC-03":"#779da5","EH-SVC-04":"#73a28c","EH-SVC-05":"#b18c68",
  "EH-SYS-01":"#67a08a","EH-SYS-02":"#719c89","EH-SYS-03":"#d4a85d","EH-SYS-04":"#779fa9","EH-SYS-05":"#7ba28b",
  "EH-ADM-01":"#d3a66d","EH-ADM-02":"#c29a66","EH-ADM-03":"#829c80","EH-ADM-04":"#d1ac68","EH-ADM-05":"#86a08e",
};

export type HuntSceneSpec = {
  setting: { tr: string; en: string };
  environment: "factory" | "warehouse" | "health" | "digital" | "store" | "office";
  anchors: readonly [readonly [number, number], readonly [number, number], readonly [number, number], readonly [number, number], readonly [number, number], readonly [number, number]];
};

const l = (tr: string, en: string) => ({ tr, en });

// Each scenario has its own illustrated environment and object-to-hotspot map.
// Coordinates are shared by both versions of that scenario and point at the
// corresponding drawn object, never at a generic numbered answer grid.
export const huntSceneRegistry: Record<string, HuntSceneSpec> = {
  "EH-MFG-01": { setting: l("Montaj istasyonu", "Assembly station"), environment: "factory", anchors: [[20,55],[51,42],[80,57],[12,23],[65,20],[91,76]] },
  "EH-MFG-02": { setting: l("Paketleme ve etiketleme", "Packing and labeling"), environment: "factory", anchors: [[19,62],[52,38],[82,59],[10,24],[72,19],[91,82]] },
  "EH-MFG-03": { setting: l("Kaynak kalite kabini", "Welding quality booth"), environment: "factory", anchors: [[22,58],[50,34],[79,60],[11,20],[68,18],[91,80]] },
  "EH-MFG-04": { setting: l("Elektronik test tezgâhı", "Electronics test bench"), environment: "factory", anchors: [[18,59],[52,37],[82,55],[9,22],[70,18],[94,79]] },
  "EH-MFG-05": { setting: l("Son kontrol masası", "Final inspection desk"), environment: "factory", anchors: [[21,56],[55,39],[80,62],[9,20],[69,18],[93,82]] },
  "EH-LOG-01": { setting: l("Dağıtım ve palet alanı", "Dispatch and pallet area"), environment: "warehouse", anchors: [[19,60],[50,40],[78,61],[10,19],[71,17],[93,79]] },
  "EH-LOG-02": { setting: l("Raf toplama koridoru", "Shelf-picking aisle"), environment: "warehouse", anchors: [[20,60],[52,35],[81,57],[10,18],[70,19],[93,81]] },
  "EH-LOG-03": { setting: l("Soğuk depo odası", "Cold storage room"), environment: "warehouse", anchors: [[18,57],[51,36],[83,59],[9,20],[71,19],[94,82]] },
  "EH-LOG-04": { setting: l("Sevkiyat yükleme rampası", "Shipping dock"), environment: "warehouse", anchors: [[19,62],[54,38],[80,57],[9,20],[69,17],[93,80]] },
  "EH-LOG-05": { setting: l("İade kabul masası", "Returns desk"), environment: "warehouse", anchors: [[21,58],[49,37],[81,61],[9,21],[70,17],[93,81]] },
  "EH-SVC-01": { setting: l("Hastane hasta kabulü", "Hospital reception"), environment: "health", anchors: [[19,60],[51,38],[82,58],[10,20],[70,17],[93,80]] },
  "EH-SVC-02": { setting: l("Teknik servis çalışma alanı", "Technical service workshop"), environment: "health", anchors: [[20,58],[53,35],[80,61],[9,19],[69,16],[93,80]] },
  "EH-SVC-03": { setting: l("Çağrı merkezi masası", "Call center desk"), environment: "health", anchors: [[19,59],[51,38],[82,60],[9,19],[68,17],[93,82]] },
  "EH-SVC-04": { setting: l("Laboratuvar numune bankosu", "Laboratory sample counter"), environment: "health", anchors: [[21,59],[52,36],[80,59],[9,20],[70,17],[94,80]] },
  "EH-SVC-05": { setting: l("Evde bakım ziyareti", "Home care visit"), environment: "health", anchors: [[19,59],[53,38],[81,60],[9,20],[69,17],[93,80]] },
  "EH-SYS-01": { setting: l("Ödeme sistemi kontrol odası", "Payment system control room"), environment: "digital", anchors: [[19,58],[50,38],[81,59],[9,19],[68,17],[93,80]] },
  "EH-SYS-02": { setting: l("Hesap güvenliği ekranı", "Account security screen"), environment: "digital", anchors: [[20,57],[52,36],[82,60],[9,18],[70,16],[94,82]] },
  "EH-SYS-03": { setting: l("Veri aktarım panosu", "Data transfer dashboard"), environment: "digital", anchors: [[19,60],[51,37],[80,57],[9,20],[69,17],[93,81]] },
  "EH-SYS-04": { setting: l("Çevrim içi başvuru adımı", "Online application step"), environment: "digital", anchors: [[20,58],[50,38],[82,60],[9,19],[70,17],[94,82]] },
  "EH-SYS-05": { setting: l("Stok eşitleme ekranı", "Inventory sync screen"), environment: "digital", anchors: [[19,60],[53,36],[81,59],[9,18],[70,17],[94,81]] },
  "EH-ADM-01": { setting: l("Mağaza ödeme kasası", "Store checkout"), environment: "store", anchors: [[19,60],[51,38],[81,58],[9,20],[69,17],[93,80]] },
  "EH-ADM-02": { setting: l("Çevrim içi sipariş hazırlama masası", "Online order packing desk"), environment: "store", anchors: [[20,58],[52,36],[82,59],[9,20],[69,17],[94,81]] },
  "EH-ADM-03": { setting: l("Mağaza danışma noktası", "Store help desk"), environment: "store", anchors: [[19,59],[50,38],[81,58],[9,19],[69,17],[93,81]] },
  "EH-ADM-04": { setting: l("Sipariş teslim rafı", "Order pickup shelf"), environment: "store", anchors: [[20,59],[52,38],[82,59],[9,20],[70,17],[94,80]] },
  "EH-ADM-05": { setting: l("Ürün destek kuyruğu", "Product support queue"), environment: "store", anchors: [[19,58],[51,37],[81,59],[9,19],[69,17],[93,80]] },
};

const esc = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
const short = (value: string, max = 28) => value.length > max ? `${value.slice(0, max - 1)}…` : value;

function environmentSvg(kind: HuntSceneSpec["environment"]) {
  if (kind === "factory") return `<path d="M0 318h960v102H0z" fill="#c8d5d1"/><path d="M0 321h960" stroke="#8fa49c" stroke-width="8"/><path d="M42 80h130v176H42zM752 66h154v193H752z" rx="9" fill="#cbd9d5" stroke="#718b81" stroke-width="8"/><path d="M65 105h83v86H65zM774 91h109v75H774z" fill="#d9e8e7"/><path d="M70 320h821" stroke="#566f66" stroke-width="30"/><path d="M82 321h795" stroke="#e8c36b" stroke-width="4" stroke-dasharray="18 13"/><path d="M230 295V175h92v120M604 293V151h91v142" fill="#a8bbb4" stroke="#59746a" stroke-width="9"/><circle cx="278" cy="272" r="23" fill="#5a7369"/><circle cx="649" cy="272" r="23" fill="#5a7369"/>`;
  if (kind === "warehouse") return `<path d="M0 318h960v102H0z" fill="#c9d4cf"/><path d="M0 321h960" stroke="#82988f" stroke-width="8"/><path d="M36 75h180v225H36zM739 75h180v225H739z" fill="#a9bdb5" stroke="#5b756a" stroke-width="8"/><path d="M47 126h158M47 190h158M47 255h158M750 126h158M750 190h158M750 255h158" stroke="#698579" stroke-width="8"/><path d="M63 90h53v32H63zM128 90h60v32h-60zM758 155h65v32h-65zM831 155h63v32h-63z" fill="#d7aa73" stroke="#846548" stroke-width="4"/><path d="M258 302h430" stroke="#657b72" stroke-width="16"/><path d="M304 286h68v-82h-68zM389 286h68v-116h-68zM474 286h68v-99h-68z" fill="#d4b58a" stroke="#8b704c" stroke-width="6"/>`;
  if (kind === "health") return `<path d="M0 318h960v102H0z" fill="#cedbd7"/><path d="M0 321h960" stroke="#97aca5" stroke-width="8"/><path d="M42 74h205v225H42zM713 62h205v237H713z" rx="12" fill="#eff5f1" stroke="#9aafa7" stroke-width="8"/><path d="M62 101h166v118H62zM735 88h160v94H735z" fill="#d8e9e8"/><path d="M282 286h360v18H282zM312 208h282v78H312z" fill="#b5c8c0" stroke="#728b81" stroke-width="7"/><path d="M92 268h116M750 247h125" stroke="#80a195" stroke-width="8"/><circle cx="152" cy="246" r="21" fill="#fff" stroke="#7fa398" stroke-width="5"/><path d="M152 234v24M140 246h24" stroke="#75a18f" stroke-width="5"/>`;
  if (kind === "digital") return `<path d="M0 318h960v102H0z" fill="#c7d5da"/><path d="M0 321h960" stroke="#829aa1" stroke-width="8"/><path d="M50 63h258v228H50zM650 63h260v228H650z" rx="13" fill="#233f4c" stroke="#79959c" stroke-width="8"/><path d="M68 84h222v174H68zM669 84h220v174H669z" fill="#d8e8e7"/><path d="M89 113h90M89 135h161M89 158h127M689 109h86M689 132h165M689 154h108" stroke="#80a497" stroke-width="8" stroke-linecap="round"/><path d="M94 232l38-32 36 13 35-53 38 22" fill="none" stroke="#4b9b7e" stroke-width="8"/><path d="M392 285h177M438 257h85v28h-85z" fill="#81999b" stroke="#526e71" stroke-width="6"/>`;
  if (kind === "store") return `<path d="M0 318h960v102H0z" fill="#d7d3c6"/><path d="M0 321h960" stroke="#a09a8a" stroke-width="8"/><path d="M39 82h162v215H39zM759 82h162v215H759z" fill="#f3eee0" stroke="#948b78" stroke-width="8"/><path d="M53 130h134M53 192h134M773 130h134M773 192h134" stroke="#b3a88f" stroke-width="8"/><path d="M63 94h46v31H63zM117 94h58v31h-58zM783 155h52v31h-52zM844 155h52v31h-52z" fill="#83a18f"/><path d="M263 286h426v17H263zM297 205h352v81H297z" fill="#b9b29f" stroke="#807966" stroke-width="7"/><path d="M324 226h98v40h-98zM449 226h73v40h-73zM548 226h76v40h-76z" fill="#f7f3e9" stroke="#a59b86" stroke-width="4"/>`;
  return `<path d="M0 318h960v102H0z" fill="#cdd8d3"/><path d="M0 321h960" stroke="#879c92" stroke-width="8"/><path d="M48 70h864v230H48z" rx="12" fill="#e8efeb" stroke="#8ba198" stroke-width="8"/><path d="M77 97h250v162H77zM359 97h250v162H359zM641 97h242v162H641z" fill="#d3e1db" stroke="#9cb2a7" stroke-width="5"/><path d="M98 122h207M380 122h207M663 122h198" stroke="#87a293" stroke-width="8"/><path d="M100 157h150M382 157h170M663 157h105" stroke="#a5b8ae" stroke-width="7"/>`;
}

function caseLandmarkSvg(questionId: string) {
  const caseNo = Number(questionId.slice(-2));
  const accent = caseAccents[questionId];
  if (!accent) return null;
  const group = caseNo % 5;
  const art = [
    `<rect x="-58" y="-27" width="43" height="45" rx="4" fill="${accent}" stroke="#536e61" stroke-width="4"/><rect x="15" y="-27" width="43" height="45" rx="4" fill="${accent}" stroke="#536e61" stroke-width="4"/><path d="M-58-2h43M15-2h43M-2-28v47m0-47 22-13m-22 13 24 13" fill="none" stroke="#58776a" stroke-width="6" stroke-linecap="round"/>`,
    `<rect x="-65" y="-31" width="91" height="60" rx="7" fill="#31504c" stroke="#657f72" stroke-width="4"/><rect x="-53" y="-20" width="67" height="38" fill="#e4eee7"/><path d="M-43-10H7M-43 1H0M32-20c27 0 15 24 37 24v23" fill="none" stroke="${accent}" stroke-width="6" stroke-linecap="round"/>`,
    `<path d="M-68 22h136M-39-30v51m0-51 22 17m-22-17-22 17" fill="none" stroke="#657e71" stroke-width="6" stroke-linecap="round"/><path d="M-10-19l8-13m10 15 11-11m4 20 12-3" stroke="${accent}" stroke-width="5" stroke-linecap="round"/><rect x="36" y="-25" width="33" height="44" rx="4" fill="#e8eee6" stroke="#728a7c" stroke-width="4"/>`,
    `<rect x="-66" y="-30" width="60" height="55" rx="5" fill="#304f50" stroke="#6c8881" stroke-width="4"/><path d="M-55-17h38M-55-5h27M-55 8h30" stroke="#dceae2" stroke-width="4"/><rect x="17" y="-26" width="51" height="48" rx="5" fill="${accent}" stroke="#617b6d" stroke-width="4"/><circle cx="42" cy="-2" r="11" fill="#f2edda"/>`,
    `<path d="M-69 22h138" stroke="#637c70" stroke-width="9"/><rect x="-60" y="-29" width="51" height="50" rx="4" fill="#f1eee1" stroke="#879284" stroke-width="4"/><path d="M-49-15h29M-49-3h29M-49 9h16" stroke="${accent}" stroke-width="4"/><rect x="17" y="-25" width="50" height="44" rx="4" fill="${accent}" stroke="#687d70" stroke-width="4"/><path d="M26-10h31M26 2h23" stroke="#f5f0df" stroke-width="4"/>`,
  ][group];
  return `<g data-hunt-case="${questionId}" transform="translate(480 276)">${art}</g>`;
}

function objectSvg(index: number, faulty: boolean, label: string, state: string, environment: HuntSceneSpec["environment"]) {
  const color = index < 3 ? "#f4f7f2" : "#e7ede7";
  const body = index === 0 && environment === "store"
    ? `<rect x="-54" y="-37" width="108" height="69" rx="7" fill="#e7dfcc" stroke="#85775c" stroke-width="5"/><path d="M-36 20h72M-28-18h56" stroke="#9e9072" stroke-width="5"/><rect x="-12" y="-25" width="24" height="18" rx="3" fill="#fff" stroke="#567a68" stroke-width="4"/><path d="M-7-21v10M-1-21v10M5-21v10" stroke="#294e3d" stroke-width="2"/><path d="M-35 44h70" stroke="#526f64" stroke-width="7"/>`
    : index === 1 && environment === "store"
      ? `<path d="M-53-37h106v72H-53z" fill="#b99a68" stroke="#715d3e" stroke-width="5"/><path d="M-43-17h86M-43 5h86" stroke="#e7d6b2" stroke-width="5"/><rect x="-37" y="-31" width="31" height="13" fill="#e3bb80"/><rect x="8" y="-31" width="30" height="13" fill="#86ab91"/><rect x="-24" y="-11" width="48" height="14" fill="#e7d8b5"/><path d="M-38 43h76" stroke="#526f64" stroke-width="7"/>`
    : index === 2 && environment === "store"
      ? `<rect x="-55" y="-40" width="110" height="78" rx="8" fill="#203f48" stroke="#476b64" stroke-width="5"/><rect x="-45" y="-30" width="90" height="56" rx="4" fill="#f4f6ed"/><path d="M-35-16h47M-35-3h61M-35 10h35" stroke="#6c9b7d" stroke-width="5" stroke-linecap="round"/><rect x="14" y="-20" width="18" height="18" rx="3" fill="#e7ca84"/><path d="M-22 48h44" stroke="#526f64" stroke-width="7"/>`
    : index === 0 && environment === "warehouse"
      ? `<path d="M-52-22h104v54h-104z" fill="#c79c66" stroke="#765a38" stroke-width="5"/><path d="M-52-5h104M0-22v54" stroke="#987349" stroke-width="4"/><path d="M-58 42h116" stroke="#526f64" stroke-width="7"/>`
    : index === 1 && environment === "warehouse"
      ? `<path d="M-48-43h96v79h-96z" fill="#789283" stroke="#456354" stroke-width="5"/><path d="M-42-17h84M-42 8h84" stroke="#e1e8df" stroke-width="5"/><rect x="-33" y="-36" width="27" height="16" fill="#d2ad7c"/><rect x="9" y="-36" width="25" height="16" fill="#d2ad7c"/><rect x="-24" y="-10" width="48" height="15" fill="#d2ad7c"/><path d="M-39 43h78" stroke="#526f64" stroke-width="7"/>`
    : index === 2 && environment === "warehouse"
      ? `<rect x="-52" y="-39" width="104" height="72" rx="8" fill="#e9eee8" stroke="#607c6d" stroke-width="5"/><rect x="-40" y="-27" width="80" height="47" fill="#d8e8df"/><path d="M-31-15h31M-31-4h59M-31 8h42" stroke="#618971" stroke-width="5" stroke-linecap="round"/><path d="M-22 44h44" stroke="#526f64" stroke-width="7"/>`
    : index === 0 && environment === "health"
      ? `<path d="M-53 10h106v23h-106z" fill="#e5ece8" stroke="#658b7e" stroke-width="5"/><path d="M-39 10v-32h72v32M-31-20h58" fill="#fff" stroke="#658b7e" stroke-width="5"/><circle cx="-34" cy="43" r="8" fill="#557669"/><circle cx="35" cy="43" r="8" fill="#557669"/><path d="M0-10v28M-14 4h28" stroke="#6eaa91" stroke-width="6"/>`
    : index === 1 && environment === "health"
      ? `<rect x="-49" y="-42" width="98" height="79" rx="9" fill="#f9fcfa" stroke="#618579" stroke-width="5"/><rect x="-39" y="-31" width="78" height="54" rx="5" fill="#d9ece4"/><path d="M-32-3h16l9-15 11 29 10-14h17" fill="none" stroke="${faulty ? "#c65f48" : "#438b70"}" stroke-width="5"/><path d="M-24 47h48" stroke="#526f64" stroke-width="7"/>`
    : index === 2 && environment === "health"
      ? `<rect x="-54" y="-39" width="108" height="73" rx="7" fill="#eaf3ed" stroke="#668578" stroke-width="5"/><path d="M-35-21h70M-35-5h57M-35 12h64" stroke="#85a997" stroke-width="5" stroke-linecap="round"/><circle cx="34" cy="-21" r="8" fill="#e0a854"/><path d="M-23 45h46" stroke="#526f64" stroke-width="7"/>`
    : index === 0 && environment === "digital"
      ? `<rect x="-55" y="-41" width="110" height="77" rx="8" fill="#243f4b" stroke="#789399" stroke-width="5"/><rect x="-45" y="-31" width="90" height="54" fill="#dcebe5"/><path d="M-34-15h48M-34-3h68M-34 10h39" stroke="#5e947a" stroke-width="5" stroke-linecap="round"/><path d="M-23 46h46" stroke="#526f64" stroke-width="7"/>`
    : index === 1 && environment === "digital"
      ? `<rect x="-48" y="-42" width="96" height="78" rx="9" fill="#274650" stroke="#7b9699" stroke-width="5"/><rect x="-38" y="-31" width="76" height="55" fill="#e2ede6"/><path d="M0-25v33M-18-7h36" stroke="#55896e" stroke-width="6"/><circle cy="-7" r="7" fill="#f1c369"/><path d="M-22 46h44" stroke="#526f64" stroke-width="7"/>`
    : index === 2 && environment === "digital"
      ? `<rect x="-54" y="-39" width="108" height="72" rx="7" fill="#233e49" stroke="#789399" stroke-width="5"/><rect x="-44" y="-29" width="88" height="50" fill="#e1ece7"/><path d="M-32 8l17-15 16 7 16-19 15 10" fill="none" stroke="#4c9677" stroke-width="5"/><path d="M-22 45h44" stroke="#526f64" stroke-width="7"/>`
    : index === 0
    ? `<rect x="-52" y="-37" width="104" height="69" rx="9" fill="#6c8b7e" stroke="#304f44" stroke-width="5"/><circle cx="-21" cy="-2" r="15" fill="#d8e2db" stroke="#36594b" stroke-width="5"/><circle cx="22" cy="-2" r="15" fill="#d8e2db" stroke="#36594b" stroke-width="5"/><path d="M-45 42h91" stroke="#415f53" stroke-width="7"/>`
    : index === 1
      ? `<rect x="-47" y="-42" width="94" height="76" rx="10" fill="#e4ebe7" stroke="#526f64" stroke-width="5"/><path d="M0 4l-23-20M0 4l25-20M0 4v-30" stroke="#658879" stroke-width="6" stroke-linecap="round"/><circle cx="0" cy="4" r="7" fill="#355a4a"/><path d="M-23 44h46" stroke="#526f64" stroke-width="7"/>`
      : index === 2
        ? `<rect x="-58" y="-41" width="116" height="79" rx="9" fill="#213f48" stroke="#466a68" stroke-width="5"/><rect x="-48" y="-31" width="96" height="55" rx="4" fill="#e5f0e8"/><path d="M-37-17h41M-37-5h71M-37 7h49" stroke="${faulty ? "#816d60" : "#85a68f"}" stroke-width="6" stroke-linecap="round"/><path d="M-21 49h42" stroke="#526f64" stroke-width="7"/>`
        : index === 3
          ? `<circle r="36" fill="#f4f0df" stroke="#7a806e" stroke-width="6"/><path d="M0 0v-22M0 0l18 11" stroke="#475c4f" stroke-width="5" stroke-linecap="round"/><circle r="5" fill="#475c4f"/>`
          : index === 4
            ? `<path d="M-48-30h96v62h-96z" fill="#dbe6df" stroke="#718b7c" stroke-width="5"/><path d="M-31-13h62M-31 0h42M-31 13h56" stroke="#8aa393" stroke-width="4" stroke-linecap="round"/>`
            : `<path d="M-42-32h84v65h-84z" fill="#d2b68e" stroke="#876e4d" stroke-width="5"/><path d="M-42-8h84M0-32v65" stroke="#9c805b" stroke-width="4"/><path d="M-29-20h15M12 6h18" stroke="#efdfc4" stroke-width="4"/>`;
  const caption = esc(short(label, 25));
  const observation = esc(short(state, 31));
  return `<g><rect x="-75" y="-70" width="150" height="132" rx="12" fill="${color}" fill-opacity=".96" stroke="#b5c8bc" stroke-width="3"/>${body}<text x="0" y="79" text-anchor="middle" font-size="13" font-weight="700" fill="#27483b">${caption}</text><text x="0" y="97" text-anchor="middle" font-size="10" fill="#567064">${observation}</text></g>`;
}

export function getHuntSceneSpec(questionId: string) {
  return huntSceneRegistry[questionId] ?? null;
}

export function renderHuntSceneSvg(scenario: HuntScenario, faulty: boolean, locale: "tr" | "en") {
  const spec = getHuntSceneSpec(scenario.id);
  if (!spec) throw new Error(`Missing Hata Avı scene mapping: ${scenario.id}`);
  const nodes = scenario.objects.map((object, index) => {
    const [x, y] = spec.anchors[index];
    const state = faulty ? object.faultyState[locale] : object.normalState[locale];
    return `<g transform="translate(${x * 9.6} ${y * 4.2})">${objectSvg(index, faulty, object.label[locale], state, spec.environment)}</g>`;
  }).join("");
  const title = esc(faulty ? scenario.title[locale] : (locale === "tr" ? "Karşılaştırma referansı" : "Comparison reference"));
  const setting = esc(spec.setting[locale]);
  const landmark = caseLandmarkSvg(scenario.id);
  if (!landmark) throw new Error(`Missing Hata Avı case illustration: ${scenario.id}`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 420" role="img" aria-label="${title}" preserveAspectRatio="xMidYMid meet"><defs><linearGradient id="sky-${scenario.id}-${faulty ? "b" : "n"}" x2="0" y2="1"><stop stop-color="#e8f0eb"/><stop offset="1" stop-color="#c9d8d0"/></linearGradient></defs><rect width="960" height="420" fill="url(#sky-${scenario.id}-${faulty ? "b" : "n"})"/>${environmentSvg(spec.environment)}<path d="M18 18h924v34H18z" rx="8" fill="#183d34" fill-opacity=".9"/><text x="34" y="41" font-size="16" font-weight="800" fill="#fff">${setting.toLocaleUpperCase(locale)}</text><text x="926" y="41" text-anchor="end" font-size="12" fill="#e1eee5">${faulty ? (locale === "tr" ? "CANLI AKIŞ" : "LIVE FLOW") : (locale === "tr" ? "REFERANS AKIŞ" : "REFERENCE FLOW")}</text>${landmark}${nodes}</svg>`;
}

export function huntSceneSignature(questionId: string) {
  const spec = getHuntSceneSpec(questionId);
  return spec ? `${spec.setting.tr}|${spec.environment}|${spec.anchors.map(([x, y]) => `${x},${y}`).join(";")}` : "";
}
