export type Week9Locale = "tr" | "en";
export type ForestCategory = "ecology" | "management" | "renewal" | "industry" | "community";
export type CriterionCategory = "relevance" | "coverage" | "measurability" | "duplication" | "minimality";
export type Week9Question = {
  id: string;
  category: ForestCategory | CriterionCategory;
  prompt: Record<Week9Locale, string>;
  answer: string;
  explanation: Record<Week9Locale, string>;
  assumption?: Record<Week9Locale, string>;
  start?: string;
  target?: string;
  purpose?: Record<Week9Locale, string>;
  context?: Record<Week9Locale, string>;
  existing?: Record<Week9Locale, string>;
  candidate?: Record<Week9Locale, string>;
};

// Marks the adjacent Turkish/English row fields as localized content for the
// repository's source-level translation audit.
function question<T extends readonly unknown[]>(...values: T): T { return values; }

export const forestNodes = [
  { id: "insects", label: { tr: "Zararlı böcekler", en: "Pest insects" }, emoji: "🐛" },
  { id: "health", label: { tr: "Orman sağlığı", en: "Forest health" }, emoji: "🌲" },
  { id: "nursery", label: { tr: "Fidan dikimi", en: "Seedling renewal" }, emoji: "🌱" },
  { id: "harvest", label: { tr: "Kesim planı", en: "Harvest plan" }, emoji: "🪓" },
  { id: "industry", label: { tr: "Ağaç endüstrisi", en: "Timber industry" }, emoji: "🪵" },
  { id: "economy", label: { tr: "Bölge ekonomisi", en: "Regional economy" }, emoji: "🏘️" },
  { id: "community", label: { tr: "Yerel toplum", en: "Local community" }, emoji: "👥" },
] as const;

