import { BarChart3, Boxes, CalendarRange, CheckCircle2, Factory, FileSearch, Funnel, Gauge, Gavel, History, Layers3, ListChecks, Network, Play, RefreshCw, RotateCcw, Scale, ScanSearch, ShieldCheck, Shapes, Square, Target, Trees, UsersRound, Workflow, Wrench } from "lucide-react";
import type { ComponentType } from "react";
import type { ModuleId } from "@/types";
import { useI18n } from "@/lib/i18n/I18nContext";

const weeks = Array.from({ length: 14 }, (_, index) => index + 1);

export const weekOneModules: Array<{
  id: ModuleId;
  title: string;
  subtitle: string;
  description: string;
  Icon: ComponentType<{ size?: number }>;
}> = [
  { id: 1, title: "Sistemi Kur", subtitle: "Sistem anatomisi", description: "Bir sistemin dokuz temel parçasını doğru konumlara yerleştir.", Icon: Boxes },
  { id: 2, title: "İlişki Ağını Çalıştır", subtitle: "10 kartlık nedensellik zinciri", description: "Değişimlerin sistem boyunca hangi yönde ilerlediğini kaydırarak belirle.", Icon: Network },
  { id: 3, title: "Kara Kutuyu Aç", subtitle: "Süreç analizi", description: "Girdi ve çıktıyı bağlayan dönüşüm sürecini on farklı sistemde keşfet.", Icon: ScanSearch },
  { id: 4, title: "Sistem Türlerini Eşleştir", subtitle: "Görsel sınıflandırma", description: "On sistem türünü onları temsil eden görsellerle eşleştir.", Icon: Shapes },
  { id: 5, title: "İlişki Balonlarını Patlat", subtitle: "İlişki türleri", description: "Süzülen ifadeleri altı ilişki türünden doğru iğneyle eşleştir.", Icon: Target },
];

const weekThreeModules: typeof weekOneModules = [
  { id: 1, title: "Süreç Hiyerarşisi", subtitle: "5 piramitlik süreç oyunu", description: "Temel süreç, alt süreç ve faaliyet örneklerini doğru piramit katmanlarına yerleştir.", Icon: Layers3 },
  { id: 2, title: "Kara Kutuda Eksik Adım", subtitle: "10 süreç zinciri", description: "Süreç zincirindeki eksik adımı üç seçenek arasından bularak kara kutuyu aç.", Icon: Workflow },
  { id: 3, title: "Akış Diyagramı Sembolleri", subtitle: "Kolaydan zora sembol yerleştirme", description: "Akış diyagramındaki eksik şekilleri doğru sembollerle tamamla.", Icon: Workflow },
];

const weekFourModules: typeof weekOneModules = [
  { id: 1, title: "Fabrikayı Dönüştür", subtitle: "3 aşama · 5 sistem kararı", description: "Fabrikayı incele, üç sistem modeline göre karar ver ve gerektiğinde 5 saniyede kurtar.", Icon: Factory },
  { id: 2, title: "Patronun Yaklaşımını Bul", subtitle: "10 farklı yönetici sözü", description: "Yöneticinin kullandığı sistem yaklaşımını dört seçenek arasından belirle.", Icon: UsersRound },
  { id: 3, title: "Sistem Nedir, Ne Değildir?", subtitle: "6 kartlık sınıflandırma", description: "Sistem düşüncesine uygun ifadeleri Sistemdir veya Uygun değil alanına yerleştir.", Icon: ListChecks },
];

const weekFiveModules: typeof weekOneModules = [
  { id: 1, title: "Gecikmenin İzinde", subtitle: "5 aşama · 25 vakalık gecikme analizi", description: "Haziran'daki sonucu başlatan geçmiş kararı bul; gecikmiş etkilerin ay ay dönüşümünü izle.", Icon: History },
  { id: 2, title: "Sorun Avcısı", subtitle: "3 seviye · 90 hedeflik arcade", description: "Olay, davranış örüntüsü ve sistem yapısı hedeflerini doğru görevde yakala.", Icon: Target },
  { id: 3, title: "Denge Ustası", subtitle: "60 saniyelik sistem kontrol odası", description: "Sınırlı kaynak ve gecikmeli etkiler altında üretim sistemini dengede tut.", Icon: Gauge },
];

