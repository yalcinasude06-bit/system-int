export type LocaleText = { tr: string; en: string };
export type FunnelStage = { id: string; evidence: LocaleText; options: { id: string; text: LocaleText }[] };
export type FunnelScenario = { id: string; pool: string; title: LocaleText; problem: LocaleText; stages: FunnelStage[]; conclusion: LocaleText };
export type QualityCategory = { id: string; label: LocaleText; count: number };
export type QualityScenario = { id: string; pool: string; title: LocaleText; target: number; categories: QualityCategory[] };

type FunnelSeed = [string, string, string, string, string, string, string, string, string];
// Each row contains a distinct operational case. The four focus labels represent
// the evidence-led narrowing path; choice order is randomized per run by the game.
const funnelRows: FunnelSeed[] = [
  ["MFG-01","Dolum hattında eksik ürün","Underfilled products on the filling line","Şişe dolum miktarı hedefin altında","Bottle fill volume is below target","Dolum istasyonu 3","Filling station 3","Dolum valfi zaman zaman geç kapanıyor","The filling valve sometimes closes late"],
  ["MFG-02","Montaj hattında gevşek bağlantı","Loose joints on the assembly line","Son kontrolde gevşek bağlantı arttı","Loose joints increased at final inspection","Vardiya B montajı","Shift B assembly","Tork anahtarı kalibrasyonu gecikmiş","Torque wrench calibration is overdue"],
  ["MFG-03","Kesim parçaları ölçü dışı","Cut parts are out of tolerance","Kesilen parçaların ölçü hatası arttı","Dimensional errors increased in cut parts","Lazer kesim hücresi 2","Laser cutting cell 2","Kesim kafası odak yüksekliği kaymış","Cutting-head focus height has drifted"],
  ["MFG-04","Boya yüzeyinde kabarcık","Bubbles on painted surfaces","Kurutma sonrası kabarcıklı yüzeyler arttı","Bubbled surfaces increased after drying","Ön işlem sonrası boya","Painting after pretreatment","Yıkama hattında durulama basıncı düşmüş","Rinse pressure has dropped in the wash line"],
  ["MFG-05","Paketlerde eksik parça","Parts are missing from packages","Sevke hazır paketlerde parça eksik","Parts are missing from ready-to-ship packages","Ürün ailesi K paketleme","Product family K packing","Paketleme kontrol listesi son parçayı içermiyor","The packing checklist omits the final component"],
  ["LOG-01","Siparişler depodan geç çıkıyor","Orders leave the warehouse late","Siparişlerin çıkış süresi uzadı","Order dispatch time increased","Akşam toplama dalgası","Evening picking wave","Toplama listesi raf konumlarını geç yüklüyor","The pick list loads bin locations late"],
  ["LOG-02","Soğuk zincir teslimatında sıcaklık yüksek","Temperature is high in cold-chain deliveries","Teslimatta ürün sıcaklığı sınırı aşıyor","Product temperature exceeds the limit at delivery","Rota 4 teslimatları","Route 4 deliveries","Araç kapıları duraklarda uzun süre açık kalıyor","Vehicle doors remain open too long at stops"],
  ["LOG-03","Paletler yanlış sevkiyata gidiyor","Pallets go to the wrong shipment","Palet ve sevk emri eşleşmiyor","Pallets do not match the shipping order","Çapraz yükleme alanı","Cross-dock area","Son tarama adımı sevkiyat kapısına bağlı değil","The final scan is not tied to the dispatch gate"],
  ["LOG-04","İade ürünler kayboluyor","Returned products are going missing","İade edilen ürünler stokta görünmüyor","Returned products do not appear in inventory","İade kabul masası","Returns intake desk","İade etiketi basılmadan ürün rafa taşınıyor","Products are shelved before a return label is printed"],
  ["LOG-05","Raf ikmali üretimi bekletiyor","Shelf replenishment is delaying production","Hatlar malzeme beklediği için duruyor","Lines stop while waiting for material","Kuzey depo ikmali","North warehouse replenishment","Minimum stok uyarısı vardiya panosuna düşmüyor","The minimum-stock alert does not reach the shift board"],
  ["SVC-01","Randevular gecikmeli başlıyor","Appointments start late","İlk randevular planlanan saati aşıyor","First appointments run past their scheduled time","Poliklinik 2 sabah akışı","Clinic 2 morning flow","Oda hazırlık adımı randevu aralığına dahil edilmemiş","Room preparation is not included in appointment intervals"],
  ["SVC-02","Teknik servis talepleri birikiyor","Service requests are accumulating","Açık servis kaydı sayısı yükseliyor","The number of open service tickets is rising","Uzaktan destek kuyruğu","Remote support queue","Talepler uzmanlık alanına göre yönlendirilmiyor","Requests are not routed by area of expertise"],
  ["SVC-03","Numune sonuçları gecikiyor","Sample results are delayed","Laboratuvar sonuçları hedef sürede çıkmıyor","Lab results are not ready within the target time","Acil numune grubu","Urgent sample group","Öncelikli numuneler cihaz kuyruğunda işaretlenmiyor","Priority samples are not flagged in the instrument queue"],
  ["SVC-04","Çağrılar tekrar tekrar aktarılıyor","Calls are transferred repeatedly","Müşteriler çözüm için birden fazla ekibe ulaşıyor","Customers reach multiple teams for a resolution","Fatura düzeltme çağrıları","Invoice correction calls","Çağrı formunda talep türü alanı zorunlu değil","The call form does not require a request type"],
  ["SVC-05","Evde bakım ziyaretleri kaçırılıyor","Home-care visits are missed","Planlanan ziyaretlerin bir bölümü yapılamıyor","Some planned visits are not completed","Batı bölgesi sabah rotası","West region morning route","Rota değişikliği mobil plana eşitlenmiyor","Route changes are not synced to the mobile plan"],
  ["SYS-01","Çevrim içi satın alma tamamlanmıyor","Online purchases are not completing","İnternet satışları düşerken mağaza satışları sabit","Online sales are falling while store sales are stable","Ödeme adımı","Payment step","Kart doğrulama servisi zaman aşımına uğruyor","The card verification service is timing out"],
  ["SYS-02","Kullanıcılar hesaplarına giremiyor","Users cannot sign in to their accounts","Başarısız girişler belirli cihazlarda yoğunlaşıyor","Failed logins are concentrated on specific devices","Mobil uygulama sürüm 6","Mobile app version 6","Oturum anahtarı yenilemesi eski biçimde gönderiliyor","Session-key refresh is sent in the old format"],
  ["SYS-03","Rapor panosu eski veri gösteriyor","The reporting dashboard shows stale data","Pano değerleri günlük kayıtlarla uyuşmuyor","Dashboard values do not match daily records","Gece veri aktarımı","Nightly data transfer","Zamanlanmış görev son başarılı işaretçisinden devam ediyor","The scheduled job resumes from the last success marker"],
  ["SYS-04","Elektronik başvurular gönderilemiyor","Online applications cannot be submitted","Başvuru tamamlama oranı son sürümde düştü","Application completion fell in the latest release","Ek yükleme adımı","Attachment upload step","Büyük PDF dosyaları sunucu sınırını aşıyor","Large PDF files exceed the server limit"],
  ["SYS-05","Stok ekranında miktarlar farklı","Inventory quantities differ between screens","El terminali ile merkez ekranı aynı miktarı göstermiyor","The handheld and central screens show different quantities","Çevrim dışı depo işlemleri","Offline warehouse operations","Bağlantı gelince değişiklikler çakışma çözümü olmadan yazılıyor","Changes are written without conflict resolution after reconnect"],
  ["ADM-01","Masraf onayları gecikiyor","Expense approvals are delayed","Bekleyen masraf formları hedef sürede sonuçlanmıyor","Pending expense forms are not resolved on time","Bölge ofisi seyahat masrafları","Regional office travel expenses","Yedek onay sahibi sistemde tanımlı değil","An alternate approver is not configured"],
  ["ADM-02","Aylık raporlar eksik kalıyor","Monthly reports are incomplete","Toplantı raporunda bazı birimlerin verisi yok","Some departments' data is missing from the meeting report","Birim kapanış formları","Department closing forms","Son teslim saati takvim bildiriminde görünmüyor","The deadline is not shown in calendar notifications"],
  ["ADM-03","Yeni çalışanların erişimi geç açılıyor","New employees receive access late","İlk iş gününde bazı sistemlere giriş yapılamıyor","Some systems are inaccessible on the first workday","İşe giriş talep akışı","Onboarding request flow","Yönetici onayı tamamlanmadan hesap açılışına geçilemiyor","Account setup cannot begin before manager approval"],
  ["ADM-04","Satın alma talepleri geri dönüyor","Purchase requests are returned","Talepler eksik bilgi nedeniyle tekrar düzenleniyor","Requests are sent back for missing information","Bakım malzemesi talepleri","Maintenance supply requests","Form, teslimat yeri alanını zorunlu kılmıyor","The form does not require a delivery location"],
  ["ADM-05","Eğitim katılım kayıtları uyuşmuyor","Training attendance records do not match","Katılımcı listesi ile sertifika listesi farklı","The participant and certificate lists differ","Çevrim içi eğitim oturumları","Online training sessions","Oturumdan çıkış yapanlar tamamlandı olarak işaretleniyor","People who exit the session are marked complete"],
];

