export type Localized = { tr: string; en: string };
export type FishboneCause = { id: string; text: Localized };
export type FishboneScenario = {
  id: string;
  title: Localized;
  event: Localized;
  problem: Localized;
  causes: FishboneCause[];
};
export type Week10Pool<T> = { id: string; name: Localized; categories: Localized[]; scenarios: T[] };

const fishboneRows = [
  ["FB-MFG-01", "Tork anahtarı kalibrasyon dışı", "Torque wrench out of calibration", "Bir bağlantıda hedef tork tutmadı", "A joint did not reach its target torque", [
    ["Anahtarın tork sensörü kalibrasyon tarihini aştı", "The wrench torque sensor calibration expired"],
    ["Operatör hedef tork değerini eğitiminde görmedi", "The operator was not trained on the target torque"],
    ["İş talimatında son sıkma kontrolü bulunmuyor", "The work instruction omits the final tightening check"],
    ["Kullanılan bağlantı parçasının dişleri aşınmış", "The installed fastener threads are worn"],
    ["Montaj istasyonundaki basınçlı hava hattı kaçırıyor", "The assembly station pneumatic line is leaking"],
  ]],
  ["FB-MFG-02", "Paket ağzı tam kapanmıyor", "Package seal does not close fully", "Ürün paketlerinde sızıntı görüldü", "Packages were found leaking", [
    ["Isıtma çenesinin sıcaklık sensörü aralıklı kesiliyor", "The sealing jaw temperature sensor cuts out intermittently"],
    ["Vardiya çalışanı hız artışından sonra kontrolü atladı", "The shift worker skipped a check after the speed increase"],
    ["Başlangıç ayarında bekleme süresi tanımlanmamış", "The setup does not define a dwell time"],
    ["Yeni film rulosunun kalınlığı onaylı değerden farklı", "The new film roll thickness differs from the approved value"],
    ["Baskı makarasının yüzeyi çizilmiş", "The pressure roller surface is scratched"],
  ]],
  ["FB-MFG-03", "Dolum miktarı hedefin altında", "Fill volume below target", "Şişelerde eksik dolum bulundu", "Underfilled bottles were found", [
    ["Dolum pompasının valfi yavaş kapanıyor", "The filling pump valve closes slowly"],
    ["Operatör ürün değişiminde hat havasını boşaltmadı", "The operator did not purge the line during changeover"],
    ["Ürün değişimi kontrol listesi ilk şişe ölçümünü istemiyor", "The changeover checklist does not require a first-bottle check"],
    ["Yoğunluk ölçümü için alınan numune sıcaklığı yanlış", "The sample temperature used for the density reading is wrong"],
    ["Dolum hattındaki seviye göstergesi ekranı arızalı", "The filling line level display is faulty"],
  ]],
  ["FB-MFG-04", "Kaynak dikişinde çatlak", "Crack in the weld seam", "Birleştirilmiş gövdede çatlak oluştu", "A crack appeared in the joined housing", [
    ["Kaynak ucundaki tel besleme motoru takılıyor", "The wire-feed motor at the welding head sticks"],
    ["Kaynakçı yeni alaşım için yeterlilik almadı", "The welder has not qualified for the new alloy"],
    ["Prosedür, malzeme kalınlığına göre akım ayarı vermiyor", "The procedure gives no current setting by material thickness"],
    ["Parça partisindeki alaşım oranı teknik şartname dışı", "The alloy ratio in the part batch is outside specification"],
    ["Fikstür kelepçesi parçayı sabit tutamıyor", "The fixture clamp cannot hold the part steady"],
  ]],
  ["FB-MFG-05", "Boyada ton farkı", "Paint shade mismatch", "Aynı ürün serisinde iki farklı ton görüldü", "Two shades appeared in the same product batch", [
    ["Püskürtme tabancasının nozul çapı büyümüş", "The spray gun nozzle bore has enlarged"],
    ["Boyacı yeni renk kodunu eski karışımla hazırladı", "The painter mixed the new color code using the old recipe"],
    ["Karışım oranı talimatında ölçü birimi belirsiz", "The mixing instruction has an ambiguous unit"],
    ["Pigment partisinin renk gücü onaylı referanstan düşük", "The pigment batch has lower tint strength than the approved reference"],
    ["Kurutma kabini fanı bir bölgede dönmüyor", "The drying booth fan is not turning in one zone"],
  ]],
  ["FB-QC-01", "Görsel kontrolde hata kaçıyor", "Defects escape visual inspection", "Müşteriye yüzey kusurlu parçalar ulaştı", "Parts with surface defects reached the customer", [
    ["Kontrol lambasının ışık şiddeti düşmüş", "The inspection lamp output has dimmed"],
    ["Kontrol görevlisi vardiya sonunda yorgunluk molası vermedi", "The inspector skipped a fatigue break near shift end"],
    ["Örnekleme planı yeni ürün riskini kapsamıyor", "The sampling plan does not cover the new product risk"],
    ["Referans numunedeki boya tabakası sararmış", "The paint layer on the reference sample has yellowed"],
    ["Kamera görüntü işleme bilgisayarı yeniden başlıyor", "The camera vision computer is restarting"],
  ]],
  ["FB-QC-02", "Ölçüm sonuçları tekrarlanmıyor", "Measurements are not repeatable", "Aynı parça farklı ölçüm sonuçları verdi", "The same part produced different measurements", [
    ["Kumpasın kilit vidası gevşemiş", "The caliper locking screw has loosened"],
    ["İki teknisyen parçayı farklı referans yüzeyinden ölçüyor", "Two technicians measure from different datum faces"],
    ["Ölçüm yöntemi çizimde belirtilmemiş", "The measurement method is not stated on the drawing"],
    ["Kontrol parçasının kenarında çapak kalmış", "A burr remains on the edge of the check piece"],
    ["Ölçüm odasının sıcaklık sensörü hatalı değer gösteriyor", "The metrology room temperature sensor shows a false reading"],
  ]],
  ["FB-QC-03", "Etiket doğrulaması yanlış sonuç veriyor", "Label verification gives false results", "Yanlış etiketli kutular sevke ayrıldı", "Mislabeled boxes were staged for shipment", [
    ["Barkod okuyucunun tarama penceresi kirli", "The barcode reader scan window is dirty"],
    ["Paketleme çalışanı son ürün kodunu doğrulamadı", "The packer did not verify the final product code"],
    ["Etiket değişiminde eski rulonun kaldırılması yazılmamış", "Removing the old roll is not specified during label changeover"],
    ["Onaylı etikette kullanılan mürekkep kontrastı düşük", "The approved label uses low-contrast ink"],
    ["Kontrol terminalinin ağ bağlantısı sık sık kopuyor", "The inspection terminal network connection drops often"],
  ]],
  ["FB-QC-04", "Laboratuvar numuneleri karışıyor", "Laboratory samples are mixed up", "Raporlanan test sonucu yanlış ürüne bağlandı", "The reported test result was linked to the wrong product", [
    ["Numune barkod yazıcısının baskısı silik", "The sample barcode printer output is faint"],
    ["Teknisyen iki numuneyi aynı tepsiye koydu", "The technician put two samples in the same tray"],
    ["Numune kabul adımında ikinci kimlik kontrolü yok", "Sample intake has no second identity check"],
    ["Numune kaplarının üzerindeki solvent yazıyı çözüyor", "Solvent on the sample jars dissolves the label ink"],
    ["Laboratuvar bilgi ekranı eski numune listesini önbellekten açıyor", "The lab screen loads an old sample list from cache"],
  ]],
  ["FB-QC-05", "Basınç testi erken kesiliyor", "Pressure test stops early", "Dayanım sınırına ulaşmadan test sonlandı", "The test ended before reaching the strength limit", [
    ["Test düzeneğinin tahliye valfi sızdırıyor", "The test rig relief valve is leaking"],
    ["Teknisyen alarm sesini test sonu sandı", "The technician mistook the alarm tone for test completion"],
    ["Test planı rampanın bitiş koşulunu tanımlamıyor", "The test plan does not define the ramp end condition"],
    ["Bağlantı adaptörünün contası sertleşmiş", "The connector adapter seal has hardened"],
    ["Basınç kontrol modülünün çıkış rölesi yapışıyor", "The pressure controller output relay is sticking"],
  ]],
  ["FB-LOG-01", "Depoda yanlış ürün seçiliyor", "Wrong product is picked in the warehouse", "Müşteriye farklı ebatta ürün gönderildi", "A different size was shipped to the customer", [
    ["El terminalinin barkod okuyucusu odak kaybediyor", "The handheld scanner loses focus"],
    ["Toplayıcı iki benzer ambalajı ayırt etmedi", "The picker did not distinguish two similar packages"],
    ["Raf adresi ile toplama listesi eşleştirmesi zorunlu değil", "Matching the bin location to the pick list is not mandatory"],
    ["İki ebatın ambalaj rengi tedarikçide aynı basılmış", "The supplier printed the same package color for two sizes"],
    ["Raf etiketi ekranının pili bitmiş", "The shelf-label display battery is depleted"],
  ]],
  ["FB-LOG-02", "Soğuk ürün sıcak ulaşıyor", "Chilled goods arrive warm", "Teslimatta sıcaklık sınırı aşıldı", "The temperature limit was exceeded at delivery", [
    ["Soğutuculu aracın kompresörü devre dışı kalıyor", "The refrigerated truck compressor cuts out"],
    ["Yükleme ekibi kapıları uzun süre açık bıraktı", "The loading team left the doors open too long"],
    ["Yükleme planı bekleme süresini hesaba katmıyor", "The loading plan does not account for waiting time"],
    ["Yalıtımlı kutu partisinin duvarı incelmiş", "The insulated box batch has thinner walls"],
    ["Araç sıcaklık kayıt ünitesi veri göndermiyor", "The vehicle temperature logger is not transmitting"],
  ]],
  ["FB-LOG-03", "Palet sevkte kayboluyor", "Pallet goes missing in dispatch", "Siparişteki palet teslim edilemedi", "The pallet in the order could not be delivered", [
    ["Yükleme rampası kapı sensörü arızalı", "The loading-bay door sensor is faulty"],
    ["Sevkiyat görevlisi etiketi paletin görünmeyen yüzüne yapıştırdı", "The dispatcher placed the label on the hidden side of the pallet"],
    ["Devir teslim listesinde son tarama adımı yok", "The handoff checklist has no final scan step"],
    ["Palet üzerindeki sevk etiketi nemden ayrıldı", "The dispatch label detached because of moisture"],
    ["Depo konum takip ekranı eşzamanlanmıyor", "The warehouse location screen is not synchronizing"],
  ]],
  ["FB-LOG-04", "Raf ikmali gecikiyor", "Shelf replenishment is delayed", "Üretim hattı malzeme bekledi", "The production line waited for material", [
    ["Forkliftin hidrolik kaldırma pompası ısınıyor", "The forklift hydraulic lift pump overheats"],
    ["Operatör acil çağrıya yanıt vermeden önce görevini devretmedi", "The operator did not hand over before responding to an urgent call"],
    ["İkmal tetikleyicisi minimum stok seviyesine bağlanmamış", "The replenishment trigger is not tied to minimum stock"],
    ["Kutu üzerindeki miktar etiketi gerçek içeriği yansıtmıyor", "The quantity label on the box does not match its contents"],
    ["El terminalinin kablosuz ağı raf koridorunda çekmiyor", "The handheld device has no wireless signal in the aisle"],
  ]],
  ["FB-LOG-05", "İade ürünler yanlış rafa gidiyor", "Returned goods go to the wrong shelf", "Satılabilir olmayan ürün yeniden siparişe girdi", "Unsellable stock entered a new order", [
    ["İade ayırma alanındaki yazıcı soluk kod basıyor", "The returns-area printer produces a faint code"],
    ["Kontrol çalışanı hasar fotoğrafını kaydetmeden ürünü onayladı", "The checker approved the item before saving a damage photo"],
    ["İade kararında kalite onayı zorunlu tutulmuyor", "Quality approval is not required in the returns decision"],
    ["Koruyucu ambalaj olmadan taşınan ürün çizilmiş", "The item was scratched while moved without protective packaging"],
    ["İade ekranındaki durum butonu yanıt vermiyor", "The status button on the returns screen is unresponsive"],
  ]],
  ["FB-HS-01", "Randevu saatleri sürekli sarkıyor", "Appointments keep running late", "Poliklinik bekleme süresi uzadı", "Clinic waiting time increased", [
    ["Muayene odası kapısının elektronik kilidi takılıyor", "The examination-room electronic lock sticks"],
    ["Görevli randevu değişikliğini ekibe bildirmedi", "The clerk did not notify the team of a schedule change"],
    ["Randevu şablonu acil vakalar için tampon süre ayırmıyor", "The appointment template has no buffer for urgent cases"],
    ["Tek kullanımlık muayene setinin bir parçası eksik", "A part is missing from the disposable examination kit"],
    ["Sıra ekranının bağlantı sunucusu yanıt vermiyor", "The queue display server is not responding"],
  ]],
  ["FB-HS-02", "Laboratuvar sonucu geç çıkıyor", "Laboratory result is delayed", "Hastaya test sonucu planlanan sürede verilemedi", "The patient did not receive the result on schedule", [
    ["Numune analiz cihazının reaktifi algılayan probu kirli", "The analyzer probe that detects reagent is dirty"],
    ["Laboratuvar çalışanı cihaz uyarısını geç fark etti", "The lab worker noticed the instrument alert late"],
    ["Acil numunelerin çalışma sırası tanımlı değil", "The processing order for urgent samples is undefined"],
    ["Reaktif şişesi soğuk zincir dışında bekledi", "The reagent bottle stayed outside the cold chain"],
    ["Sonuç aktarım terminalinin ekranı donuyor", "The result-transfer terminal freezes"],
  ]],
  ["FB-HS-03", "Steril set kullanıma hazır değil", "Sterile kit is not ready for use", "İşlem başlangıcı steril set beklediği için ertelendi", "The procedure was delayed while waiting for a sterile kit", [
    ["Sterilizasyon cihazının kapak contası basınç kaçırıyor", "The sterilizer door seal leaks pressure"],
    ["Personel paket üzerindeki indikatörü kontrol etmedi", "Staff did not check the indicator on the package"],
    ["Kirli-temiz transfer adımları talimatta karışık sırada", "Dirty-to-clean transfer steps are in an unclear order"],
    ["Paket kumaşının lif dayanımı çevrimden sonra düşüyor", "The pack fabric fiber strength falls after the cycle"],
    ["Sterilizasyon döngüsü kayıt ekranı kapanıyor", "The sterilization-cycle log screen shuts down"],
  ]],
  ["FB-HS-04", "Çağrı merkezi talepleri yığılıyor", "Service-center requests are piling up", "Yanıt süresi hedefin üzerine çıktı", "Response time exceeded the target", [
    ["Çağrı dağıtım santralinde ses kanalı düşüyor", "An audio channel is dropping in the call router"],
    ["Danışman yeni kayıt ekranındaki zorunlu alanları atlıyor", "An agent skips required fields on the new case screen"],
    ["Talep türlerine göre yönlendirme kuralı yok", "There is no routing rule by request type"],
    ["Yeni başvuru formunda açıklama alanı çok kısa", "The new intake form has an overly short description field"],
    ["Sıra yönetim yazılımı tekrar aramaları iki kez sayıyor", "The queue software counts callbacks twice"],
  ]],
  ["FB-HS-05", "Evde bakım ziyaretleri aksıyor", "Home-care visits are missed", "Bazı hastalara planlanan ziyaret yapılamadı", "Some planned patient visits did not happen", [
    ["Araç takip cihazı konum bilgisini geç iletiyor", "The vehicle tracker sends location data late"],
    ["Bakım çalışanı rota değişikliğini plana işlemedi", "The care worker did not update the plan after a route change"],
    ["Ziyaret planı yol ve işlem süresini birlikte hesaplamıyor", "The visit plan does not calculate travel and service time together"],
    ["Taşınabilir bakım çantasındaki ölçüm pili bitmiş", "The portable care kit measurement battery is depleted"],
    ["Mobil uygulama çevrimdışı ziyaretleri sunucuya aktarmıyor", "The mobile app does not upload offline visits"],
  ]],
  ["FB-MGT-01", "Aylık raporlar geç hazırlanıyor", "Monthly reports are late", "Yönetim toplantısında güncel veri kullanılamadı", "Current data was unavailable at the management meeting", [
    ["Rapor sunucusunun disk alanı doluyor", "The reporting server disk is filling up"],
    ["Birim sorumlusu kapanış verisini zamanında girmedi", "The unit lead entered closing data late"],
    ["Rapor takvimi veri sahiplerine ara tarih vermiyor", "The reporting calendar gives data owners no interim dates"],
    ["Farklı birimlerin şablonlarında tarih biçimi uyuşmuyor", "Date formats differ across department templates"],
    ["Veri aktarım bağlantısı gece görevinde hata veriyor", "The data-transfer connection fails in the overnight job"],
  ]],
  ["FB-MGT-02", "Yeni çalışanlar geç uyum sağlıyor", "New employees take too long to settle in", "Yeni ekip üyeleri ilk görevlerde sık destek istedi", "New team members frequently needed help on early tasks", [
    ["Eğitim portalındaki video oynatıcı sık sık duruyor", "The training portal video player stops often"],
    ["Eğitmen temel adımları farklı sırayla anlatıyor", "Trainers explain the basic steps in different orders"],
    ["İşe başlama kontrol listesinde görev sahibi belirtilmemiş", "The onboarding checklist does not name an owner"],
    ["Örnek çalışma dosyası güncel olmayan terimler içeriyor", "The sample work file contains outdated terminology"],
    ["Yeni çalışan hesaplarının yetki eşitlemesi gecikiyor", "Permission synchronization for new accounts is delayed"],
  ]],
  ["FB-MGT-03", "Onay bekleyen işler birikiyor", "Work awaiting approval is accumulating", "İç taleplerin çevrim süresi uzadı", "Internal request cycle time increased", [
    ["Onay panelinin bildirim servisi çevrimdışı kalıyor", "The approval panel notification service goes offline"],
    ["Yönetici vekili görev devrini kabul etmedi", "The deputy manager did not accept the handover"],
    ["İş akışında düşük riskli talepler için hızlı yol yok", "The workflow has no fast lane for low-risk requests"],
    ["Talep formundaki maliyet alanı farklı para birimleri karıştırıyor", "The request form cost field mixes currencies"],
    ["Belge yönetim sistemi ekleri yüklerken zaman aşımına uğruyor", "The document system times out while uploading attachments"],
  ]],
  ["FB-MGT-04", "Departmanlar farklı stok sayısı bildiriyor", "Departments report different stock counts", "Planlama toplantısında ortak stok verisi yoktu", "There was no shared stock figure at the planning meeting", [
    ["Sayım tabletinin dokunmatik ekranı bazı alanları algılamıyor", "The stocktaking tablet misses touches in some areas"],
    ["İki ekip aynı rafı farklı zamanlarda saydı", "Two teams counted the same shelf at different times"],
    ["Stok kapanışında son hareketleri dondurma kuralı yok", "There is no freeze rule for final stock movements"],
    ["İade kasalarındaki birimler adet yerine paketle kaydedilmiş", "Return crates were recorded in packs instead of units"],
    ["Merkezi stok raporu yerel güncellemeleri geç alıyor", "The central stock report receives local updates late"],
  ]],
  ["FB-MGT-05", "İyileştirme önerileri sonuçlanmıyor", "Improvement proposals do not reach closure", "Çalışan önerilerinin çoğu yanıtsız kaldı", "Most employee suggestions received no response", [
    ["Öneri portalı ek dosyaları kaydetmiyor", "The suggestion portal does not save attachments"],
    ["Kurul üyeleri değerlendirme görevini takip etmedi", "Committee members did not follow up on review tasks"],
    ["Öneri sürecinde karar tarihi ve sorumlusu belirlenmiyor", "The suggestion process sets no decision date or owner"],
    ["Uygulama denemesi için gereken yedek malzeme ayrılmamış", "No spare material was reserved for the pilot"],
    ["Aylık değerlendirme panosu güncel kayıtları göstermiyor", "The monthly review board does not show current records"],
  ]],
] as const;