const weekSixModules: typeof weekOneModules = [
  { id: 1, title: "1. Akış Operasyonu", subtitle: "5 soru · 30 stok-akış senaryosu", description: "Aynı fabrika akışında üretim, sevkiyat, son stok, süre ve başlangıç değerlerini bul.", Icon: Workflow },
  { id: 2, title: "2. Simülasyon Tamircisi", subtitle: "5 vaka · teşhis, onarım ve görsel test", description: "Kod hatasıyla model varsayımını ayır; sekiz farklı araçla bozuk simülasyonu doğrudan onar.", Icon: Wrench },
  { id: 3, title: "3. Model Ajansı", subtitle: "10 proje / 24 müşterilik havuz", description: "Müşteri ihtiyacına en uygun fiziksel, analog, şematik veya matematiksel model aracını seç.", Icon: Shapes },
];

const weekSevenModules: typeof weekOneModules = [
  { id: 1, title: "Döngü İşaretle", subtitle: "5 aşama · boş işaretlerden R/B döngüsüne", description: "Boş ilişki rozetlerini + veya − ile doldur; döngünün pekiştirici mi dengeleyici mi olduğunu bul.", Icon: RefreshCw },
  { id: 2, title: "Stok Yarışı", subtitle: "5 yarış · Giriş ve Çıkış akışları", description: "Başlangıç stoklarıyla Giriş ve Çıkış değerlerini karşılaştır; hedefe ilk ulaşacak depoyu tahmin et.", Icon: Gauge },
  { id: 3, title: "Grafiğin Devamını Çiz", subtitle: "5 davranış · parmakla gelecek tahmini", description: "Geçmiş eğrisini incele, geleceği çiz ve gerçek sistem davranışıyla karşılaştır.", Icon: BarChart3 },
];

const weekEightModules: typeof weekOneModules = [
  { id: 1, title: "Kriz Toplantısı", subtitle: "5 kriz · karar dengesi", description: "3 karar jetonunu dağıt, en iyi dengeyi kur.", Icon: Gavel },
  { id: 2, title: "Kanıt Pazarı", subtitle: "5 vaka · 100 kredi", description: "Kanıtları aç, sonra en iyi çözümü seç.", Icon: FileSearch },
];

const weekNineModules: typeof weekOneModules = [
  { id: 1, title: "Etki Zinciri", subtitle: "5 halka · 25 olay · 20 puan/doğru", description: "Orman sahnesindeki numaralara dokun, açıklamayı oku ve “Bu cevabı seç” ile yanıtla. Beş aşamayı tamamla.", Icon: Trees },
  { id: 2, title: "Kriter Eleği", subtitle: "10 kart · 5 havuz · 10 puan/doğru", description: "Numaralı mavi çantayı aç, ölçütü oku ve çantayı mavi Kabul Et ya da kırmızı Ele alanına sürükle. On kartı tamamla.", Icon: Funnel },
];

const weekElevenModules: typeof weekOneModules = [
  { id: 1, title: "Yatırım Terazisi", subtitle: "5 yatırım · geri ödeme yılı", description: "Yatırım maliyeti ile yıllık faydayı karşılaştır; net faydaya geçilen ilk tam yılı bul.", Icon: Scale },
  { id: 2, title: "Kalite Kapısı", subtitle: "5 vaka · sağlam ürün oranı", description: "İki üretim hattının sağlam ürün oranlarını karşılaştır ve daha verimli hattı seç.", Icon: ShieldCheck },
];