const forestRows: Array<[string, ForestCategory, string, string, string, string, string]> = [
  question("ec01","ecology","Zararlı böcek sayısı arttı. Bundan sonra doğrudan etkilenmesi beklenen alt sistem hangisi?","health","Açık senaryo varsayımı: artan zararlı yoğunluğu ağaçların sağlığını etkiler.","Pest insect counts rose. Which subsystem is expected to be directly affected next?","Teaching assumption: higher pest pressure affects tree health."),
  question("ec02","ecology","Zararlı böceklerin beslenme etkinliği arttı. Sıradaki doğrudan etkilenen alt sistem hangisi?","health","Bu senaryo, böcek etkinliğinin ağaç sağlığına doğrudan etkisini izler.","Pest feeding activity increased. Which subsystem is directly affected next?","This scenario traces the direct effect of pest activity on tree health."),
  question("ec03","ecology","Zararlı türün ormandaki yayılımı hızlandı. Sonraki doğrudan etkilenen alt sistem hangisi?","health","Öğretim varsayımı: yayılım, ağaç sağlığındaki hasarı artırır.","A pest species is spreading faster through the forest. Which subsystem is directly affected next?","Teaching assumption: spread increases damage to tree health."),
  question("ec04","ecology","Zararlı böcek kaynaklı yaprak kaybı artıyor. Sonraki doğrudan etkilenen alt sistem hangisi?","health","Yaprak kaybı orman sağlığındaki değişim olarak ele alınır.","Pest-related leaf loss is increasing. Which subsystem is directly affected next?","Leaf loss is treated as a change in forest health."),
  question("ec05","ecology","Zararlı böcek larvaları ağaç gövdelerine zarar veriyor. Sonraki doğrudan etkilenen alt sistem hangisi?","health","Açık varsayım: gövde zararı orman sağlığını değiştirir.","Pest larvae are damaging tree trunks. Which subsystem is directly affected next?","Teaching assumption: trunk damage changes forest health."),
  question("mg01","management","Koruma kararıyla belirli parselde kesim izni kaldırıldı. Hammadde planlamasında ilk etkilenen?","harvest","İzin değişikliği doğrudan kesim planını değiştirir.","A protection decision removes a parcel’s harvest permit. What changes first in supply planning?","A permit change directly affects the harvest plan."),
  question("mg02","management","Yönetim, hastalıklı alanın kesim sırasını öne alıyor. İlk değişen alt sistem?","harvest","Sıralama kararı kesim planına aittir.","Management moves an affected area earlier in the harvest sequence. Which subsystem changes first?","The sequencing decision belongs to the harvest plan."),
  question("mg03","management","Yeni koruma sınırı kesilebilir alanı küçültüyor. İlk etkilenen alt sistem?","harvest","Alan sınırı kesim planının kapsamını daraltır.","A new protection boundary shrinks the harvestable area. Which subsystem changes first?","The boundary changes the harvest plan’s scope."),
  question("mg04","management","Yıllık kesim kotası aşağı çekildi. Hammadde planlamasında ilk etkilenen?","harvest","Kota doğrudan kesim planının miktarını belirler.","The annual harvest quota is reduced. What changes first in raw-material planning?","The quota directly sets the harvest plan’s volume."),
  question("mg05","management","Yangın riski nedeniyle kesim takvimi ertelendi. İlk değişen alt sistem?","harvest","Takvim değişikliği kesim planında gerçekleşir.","Harvest is postponed because of fire risk. Which subsystem changes first?","A schedule change occurs in the harvest plan."),
  question("rn01","renewal","Hasarlı alanın yeniden ağaçlandırılması için yeni fidanlar sahaya getiriliyor. İlk etkilenen?","nursery","Soru yenileme girdisini soruyor; fidan dikimi alt sistemi değişir.","New seedlings are brought in to reforest damaged land. What changes first?","The scenario asks about the renewal input: seedling planting."),
  question("rn02","renewal","Fidan üretim kapasitesi artırılıyor. İlk değişen alt sistem?","nursery","Üretim kapasitesi fidan dikimi ve tedarik alt sistemine aittir.","Seedling production capacity is increased. Which subsystem changes first?","Production capacity belongs to seedling supply and renewal."),
  question("rn03","renewal","Kuraklığa dayanıklı fidan türleri yenileme programına alındı. İlk etkilenen?","nursery","Programın doğrudan konusu fidan seçimi ve dikimidir.","Drought-resistant seedlings enter a renewal program. What changes first?","The program directly changes seedling selection and planting."),
  question("rn04","renewal","Dikim ekipleri için fidan teslimatı bir ay gecikiyor. İlk değişen alt sistem?","nursery","Teslimat gecikmesi yenileme faaliyetini doğrudan aksatır.","Seedling delivery to planting crews is delayed by a month. Which subsystem changes first?","The delay directly affects renewal operations."),
  question("rn05","renewal","Yeni dikilen fidanların saha bakım sıklığı artırılıyor. İlk etkilenen?","nursery","Bakım müdahalesi fidan dikimi/yenileme alt sisteminde yapılır.","Care frequency for newly planted seedlings is increased. Which subsystem changes first?","The intervention occurs in seedling renewal."),
  question("in01","industry","Kesim kotası değişince kereste fabrikasının hammadde teslim planı güncelleniyor. İlk etkilenen?","industry","Teslim planı ağaç endüstrisinin hammadde planlamasıdır.","A quota change updates a sawmill’s raw-material delivery plan. Which subsystem changes first?","The delivery plan belongs to timber-industry supply planning."),
  question("in02","industry","Kereste hattında işleme kapasitesi düşürüldü. İlk etkilenen alt sistem?","industry","İşleme kapasitesi endüstriyel üretim alt sistemindedir.","Processing capacity on a timber line is reduced. Which subsystem changes first?","Processing capacity belongs to the industry subsystem."),
  question("in03","industry","Ağaç ürünleri fabrikası bakım nedeniyle bir hafta kapalı. İlk değişen alt sistem?","industry","Fabrika faaliyeti ağaç endüstrisinde gerçekleşir.","A wood-products plant closes for maintenance for a week. Which subsystem changes first?","Plant operations belong to the timber industry."),
  question("in04","industry","Sertifikalı kereste talebi için üretim hattı yeniden ayarlandı. İlk etkilenen?","industry","Üretim hattı ayarı endüstri alt sistemini değiştirir.","A production line is reconfigured for certified timber demand. Which subsystem changes first?","The line configuration changes the industry subsystem."),
  question("in05","industry","Bir fabrikanın vardiya sayısı azaltıldı. İlk etkilenen alt sistem?","industry","Vardiya kararı doğrudan fabrika üretiminde uygulanır.","A plant reduces the number of shifts. Which subsystem changes first?","A shift decision is implemented in the industry subsystem."),
  question("cm01","community","Ağaç endüstrisindeki iş kayıpları yerel hane gelirlerini düşürüyor. İlk etkilenen?","economy","Hane gelirindeki değişim bölge ekonomisi alt sistemindedir.","Timber-industry job losses reduce local household income. Which subsystem changes first?","Household income is part of the regional economy."),
  question("cm02","community","Bölge ekonomisindeki gelir daralması, ailelerin taşınma kararını etkiliyor. Sonraki doğrudan etkilenen alt sistem hangisi?","community","Taşınma kararı ve nüfus değişimi yerel toplumu etkiler.","Shrinking regional income affects families’ decision to move. Which subsystem is directly affected next?","Migration and population change affect the local community."),
  question("cm03","community","Ormancılık programı, yerel halkın karar toplantılarına katılımını artırıyor. Sıradaki doğrudan etkilenen alt sistem hangisi?","community","Katılım, yerel toplum alt sisteminin özelliğidir.","A forestry program increases local participation in decision meetings. Which subsystem is directly affected next?","Participation is a feature of the local community."),
  question("cm04","community","Bölgesel iş olanakları arttı ve gençlerin göç eğilimi azaldı. Sonraki doğrudan etkilenen alt sistem hangisi?","community","Göç eğilimi toplumsal davranış düzeyinde değişir.","Regional job opportunities increased and youth migration intention fell. Which subsystem is directly affected next?","Migration intention is a community-level behavior."),
  question("cm05","community","Ormancılık yönetimi ormana erişimi değiştirdi. Gündelik rotaları düzenleyecek alt sistem hangisi?","community","Gündelik yaşam ve kullanım biçimi yerel topluma aittir.","Forest management changed access to the forest. Which subsystem adjusts daily routes?","Daily life and use patterns belong to the local community."),
];