export const fishboneGroups = [
  { id: "machine", name: { tr: "Makine / Ekipman", en: "Machine / Equipment" } },
  { id: "human", name: { tr: "İnsan", en: "People" } },
  { id: "method", name: { tr: "Metot", en: "Method" } },
  { id: "material", name: { tr: "Malzeme", en: "Material" } },
] as const;

const fishboneGroupKeys: Record<string, readonly string[]> = {
  "FB-MFG-01": ["machine", "human", "method", "material", "machine"],
  "FB-MFG-02": ["machine", "human", "method", "material", "machine"],
  "FB-MFG-03": ["machine", "human", "method", "material", "machine"],
  "FB-MFG-04": ["machine", "human", "method", "material", "machine"],
  "FB-MFG-05": ["machine", "human", "method", "material", "machine"],
  "FB-QC-01": ["machine", "human", "method", "material", "machine"],
  "FB-QC-02": ["machine", "human", "method", "material", "machine"],
  "FB-QC-03": ["machine", "human", "method", "material", "machine"],
  "FB-QC-04": ["machine", "human", "method", "material", "machine"],
  "FB-QC-05": ["machine", "human", "method", "material", "machine"],
  "FB-LOG-01": ["machine", "human", "method", "material", "machine"],
  "FB-LOG-02": ["machine", "human", "method", "material", "machine"],
  "FB-LOG-03": ["machine", "human", "method", "material", "machine"],
  "FB-LOG-04": ["machine", "human", "method", "material", "machine"],
  "FB-LOG-05": ["machine", "human", "method", "material", "machine"],
  "FB-HS-01": ["machine", "human", "method", "material", "machine"],
  "FB-HS-02": ["machine", "human", "method", "material", "machine"],
  "FB-HS-03": ["machine", "human", "method", "material", "machine"],
  "FB-HS-04": ["machine", "human", "method", "material", "machine"],
  "FB-HS-05": ["machine", "human", "method", "material", "machine"],
  "FB-MGT-01": ["machine", "human", "method", "material", "machine"],
  "FB-MGT-02": ["machine", "human", "method", "material", "machine"],
  "FB-MGT-03": ["machine", "human", "method", "material", "machine"],
  "FB-MGT-04": ["machine", "human", "method", "material", "machine"],
  "FB-MGT-05": ["machine", "human", "method", "material", "machine"],
};