const weekTenModules: typeof weekOneModules = [
  { id: 1, title: "Hata Avı", subtitle: "5 vaka · her havuzdan 1 · 100 puan", description: "Normal ve sorunlu süreci karşılaştır; sorunu açıklayabilecek üç anlamlı farkı kanıtla seç.", Icon: Workflow },
  { id: 2, title: "Kayıp Peşinde", subtitle: "5 vaka · 4 dosyadan 3'ünü incele · 100 puan", description: "Üç dosyadaki olay ve kayıp kayıtlarını karşılaştır; verilen amaca göre iki öncelikli problem seç.", Icon: FileSearch },
];

const weekThirteenModules: typeof weekOneModules = [
  { id: 1, title: "\u0054asarla ve Test Et", subtitle: "5 g\u00f6rev \u00b7 prototip tasar\u0131m\u0131", description: "Ara\u00e7 par\u00e7alar\u0131n\u0131 se\u00e7, farkl\u0131 arazi ko\u015fullar\u0131nda tasar\u0131m\u0131n\u0131 test et.", Icon: Wrench },
  { id: 2, title: "Zaman Mimarı", subtitle: "5 proje \u00b7 Gantt planlama", description: "Faaliyetleri ba\u011f\u0131ml\u0131l\u0131k, ekip ve teslim s\u00fcresine g\u00f6re zamanla.", Icon: CalendarRange },
];

export function WeekSelector({ activeWeek, onChange, disabled }: { activeWeek: number; onChange: (week: number) => void; disabled?: boolean }) {
  return (
    <div className="week-tabs dashboard-week-tabs" role="tablist" aria-label="Ders haftası">
      {weeks.map((week) => (
        <button
          key={week}
          type="button"
          role="tab"
          aria-selected={activeWeek === week}
          disabled={disabled}
          className={`week-tab ${activeWeek === week ? "active" : ""}`}
          onClick={() => onChange(week)}
        >
          Hafta {week}
        </button>
      ))}
    </div>
  );
}

type ModuleSelectorProps = {
  activeWeek: number;
  activeModule: ModuleId;
  moduleStage: number;
  isModuleStarted: boolean;
  currentModuleTurn: number;
  moduleTurnCounters: Record<string, number>;
  submittedCount: number;
  totalStudents: number;
  disabled?: boolean;
  onStart: (module: ModuleId) => void;
  onFinish: (module: ModuleId) => void;
  onViewResults: () => void;
};