export const forestQuestions: Week9Question[] = forestRows.map(([id, category, tr, target, whyTr, en, whyEn]) => ({
  id, category, prompt: { tr, en }, answer: target,
  explanation: { tr: whyTr, en: whyEn },
  start: id.startsWith("ec") ? "insects" : id.startsWith("mg") ? "health" : id.startsWith("rn") ? "health" : id.startsWith("in") ? "harvest" : id === "cm01" ? "industry" : id === "cm03" || id === "cm05" ? "harvest" : "economy",
  target,
  assumption: { tr: "Öğretim senaryosu varsayımı: yalnızca soruda belirtilen ilk doğrudan etki izlenir; ağ, evrensel bir nedensellik iddiası değildir.", en: "Teaching-scenario assumption: trace only the first direct effect stated; this network is not a universal causal claim." },
}));

type CriterionRow = [string, CriterionCategory, boolean, string, string, string, string, string?, string?, string?];
const criterionRows: CriterionRow[] = [
  question("cr01","relevance",true,"Kampüsün tüm servis duraklarında ortalama bekleme süresini düşürmek","Genel performans için tek gösterge seçiliyor.","Tüm duraklarda ağırlıklı ortalama bekleme süresi (dk).","Kapsam ve dakika birimi açıkça tanımlıdır.","Reduce average waiting time at every campus shuttle stop","Choose one indicator for overall performance.","Weighted average waiting time (min) across all stops."),
  question("cr02","coverage",false,"Kampüsün tüm servis duraklarında ortalama bekleme süresini düşürmek","Genel performans için tek gösterge seçiliyor.","Yalnızca ana kapı durağının bekleme süresi (dk).","Tek genel gösterge olarak diğer durakları kapsamaz.","Reduce average wait at all campus shuttle stops","Choose one overall indicator.","Waiting time (min) at the main-gate stop only."),
  question("cr03","measurability",true,"İki aracın güvenliğini aynı standartla kıyaslamak","Aynı test prosedürü ve araç sınıfı kullanılıyor.","Aynı standart çarpışma testinden alınan güvenlik puanı (0–5).","Prosedür, ölçek ve karşılaştırma koşulu sabittir.","Compare two vehicles’ safety using the same standard","Use the same test procedure and vehicle class.","Safety score (0–5) from the same standardized crash test."),
  question("cr04","measurability",false,"İki aracın konforunu karşılaştırmak","Ölçüm ölçeği ve soru formu tanımlı olmalı.","Sürücünün 'bana göre çok rahat' yargısı.","Ölçüm tanımı ve ortak ölçek yoktur.","Compare comfort in two vehicles","A shared scale and survey must be defined.","Driver’s judgment: ‘very comfortable to me’."),
  question("cr05","duplication",false,"Beş yıllık toplam sahip olma maliyetini karşılaştırmak","Mevcut: İlk yatırım + bakım + enerji (5 yıl, TL).","Aynı üç giderin beş yıllık TL toplamı.","Aday mevcut ölçütün aynısını tekrarlar.","Compare five-year total cost of ownership","Existing: purchase + maintenance + energy (5 years, TL).","The same three costs summed in TL over five years."),
  question("cr06","relevance",true,"Kampüs servislerinin dakikliğini artırmak","Raporlama dönemi bir akademik dönem.","Dönem boyunca zamanında varış oranı (%).","Dakiklik amacıyla doğrudan ilişkili ve oran olarak ölçülebilir.","Improve campus shuttle punctuality","Reporting period is one academic term.","On-time arrival rate (%) over the term."),
  question("cr07","coverage",false,"Hastanenin tüm polikliniklerinde bekleme süresini azaltmak","Tek bir genel gösterge seçilecek.","Yalnızca kardiyoloji polikliniğinin ortalama bekleme süresi (dk).","Tek gösterge olarak diğer poliklinikleri temsil etmez.","Reduce waiting across all hospital clinics","Choose one overall indicator.","Average wait (min) in cardiology only."),
  question("cr08","measurability",true,"Dağıtım merkezinde sipariş doğruluğunu artırmak","Hata, yanlış/eksik kalem olarak sayılıyor.","Hatasız sipariş yüzdesi; aylık hatasız sipariş / tüm sipariş × 100.","Payda, dönem ve hesaplama kuralı tanımlıdır.","Improve order accuracy at a distribution center","An error means a wrong or missing item.","Monthly error-free orders / all orders × 100."),
  question("cr09","duplication",false,"Üretim hattında enerji kullanımını azaltmak","Mevcut: Ürün başına elektrik tüketimi (kWh/adet).","Ürün başına elektrik tüketimi (kWh/adet).","Aday mevcut ölçütün aynısıdır.","Reduce energy use on a production line","Existing: electricity per unit (kWh/unit).","Electricity per unit (kWh/unit)."),
  question("cr10","minimality",true,"Kampüs ulaşım seçeneğini maliyet ve erişilebilirlikle kıyaslamak","Her aday tek, ayrı boyutu ölçer.","Bilet fiyatı (TL/tek yön).","Karar için ayrı bir maliyet boyutunu tek ölçüyle temsil eder.","Compare campus travel options by cost and accessibility","Each candidate measures one distinct dimension.","One-way ticket price (TL)."),
  question("cr11","relevance",false,"Üretim hattındaki kusur oranını düşürmek","Kalite performansı ölçülüyor.","Çalışanların öğle yemeği memnuniyet puanı (1–5).","Ölçüt tanımlı olsa da kusur oranı amacına uygun değildir.","Reduce defect rate on a production line","Quality performance is being measured.","Employee lunch satisfaction (1–5)."),
  question("cr12","coverage",true,"Lojistik ağındaki genel teslimat başarısını ölçmek","Tek gösterge tüm bölgeleri kapsamalı.","Tüm bölgelerde hacimle ağırlıklandırılmış zamanında teslim oranı (%).","Tanımlı ağırlıklandırmayla ağın tamamını kapsar.","Measure overall delivery success across a logistics network","One indicator must cover every region.","Volume-weighted on-time delivery rate (%) across all regions."),
  question("cr13","measurability",false,"Sağlık hizmetinde erişim eşitliğini izlemek","Kurumlar arası ortak tanım kullanılmalı.","Hizmete erişimin iyi olması.","İyi ifadesinin ölçüm birimi, eşik değeri ve dönemi yoktur.","Monitor equity of access to healthcare","Use a shared definition across providers.","Having good access to care."),
  question("cr14","duplication",false,"Beş yıllık bakım maliyetini karşılaştırmak","Mevcut: Yıllık bakım giderlerinin 5 yıllık TL toplamı.","Beş yıllık toplam bakım harcaması (TL).","Aday, mevcut 5 yıllık toplamla aynı bilgiyi verir.","Compare maintenance costs over five years","Existing: total maintenance expense in TL over five years.","Five-year total maintenance spending (TL)."),
  question("cr15","minimality",false,"İki enerji planının performansını kıyaslamak","Kapsam: kampüsün tüm binaları; enerji ve hizmet sürekliliği ayrı ölçülür.","Enerji tüketimi + bina yaşı + duvar rengi toplam puanı.","Duvar rengi amaca katkı sağlamayan gereksiz bir bileşendir.","Compare performance of two energy plans","Campus-wide scope; energy and service continuity are separate dimensions.","Composite score: energy use + building age + wall color."),
  question("cr16","relevance",true,"Üniversite kütüphanelerinde kaynak erişimini artırmak","Dönem boyunca kayıtlı talepler izleniyor.","Karşılanan kaynak talebi oranı (%).","Kaynak erişimi amacını doğrudan ölçer.","Increase access to resources in university libraries","Track recorded requests during the term.","Resource requests fulfilled (%)."),
  question("cr17","coverage",false,"Kampüsün tüm binalarında elektrik verimliliğini izlemek","Tek genel gösterge, tüm binaları kapsamalı.","Yalnızca mühendislik fakültesindeki kWh/m² değeri.","Tek genel gösterge olarak diğer binaları dışarıda bırakır.","Monitor electricity efficiency in every campus building","One overall indicator must cover every building.","kWh/m² in the engineering faculty only."),
  question("cr18","measurability",true,"Dağıtım seçeneklerinin hızını karşılaştırmak","Başlangıç ve bitiş zamanı aynı kayıt sisteminden alınır.","Sipariş onayından teslimata kadar geçen süre (saat).","Başlangıç olayı, bitiş olayı ve birim nettir.","Compare speed of distribution options","Start and end times use the same logging system.","Elapsed hours from order confirmation to delivery."),
  question("cr19","duplication",false,"Servis dakikliğini ölçmek","Mevcut: Zamanında varış oranı (%), akademik dönem.","Dönem içindeki zamanında seferlerin toplam seferlere oranı (%).","Aday aynı dönem ve tanımla aynı oranı yeniden ifade eder.","Measure shuttle punctuality","Existing: on-time arrival rate (%) per academic term.","On-time trips divided by all trips in the term (%)."),
  question("cr20","minimality",true,"Hastane hizmet kalitesini karar için yeterli biçimde izlemek","Bu göstergede hizmet kalitesi yalnızca tedavi sonrası 30 günlük plansız geri yatışla tanımlanmıştır.","Taburculuk sonrası 30 gün içinde plansız geri yatış oranı (%).","Belirtilen tek boyut için ölçüt yeterli ve yalın biçimdedir.","Monitor hospital service quality sufficiently for this decision","Here quality is defined only as unplanned readmission within 30 days.","Unplanned readmission within 30 days after discharge (%)."),
  question("cr21","relevance",false,"Kampüs servislerinde bekleme süresini azaltmak","Ulaşım hizmeti performansı değerlendiriliyor.","Kampüs peyzajındaki ağaç türü sayısı.","Ağaç türü sayısı bekleme süresi amacına bağlı değildir.","Reduce waiting time for campus shuttles","Assess transport-service performance.","Number of tree species in campus landscaping."),
  question("cr22","coverage",true,"Üretim sisteminin genel kalitesini tek göstergeyle izlemek","Kalite, tüm ürün ailelerinde hatasız ürün payı olarak tanımlanmıştır.","Tüm ürün ailelerinde üretilen hatasız birim / toplam birim (%).","Açık tanım ve kapsam tüm ürün ailelerini içerir.","Track overall production quality with one indicator","Quality means the share of defect-free output across all product families.","Defect-free units / total units (%) across all product families."),
  question("cr23","measurability",false,"Dağıtım güvenilirliğini karşılaştırmak","Aynı bölgeler ve aynı aylık dönem kullanılmalı.","Teslimatların genellikle zamanında olması.","Genellikle ifadesi ölçüm kuralı ve eşik içermez.","Compare delivery reliability","Use the same regions and monthly period.","Deliveries are usually on time."),
  question("cr24","duplication",false,"İki araç seçeneğinin enerji maliyetini kıyaslamak","Mevcut: 100 km başına elektrik maliyeti (TL/100 km).","100 km yolculuk için enerji gideri (TL/100 km).","Aday aynı birim ve kapsamla mevcut maliyeti yineler.","Compare energy cost of two vehicle options","Existing: electricity cost per 100 km (TL/100 km).","Energy expense for 100 km (TL/100 km)."),
  question("cr25","minimality",true,"Kampüs servis planını süre ve erişilebilirlikle iyileştirmek","Bu aday yalnızca bekleme süresi boyutunu izler; erişilebilirlik ayrı ölçüttür.","Tüm duraklarda ağırlıklı ortalama bekleme süresi (dk).","Ayrı bir boyut için yalın ve açık bir ölçüttür; gereksiz bileşen eklemez.","Improve shuttle planning by time and accessibility","This candidate measures wait time only; accessibility is separate.","Weighted average wait (min) across all stops."),
];