export const fishbonePools: Week10Pool<FishboneScenario>[] = [
  { id: "manufacturing", name: { tr: "Üretim / montaj", en: "Manufacturing / assembly" }, categories: [], scenarios: [] },
  { id: "quality", name: { tr: "Kalite kontrol", en: "Quality control" }, categories: [], scenarios: [] },
  { id: "logistics", name: { tr: "Lojistik / depo", en: "Logistics / warehouse" }, categories: [], scenarios: [] },
  { id: "health", name: { tr: "Sağlık / hizmet", en: "Health / service" }, categories: [], scenarios: [] },
  { id: "management", name: { tr: "İşletme / yönetim", en: "Business / management" }, categories: [], scenarios: [] },
].map((pool) => ({ ...pool, scenarios: fishboneRows.filter((row) => row[0].startsWith(pool.id === "manufacturing" ? "FB-MFG" : pool.id === "quality" ? "FB-QC" : pool.id === "logistics" ? "FB-LOG" : pool.id === "health" ? "FB-HS" : "FB-MGT")).map((row) => ({
  id: row[0], title: { tr: row[1], en: row[2] }, event: { tr: row[3], en: row[4] }, problem: { tr: row[3], en: row[4] },
  causes: row[5].map(([tr, en], index) => ({ id: `${row[0]}-C${index + 1}`, text: { tr, en } })),
})) }));