const poolByPrefix: Record<string, string> = { MFG: "manufacturing", LOG: "logistics", SVC: "service", SYS: "systems", ADM: "administration" };
const tx = (tr: string, en: string): LocaleText => ({ tr, en });
export const funnelScenarios: FunnelScenario[] = funnelRows.map((row) => {
  const [shortId, titleTr, titleEn, problemTr, problemEn, focusTr, focusEn, causeTr, causeEn] = row;
  const id = `PF-${shortId}`;
  const broad = tx("Tüm sonuç alanları", "All outcome areas");
  const focuses = [tx(titleTr, titleEn), tx(focusTr, focusEn), tx(causeTr, causeEn), tx(`${focusTr} doğrulaması`, `${focusEn} verification`)];
  const evidence = [
    tx(`${problemTr}; kayıtlar artışın tek bir akışta yoğunlaştığını gösteriyor.`, `${problemEn}; records show the increase is concentrated in one flow.`),
    tx(`${focusTr} incelendiğinde önceki aşama normal, bu noktadan sonraki sonuçlar bozulmuş.`, `At ${focusEn}, the previous step is normal while outcomes worsen after this point.`),
    tx(`Örnekler ${focusTr} içinde belirli bir adımda kümeleniyor; diğer adımlar hedefte.`, `Cases cluster at one step within ${focusEn}; other steps meet target.`),
    tx(`Zaman damgaları ${causeTr} olayından hemen sonra sapmayı doğruluyor.`, `Timestamps confirm the deviation immediately after ${causeEn}.`),
  ];
  const stages = evidence.map((item, index) => {
    const correct = { id: `${id}-S${index + 1}-A`, text: focuses[index]! };
    const wrong1 = { id: `${id}-S${index + 1}-B`, text: index === 0 ? broad : focuses[(index + 2) % focuses.length]! };
    const wrong2 = { id: `${id}-S${index + 1}-C`, text: index === 3 ? focuses[0]! : focuses[(index + 3) % focuses.length]! };
    return { id: `${id}-S${index + 1}`, evidence: item, options: [correct, wrong1, wrong2] };
  });
  return { id, pool: poolByPrefix[shortId.slice(0, 3)]!, title: tx(titleTr, titleEn), problem: tx(problemTr, problemEn), stages, conclusion: tx(`Belirti ${problemTr.toLocaleLowerCase("tr")} olarak gözlendi. Araştırma ${causeTr.toLocaleLowerCase("tr")} odağına daraldı; teknik kök neden ayrıca doğrulanmalıdır.`, `The observed symptom is ${problemEn.toLocaleLowerCase("en")}. The investigation narrowed to ${causeEn.toLocaleLowerCase("en")}; the technical root cause still needs validation.`) };
});