export const criterionQuestions: Week9Question[] = criterionRows.map(([id, category, accepted, purposeTr, contextTr, candidateTr, whyTr, purposeEn, contextEn, candidateEn]) => {
  const existingTr = contextTr.startsWith("Mevcut: ") ? contextTr.slice("Mevcut: ".length) : "";
  const existingEn = contextEn?.startsWith("Existing: ") ? contextEn.slice("Existing: ".length) : "";
  const genericContextTr = existingTr ? "Adayı aynı dönem ve kapsamda karşılaştır." : contextTr;
  const genericContextEn = existingTr ? "Compare candidates over the same period and scope." : contextEn || "Use the stated scope and assumptions.";
  return {
    id, category, answer: accepted ? "accept" : "reject",
    prompt: { tr: "Aday ölçütü değerlendir.", en: "Evaluate the candidate criterion." },
    explanation: { tr: whyTr, en: ["Purpose fits and the defined unit is clear.","As the only overall indicator, it omits the other stops.","The procedure, scale, and comparison conditions are fixed.","The measure has no defined procedure or shared scale.","The candidate repeats the existing criterion.","It directly measures the punctuality objective.","As one overall indicator, it does not represent other clinics.","The denominator, period, and calculation rule are defined.","The candidate is identical to the existing measure.","It represents a distinct cost dimension with one measure.","Even if defined, it does not fit the defect-rate objective.","The defined weighting covers the whole network.","‘Good’ has no unit, threshold, or measurement period.","It provides the same five-year total as the existing measure.","Wall color adds no information relevant to the objective.","It directly measures the resource-access objective.","As one overall indicator, it excludes other buildings.","The start event, end event, and unit are explicit.","It restates the same ratio for the same period.","It is sufficient and minimal for the single stated dimension.","Tree species count is unrelated to shuttle waiting time.","The clear definition covers every product family.","‘Usually’ provides no measurement rule or threshold.","The candidate repeats the same cost with the same scope and unit.","It is a clear, minimal measure for a distinct dimension."][Number(id.slice(2)) - 1] },
    purpose: { tr: purposeTr, en: purposeEn || "Evaluate the stated decision objective." },
    context: { tr: genericContextTr, en: genericContextEn },
    ...(existingTr ? { existing: { tr: existingTr, en: existingEn || "Current criterion for comparison." } } : {}),
    candidate: { tr: candidateTr, en: candidateEn || "Candidate criterion for the stated decision." },
  };
});