export function fishboneGroupForCause(questionId: string, causeId: string) {
  const index = Number(causeId.match(/-C([1-5])$/)?.[1]) - 1;
  return fishboneGroupKeys[questionId]?.[index] ?? null;
}

const paretoPoolDefinitions = [
  { id: "production", name: { tr: "Üretim hataları", en: "Production defects" }, labels: [["Çizik yüzey", "Scratched surface"], ["Eksik dolum", "Underfill"], ["Yanlış etiket", "Wrong label"], ["Gevşek bağlantı", "Loose joint"], ["Renk farkı", "Color mismatch"]] },
  { id: "customer", name: { tr: "Müşteri şikâyetleri", en: "Customer complaints" }, labels: [["Geç teslimat", "Late delivery"], ["Eksik ürün", "Missing item"], ["Faturalama", "Billing"], ["Kullanım zorluğu", "Difficulty of use"], ["İade süreci", "Return process"]] },
  { id: "machine", name: { tr: "Makine arızaları", en: "Machine failures" }, labels: [["Rulman aşınması", "Bearing wear"], ["Sensör hatası", "Sensor fault"], ["Motor ısınması", "Motor overheating"], ["Valf kaçağı", "Valve leak"], ["Elektrik kesintisi", "Power interruption"]] },
  { id: "logistics", name: { tr: "Lojistik problemleri", en: "Logistics problems" }, labels: [["Yanlış toplama", "Wrong picking"], ["Rota gecikmesi", "Route delay"], ["Hasarlı palet", "Damaged pallet"], ["Stok uyumsuzluğu", "Stock mismatch"], ["Soğuk zincir", "Cold chain"]] },
  { id: "service", name: { tr: "Hizmet gecikmeleri", en: "Service delays" }, labels: [["Randevu sarkması", "Appointment overrun"], ["Onay bekleme", "Approval wait"], ["Eksik belge", "Missing document"], ["Tekrar başvuru", "Repeat request"], ["Personel planı", "Staff scheduling"]] },
] as const;