type QualitySeed = [string, string, string, number, number, number, number, number, number, ...string[]];
const qualityRows: QualitySeed[] = [
  ["MFG-01","Montaj hattı yüzey hataları","Assembly line surface defects",18,72,26,8,6,75,"Çizik yüzey","Scratched surface","Hatalı montaj","Misassembly","Ölçü sapması","Dimensional deviation","Renk farkı","Color mismatch","Eksik dolum","Underfill"],
  ["MFG-02","Paketleme kusurları","Packaging defects",40,20,15,15,10,70,"Eksik dolum","Underfill","Yırtık ambalaj","Torn package","Yanlış etiket","Wrong label","Gevşek kapak","Loose cap","Ezilmiş kutu","Crushed box"],
  ["MFG-03","Kaynak kalite kayıtları","Welding quality records",30,30,20,10,10,75,"Gözenek","Porosity","Dikiş kaçığı","Missed seam","Çarpılma","Warping","Çapak","Burr","Renk izi","Color mark"],
  ["MFG-04","Elektronik montaj bulguları","Electronic assembly findings",12,28,28,20,12,80,"Lehim köprüsü","Solder bridge","Soğuk lehim","Cold solder","Ters bileşen","Reversed component","Eksik vida","Missing screw","Kasa izi","Housing mark"],
  ["MFG-05","Son kontrol hata sayımı","Final inspection defect count",25,25,25,15,10,75,"Çizik","Scratch","Ölçü hatası","Dimension error","Gevşek parça","Loose part","Etiket hatası","Label error","Kirlenme","Contamination"],
  ["LOG-01","Dağıtım merkezindeki hasarlar","Distribution center damage",60,15,12,8,5,70,"Kırık koli","Broken carton","Ezilmiş ürün","Crushed product","Islak ambalaj","Wet package","Açık mühür","Open seal","Eksik koruma","Missing protection"],
  ["LOG-02","Yanlış toplama kayıtları","Picking errors",32,32,16,12,8,75,"Yanlış SKU","Wrong SKU","Eksik adet","Missing quantity","Yanlış raf","Wrong bin","Mükerrer toplama","Duplicate pick","Hasarlı ürün","Damaged item"],
  ["LOG-03","Soğuk depo sapmaları","Cold-storage deviations",20,20,20,20,20,80,"Sıcaklık aşımı","Temperature excursion","Kapı açık","Door left open","Sensör kesintisi","Sensor outage","Gecikmiş teslim","Late delivery","Yalıtım kusuru","Insulation defect"],
  ["LOG-04","Sevkiyat evrakı hataları","Shipping document errors",55,20,10,10,5,75,"Yanlış adres","Wrong address","Eksik belge","Missing document","Yanlış miktar","Wrong quantity","Gecikmiş tarama","Late scan","Hasarlı etiket","Damaged label"],
  ["LOG-05","İade kabul nedenleri","Return intake reasons",45,25,15,10,5,70,"Yanlış ürün","Wrong item","Hasar","Damage","Eksik aksesuar","Missing accessory","Geç teslim","Late delivery","Yanlış yönlendirme","Misrouting"],
  ["SVC-01","Hasta kabul gecikmeleri","Patient intake delays",50,25,15,7,3,75,"Eksik kayıt","Incomplete record","Sigorta kontrolü","Insurance check","Sıra gecikmesi","Queue delay","Oda hazırlığı","Room preparation","Yanlış yönlendirme","Misrouting"],
  ["SVC-02","Teknik servis tekrar ziyaretleri","Repeat technical service visits",36,26,18,12,8,80,"Eksik teşhis","Incomplete diagnosis","Yanlış parça","Wrong part","Test atlandı","Test skipped","Randevu yok","No appointment","Kayıt eksik","Missing record"],
  ["SVC-03","Çağrı merkezi kalite bulguları","Contact center quality findings",28,28,18,16,10,75,"Yanlış bilgi","Incorrect information","Bekletme","Excessive hold","Eksik not","Missing note","Aktarım","Transfer","Kapanış gecikmesi","Late closure"],
  ["SVC-04","Laboratuvar numune hataları","Laboratory sample errors",70,10,8,7,5,80,"Kimlik eşleşmedi","Identity mismatch","Hacim yetersiz","Insufficient volume","Kap yanlış","Wrong container","Etiket silik","Faded label","Taşıma gecikti","Transport delay"],
  ["SVC-05","Evde bakım ziyaret sorunları","Home-care visit issues",24,24,24,16,12,75,"Geç varış","Late arrival","Eksik ekipman","Missing equipment","Plan değişti","Plan changed","Kayıt gecikmesi","Late record","İletişim yok","No contact"],
  ["SYS-01","Ödeme platformu hata kayıtları","Payment platform error log",48,24,16,8,4,75,"Kart doğrulama","Card verification","Adres kontrolü","Address check","Servis kesintisi","Service outage","Zaman aşımı","Timeout","Tekrar deneme","Retry"],
  ["SYS-02","Giriş sistemi olayları","Sign-in system incidents",35,25,20,12,8,80,"Süresi dolan oturum","Expired session","Yanlış parola","Incorrect password","MFA gecikmesi","MFA delay","Cihaz uyumu","Device compatibility","Hesap kilidi","Account lockout"],
  ["SYS-03","Veri aktarım kalite kontrolleri","Data transfer quality checks",40,20,20,10,10,75,"Eksik kayıt","Missing record","Çift kayıt","Duplicate record","Tarih biçimi","Date format","Bağlantı kesildi","Connection lost","Şema uyumsuzluğu","Schema mismatch"],
  ["SYS-04","E-ticaret başvuru hataları","E-commerce form errors",42,22,16,12,8,75,"Dosya yükleme","File upload","Zorunlu alan","Required field","Oturum düştü","Session lost","Doğrulama","Validation","Mobil görünüm","Mobile layout"],
  ["SYS-05","Stok eşitleme farkları","Inventory sync differences",30,30,20,12,8,80,"Çakışan güncelleme","Conflicting update","Çevrim dışı kayıt","Offline record","Gecikmiş eşitleme","Delayed sync","Yanlış birim","Wrong unit","Yetki hatası","Permission error"],
  ["ADM-01","Satın alma talebi düzeltmeleri","Purchase request corrections",32,24,20,14,10,75,"Eksik teslim yeri","Missing delivery site","Bütçe kodu","Budget code","Onay sahibi","Approver","Şartname","Specification","Miktar","Quantity"],
  ["ADM-02","Aylık rapor tutarsızlıkları","Monthly report discrepancies",45,25,15,10,5,75,"Geç veri","Late data","Yanlış formül","Wrong formula","Eksik birim","Missing department","Tarih aralığı","Date range","Biçim farkı","Format mismatch"],
  ["ADM-03","İşe giriş süreç hataları","Onboarding process errors",24,24,20,16,16,80,"Hesap geç açıldı","Account opened late","Eksik eğitim","Missing training","Ekipman yok","Equipment missing","Rol hatası","Role error","Bildirim gitmedi","Notification missing"],
  ["ADM-04","Masraf formu ret nedenleri","Expense form rejection reasons",52,18,12,10,8,75,"Fiş eksik","Missing receipt","Yanlış para birimi","Wrong currency","Tarih hatası","Date error","Onay gecikti","Approval delay","Kod hatası","Code error"],
  ["ADM-05","Eğitim kayıt uyuşmazlıkları","Training record mismatches",30,25,20,15,10,75,"Katılım işlenmedi","Attendance not recorded","Mükerrer kayıt","Duplicate record","Sertifika adı","Certificate name","Oturum süresi","Session duration","Birim kodu","Department code"],
];

export const qualityScenarios: QualityScenario[] = qualityRows.map((row) => {
  const [shortId, titleTr, titleEn, a, b, c, d, e, target, ...labels] = row;
  const counts = [a,b,c,d,e];
  return {
    id: `QO-${shortId}`,
    pool: poolByPrefix[shortId.slice(0, 3)]!,
    title: tx(titleTr, titleEn), target,
    categories: counts.map((count, index) => ({ id: `QO-${shortId}-C${index + 1}`, count, label: tx(labels[index * 2]!, labels[index * 2 + 1]!) })),
  };
});

export const funnelById = new Map(funnelScenarios.map((scenario) => [scenario.id, scenario]));
export const qualityById = new Map(qualityScenarios.map((scenario) => [scenario.id, scenario]));
export const poolOrder = ["manufacturing", "logistics", "service", "systems", "administration"] as const;

export function v2GameId(moduleId: number) { return moduleId === 1 ? "week-10-problem-funnel-v2" : "week-10-quality-operation-v2"; }