export const forestCategoryOrder: ForestCategory[] = ["ecology", "management", "renewal", "industry", "community"];
export const criterionCategoryOrder: CriterionCategory[] = ["relevance", "coverage", "measurability", "duplication", "minimality"];

export function week9Seed(sessionId: string, studentId: string, studentNumber: string, moduleId: 1 | 2, runNumber: number) {
  return `${sessionId}:${studentId}:${studentNumber}:9:${moduleId}:${runNumber}`;
}

export function chooseWeek9Questions(pool: Week9Question[], categories: string[], seed: string) {
  const rank = (value: string) => {
    let h = 2166136261;
    for (let i = 0; i < value.length; i += 1) h = Math.imul(h ^ value.charCodeAt(i), 16777619);
    return h >>> 0;
  };
  if (pool === criterionQuestions) {
    const answerCount = 2 + (rank(`${seed}:accept-count`) % 2);
    const decisionCategories = categories.filter((category) => category !== "duplication")
      .sort((a, b) => rank(`${seed}:decision:${a}`) - rank(`${seed}:decision:${b}`) || (a < b ? -1 : a > b ? 1 : 0));
    const acceptedCategories = new Set(decisionCategories.slice(0, answerCount));
    return categories.map((category) => {
      const wanted = category === "duplication" ? "reject" : acceptedCategories.has(category) ? "accept" : "reject";
      return pool.filter((item) => item.category === category && item.answer === wanted)
        .sort((a, b) => rank(`${seed}:${category}:${a.id}`) - rank(`${seed}:${category}:${b.id}`) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))[0]!;
    });
  }
  return categories.map((category) => pool.filter((item) => item.category === category)
    .sort((a, b) => rank(`${seed}:${category}:${a.id}`) - rank(`${seed}:${category}:${b.id}`) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))[0]!);
}

export function scoreWeek9Answers(questions: Week9Question[], answers: Array<{ questionId: string; choice: string }>) {
  return answers.reduce((sum, answer, index) => sum + (questions[index]?.id === answer.questionId && questions[index]?.answer === answer.choice ? 20 : 0), 0);
}