const paretoRows = [
  ["PAR-PROD-01", "Montaj hattı kusurları", "Assembly line defects", [42, 26, 12, 12, 8]],
  ["PAR-PROD-02", "Paketleme alanı bulguları", "Packaging area findings", [96, 54, 30, 12, 8]],
  ["PAR-PROD-03", "Boya kabini hata kaydı", "Paint booth defect log", [38, 24, 18, 13, 7]],
  ["PAR-PROD-04", "Son kontrol kusurları", "Final inspection defects", [51, 23, 14, 8, 4]],
  ["PAR-PROD-05", "İkinci hat üretim kaydı", "Second line production log", [63, 32, 25, 15, 9]],
  ["PAR-CUST-01", "Teslimat sonrası geri bildirim", "Post-delivery feedback", [47, 21, 16, 10, 6]],
  ["PAR-CUST-02", "Çağrı merkezi şikâyetleri", "Contact-center complaints", [72, 48, 29, 19, 12]],
  ["PAR-CUST-03", "Çevrim içi mağaza kayıtları", "Online store reports", [35, 25, 15, 15, 10]],
  ["PAR-CUST-04", "Kurumsal müşteri kayıtları", "Business customer reports", [84, 36, 22, 11, 7]],
  ["PAR-CUST-05", "İade masası başvuruları", "Returns desk requests", [58, 27, 17, 9, 9]],
  ["PAR-MACH-01", "Pres hattı duruşları", "Press line stops", [44, 28, 14, 9, 5]],
  ["PAR-MACH-02", "Dolum makinesi arıza sayımı", "Filler failure count", [90, 50, 30, 18, 12]],
  ["PAR-MACH-03", "Kompresör bakım kayıtları", "Compressor maintenance log", [31, 24, 19, 14, 12]],
  ["PAR-MACH-04", "Konveyör duruş nedenleri", "Conveyor stop causes", [67, 33, 20, 10, 10]],
  ["PAR-MACH-05", "Test düzeneği arızaları", "Test rig failures", [52, 26, 13, 7, 2]],
  ["PAR-LOG-01", "Depo sipariş hataları", "Warehouse order errors", [46, 24, 14, 10, 6]],
  ["PAR-LOG-02", "Dağıtım rotası gecikmeleri", "Distribution route delays", [88, 44, 28, 20, 12]],
  ["PAR-LOG-03", "Soğuk taşıma bulguları", "Cold transport findings", [39, 29, 19, 8, 5]],
  ["PAR-LOG-04", "Sayım farkı incelemesi", "Stock count review", [76, 38, 22, 14, 10]],
  ["PAR-LOG-05", "Yükleme alanı kayıtları", "Loading area log", [55, 25, 15, 10, 5]],
  ["PAR-SVC-01", "Poliklinik bekleme nedenleri", "Clinic waiting causes", [49, 26, 15, 7, 3]],
  ["PAR-SVC-02", "Teknik destek talepleri", "Technical support requests", [102, 56, 34, 18, 10]],
  ["PAR-SVC-03", "Evde bakım gecikme kayıtları", "Home-care delay log", [36, 26, 18, 12, 8]],
  ["PAR-SVC-04", "Randevu değişiklikleri", "Appointment changes", [61, 29, 18, 12, 10]],
  ["PAR-SVC-05", "Başvuru merkezi çevrim süresi", "Service desk cycle time", [79, 41, 20, 12, 8]],
] as const;