export function ModuleSelector({ activeWeek, activeModule, moduleStage, isModuleStarted, currentModuleTurn, moduleTurnCounters, submittedCount, totalStudents, disabled, onStart, onFinish, onViewResults }: ModuleSelectorProps) {
  const { locale } = useI18n();
  if (activeWeek !== 1 && activeWeek !== 3 && activeWeek !== 4 && activeWeek !== 5 && activeWeek !== 6 && activeWeek !== 7 && activeWeek !== 8 && activeWeek !== 9 && activeWeek !== 10 && activeWeek !== 11 && activeWeek !== 13) {
    return (
      <div className="coming-soon-card" role="status">
        <span aria-hidden="true">🚧</span>
        <div><strong>Hafta {activeWeek} hazırlık aşamasında</strong><p>Bu haftanın modülleri ve interaktif içerikleri yakında eklenecektir.</p></div>
      </div>
    );
  }

  const modules = activeWeek === 1 ? weekOneModules : activeWeek === 3 ? weekThreeModules : activeWeek === 4 ? weekFourModules : activeWeek === 5 ? weekFiveModules : activeWeek === 6 ? weekSixModules : activeWeek === 7 ? weekSevenModules : activeWeek === 8 ? weekEightModules : activeWeek === 9 ? weekNineModules : activeWeek === 10 ? weekTenModules : activeWeek === 11 ? weekElevenModules : weekThirteenModules;

  return (
    <div className="dashboard-module-list" role="list" aria-label={`Hafta ${activeWeek} modülleri`}>
      {modules.map(({ id, title, description, Icon }) => {
        const displayTitle = activeWeek === 9 && locale === "en" ? (id === 1 ? "Impact Chain" : "Criterion Filter") : title;
        const week9Description = activeWeek === 9 && locale === "en"
          ? id === 1
            ? "Tap a numbered point in the forest scene, read its description, and answer with “Choose this answer”. Complete five stages."
            : "Open a numbered blue case, read the criterion, then drag it to the blue Accept or red Reject area. Complete ten cards."
          : description;
        const week10Title = activeWeek === 10 && locale === "en" ? (id === 1 ? "Error Hunt" : "Follow the Loss") : title;
        const week10Description = activeWeek === 10 && locale === "en"
          ? id === 1
            ? "Compare a normal and faulty process; select three meaningful differences that could explain the issue."
            : "Open three of four files, compare their records, and choose two priorities for the stated goal."
          : description;
        const week13Title = activeWeek === 13 && locale === "en" ? (id === 1 ? "Design and Test" : "Time Architect") : title;
        const week13Description = activeWeek === 13 && locale === "en"
          ? id === 1
            ? "Choose vehicle parts and test the design across different terrain conditions."
            : "Schedule activities around dependencies, crew limits, and the delivery deadline."
          : description;
        const isActive = activeModule === id;
        const isLive = isActive && isModuleStarted;
        const isFinished = isActive && !isModuleStarted && moduleStage >= 3;
        const moduleTurn = Number(moduleTurnCounters[`${activeWeek}:${id}`] ?? 0);
        const hasPlayed = moduleTurn > 0;
        const everyoneCompleted = isLive && totalStudents > 0 && submittedCount >= totalStudents;
        return (
          <article className={`dashboard-module-row ${activeWeek === 9 ? "week9-module-row" : activeWeek === 10 ? "week10-module-row" : ""} ${isActive ? "active" : ""} ${isLive ? "live" : ""}`} key={id} role="listitem">
            <span className="dashboard-module-number">{String(id).padStart(2, "0")}</span>
            <span className="dashboard-module-icon"><Icon size={25} /></span>
            <h2>{activeWeek === 10 ? week10Title : week13Title !== title ? week13Title : displayTitle}</h2>
            {activeWeek === 9 && <p className="week9-module-description">{week9Description}</p>}
            {activeWeek === 10 && <p className="week10-module-description">{week10Description}</p>}
            {activeWeek === 13 && <p className="week10-module-description">{week13Description}</p>}
            {isLive && <span className={`module-progress-badge ${everyoneCompleted ? "complete" : ""}`} aria-live="polite">
              {everyoneCompleted ? <><CheckCircle2 size={17} /> {currentModuleTurn}. Oynanış: Herkes Tamamladı!</> : <><UsersRound size={17} /> {currentModuleTurn}. Oynanış: {submittedCount} / {totalStudents}</>}
            </span>}
            {!isLive && hasPlayed && !isFinished && <span className="module-progress-badge complete"><CheckCircle2 size={17} /> {moduleTurn}. Oynanış</span>}
            <div className="dashboard-module-actions">
              {isLive ? <span className="on-air-badge"><i /> Canlı Yayında</span> : isFinished ? <><span className="results-open-badge"><CheckCircle2 size={18} /> {currentModuleTurn}. Oynanış Sonuçları</span><button type="button" className="row-action" disabled={disabled} onClick={onViewResults}><BarChart3 size={18} /> Sonuçları Gör</button><button type="button" className="row-action start" disabled={disabled || isModuleStarted} onClick={() => onStart(id)}><RotateCcw size={18} /> Tekrar Başlat</button></> : <button type="button" className="row-action start" disabled={disabled || isModuleStarted} onClick={() => onStart(id)}>{hasPlayed ? <RotateCcw size={18} /> : <Play size={19} fill="currentColor" />} {hasPlayed ? "Tekrar Başlat" : "Başlat"}</button>}
              {isLive && <button type="button" className="row-action finish" disabled={disabled} onClick={() => onFinish(id)}><Square size={18} fill="currentColor" /> Bitir &amp; Sonuçları Açıkla</button>}
            </div>
          </article>
        );
      })}
    </div>
  );
}