export type ParetoItem = { id: string; label: Localized; count: number };
export type ParetoScenario = { id: string; title: Localized; problem: Localized; items: ParetoItem[] };

export const paretoPools: Week10Pool<ParetoScenario>[] = paretoPoolDefinitions.map((pool) => ({
  id: pool.id,
  name: pool.name,
  categories: pool.labels.map(([tr, en]) => ({ tr, en })),
  scenarios: paretoRows.filter((row) => row[0].startsWith(`PAR-${pool.id === "production" ? "PROD" : pool.id === "customer" ? "CUST" : pool.id === "machine" ? "MACH" : pool.id === "logistics" ? "LOG" : "SVC"}-`)).map((row) => ({
    id: row[0], title: { tr: row[1], en: row[2] }, problem: { tr: `Hangi ${pool.name.tr.toLocaleLowerCase("tr-TR")} grubuna önce odaklanılmalı?`, en: `Which ${pool.name.en.toLowerCase()} group should be addressed first?` },
    items: pool.labels.map(([tr, en], index) => ({ id: `${row[0]}-I${index + 1}`, label: { tr, en }, count: row[3][index] })),
  })),
}));

export function allFishboneScenarios() { return fishbonePools.flatMap((pool) => pool.scenarios); }
export function allParetoScenarios() { return paretoPools.flatMap((pool) => pool.scenarios); }
