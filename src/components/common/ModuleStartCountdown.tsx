"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CircleStop, LoaderCircle } from "lucide-react";
import { ModuleGameplayDemo } from "@/components/common/ModuleGameplayDemo";
import { useI18n } from "@/lib/i18n/I18nContext";
import { getRemainingCountdown, MODULE_COUNTDOWN_SECONDS } from "@/lib/moduleCountdown";
import type { ModuleId } from "@/types";

type ModuleBrief = {
  icon: string;
  title: string;
  description?: string;
};

const moduleBriefs: Record<ModuleId, ModuleBrief> = {
  1: {
    icon: "🧩",
    title: "Modül 1: Sistemi Kur",
  },
  2: {
    icon: "🔄",
    title: "Modül 2: Zincirleme Geri Bildirim",
  },
  3: {
    icon: "⬛",
    title: "Modül 3: Kara Kutu Analizi",
  },
  4: {
    icon: "🖼️",
    title: "Modül 4: Sistem Türleri Eşleştirme",
  },
  5: {
    icon: "🎈",
    title: "Modül 5: İlişki Türleri ve Balonlar",
  },
};

const weekThreeModuleOneBrief: Record<"tr" | "en", ModuleBrief> = {
  tr: {
    icon: "🔺",
    title: "Modül 1: Süreç Hiyerarşisi",
    description: "Kartı doğru piramit katmanına bırak.",
  },
  en: {
    icon: "🔺",
    title: "Module 1: Process Hierarchy",
    description: "Drag the card to its correct pyramid layer.",
  },
};

const weekThreeModuleTwoBrief: Record<"tr" | "en", ModuleBrief> = {
  tr: {
    icon: "⬛",
    title: "Modül 2: Kara Kutuda Eksik Adım",
    description: "Eksik adımı seç; süreç zincirini tamamla.",
  },
  en: {
    icon: "⬛",
    title: "Module 2: Missing Step in the Black Box",
    description: "Choose the missing step to complete the process chain.",
  },
};

const weekThreeModuleThreeBrief: Record<"tr" | "en", ModuleBrief> = {
  tr: {
    icon: "◇",
    title: "Modül 3: Akış Diyagramı Sembolleri",
    description: "Sembolü boş şekle bırak; karar dalını takip et.",
  },
  en: {
    icon: "◇",
    title: "Module 3: Flowchart Symbols",
    description: "Drag the symbol into the blank shape; follow the decision branch.",
  },
};

const weekFourModuleOneBrief: Record<"tr" | "en", ModuleBrief> = {
  tr: {
    icon: "🏭",
    title: "Modül 1: Fabrikayı Dönüştür",
    description: "Fabrikayı incele, karar ver; gerekirse 5 saniyede kurtar!",
  },
  en: {
    icon: "🏭",
    title: "Module 1: Transform the Factory",
    description: "Inspect the factory, decide, and rescue it in 5 seconds if needed!",
  },
};

const weekFourModuleTwoBrief: Record<"tr" | "en", ModuleBrief> = {
  tr: {
    icon: "💬",
    title: "Modül 2: Patronun Yaklaşımını Bul",
    description: "Patronun söylediğini oku, yaklaşımını seç!",
  },
  en: {
    icon: "💬",
    title: "Module 2: Find the Boss’s Approach",
    description: "Read the boss's statement and choose the approach!",
  },
};

const weekFourModuleThreeBrief: Record<"tr" | "en", ModuleBrief> = {
  tr: {
    icon: "↔️",
    title: "Modül 3: Sistem Nedir, Ne Değildir?",
    description: "Kartları doğru alana sürükle.",
  },
  en: {
    icon: "↔️",
    title: "Module 3: What Is and Is Not a System?",
    description: "Drag the cards to the correct area.",
  },
};

const weekFiveModuleOneBrief: Record<"tr" | "en", ModuleBrief> = {
  tr: {
    icon: "🕰️",
    title: "Modül 1: Gecikmenin İzinde",
    description: "Haziran sorununu başlatan geçmiş kararı bul; gecikmiş etkilerin ay ay nasıl düzeldiğini izle.",
  },
  en: {
    icon: "🕰️",
    title: "Module 1: Tracing the Delay",
    description: "Find the past decision behind June's problem and watch its delayed effects improve month by month.",
  },
};

const weekFiveModuleTwoBrief: Record<"tr" | "en", ModuleBrief> = {
  tr: {
    icon: "🎯",
    title: "Modül 2: Sorun Avcısı",
    description: "Görevi oku; olay, örüntü veya sistem yapısı olan doğru hedefe dokun.",
  },
  en: {
    icon: "🎯",
    title: "Module 2: Problem Hunter",
    description: "Read the mission and tap the correct event, pattern, or system-structure target.",
  },
};

const weekFiveModuleThreeBrief: Record<"tr" | "en", ModuleBrief> = {
  tr: {
    icon: "⚖️",
    title: "Modül 3: Denge Ustası",
    description: "Göstergeleri izle; sınırlı bütçe ve ekiple sistemi 60 saniye dengede tut.",
  },
  en: {
    icon: "⚖️",
    title: "Module 3: Balance Master",
    description: "Watch the indicators and keep the system balanced for 60 seconds with limited budget and staff.",
  },
};

const weekSixModuleOneBrief: Record<"tr" | "en", ModuleBrief> = {
  tr: { icon: "🏭", title: "1. Akış Operasyonu", description: "Aynı fabrika akışında beş değişkenden eksik olanı bul ve sistemi çalıştır." },
  en: { icon: "🏭", title: "1. Flow Operation", description: "Find the missing one of five variables in the same factory flow and run the system." },
};

const weekSixModuleTwoBrief: Record<"tr" | "en", ModuleBrief> = {
  tr: { icon: "🛠️", title: "2. Simülasyon Tamircisi", description: "Beş farklı vakada doğrulama veya geçerlilik sorununu teşhis et; ardından hatalı model parçasını tek dokunuşla onar." },
  en: { icon: "🛠️", title: "2. Simulation Repairer", description: "Diagnose verification or validation problems across five case types, then repair the faulty model part with one tap." },
};

const weekSixModuleThreeBrief: Record<"tr" | "en", ModuleBrief> = {
  tr: { icon: "🎨", title: "3. Model Ajansı · 10 Proje", description: "On müşterinin isteğini oku ve uygun model türünü tek dokunuşla seç." },
  en: { icon: "🎨", title: "3. Model Agency · 10 Projects", description: "Read ten client requests and choose the right model type with one tap." },
};

const weekSevenModuleOneBrief: Record<"tr" | "en", ModuleBrief> = {
  tr: { icon: "🔁", title: "Modül 1: Döngü İşaretle", description: "Boş işaretlere dokun, döngüyü tamamla." },
  en: { icon: "🔁", title: "Module 1: Sign the Loop", description: "Tap the empty signs and complete the loop." },
};

const weekSevenModuleTwoBrief: Record<"tr" | "en", ModuleBrief> = {
  tr: { icon: "💧", title: "Modül 2: Stok Yarışı", description: "İlk dolacak depoyu tahmin et." },
  en: { icon: "💧", title: "Module 2: Stock Race", description: "Predict which tank will fill first." },
};

const weekSevenModuleThreeBrief: Record<"tr" | "en", ModuleBrief> = {
  tr: { icon: "📈", title: "Modül 3: Grafiğin Devamını Çiz", description: "Grafiğin devamını çiz, sonucu karşılaştır." },
  en: { icon: "📈", title: "Module 3: Draw the Rest", description: "Draw the rest of the graph and compare the result." },
};

const weekEightModuleOneBrief: Record<"tr" | "en", ModuleBrief> = {
  tr: { icon: "🪙", title: "Modül 1: Kriz Toplantısı", description: "3 jetonu paydaşlara dağıt, en iyi dengeyi kur." },
  en: { icon: "🪙", title: "Module 1: Crisis Meeting", description: "Distribute 3 tokens among stakeholders and build the best balance." },
};

const weekEightModuleTwoBrief: Record<"tr" | "en", ModuleBrief> = {
  tr: { icon: "🔎", title: "Modül 2: Kanıt Pazarı", description: "Kanıtları krediyle aç, sonra en uygun çözümü kilitle." },
  en: { icon: "🔎", title: "Module 2: Evidence Market", description: "Spend credits on evidence, then lock the best solution." },
};

const weekNineV1ModuleOneBrief: Record<"tr" | "en", ModuleBrief> = {
  tr: { icon: "🌲", title: "Modül 1: Etki Zinciri", description: "Olayın ilk doğrudan etkisini üç sonuç kartından bul." },
  en: { icon: "🌲", title: "Module 1: Impact Chain", description: "Find the event’s first direct effect among three outcome cards." },
};

const weekNineV1ModuleTwoBrief: Record<"tr" | "en", ModuleBrief> = {
  tr: { icon: "🧺", title: "Modül 2: Kriter Eleği", description: "Atanan senaryonun amacına göre ölçüt kartlarını kabul et veya ele." },
  en: { icon: "🧺", title: "Module 2: Criterion Filter", description: "Accept or reject the assigned scenario’s criterion cards against its goal." },
};

const weekNineV2ModuleOneBrief: Record<"tr" | "en", ModuleBrief> = {
  tr: { icon: "🌲", title: "Modül 1: Etki Zinciri", description: "Orman görselindeki numaralara dokun ve açıklamaları oku. Uygun etkiyi “Bu cevabı seç” ile onayla. 5 aşamayı tamamla." },
  en: { icon: "🌲", title: "Module 1: Impact Chain", description: "Tap numbered points in the forest scene and read their descriptions. Confirm the suitable impact with “Choose this answer”. Complete 5 stages." },
};

const weekNineV2ModuleTwoBrief: Record<"tr" | "en", ModuleBrief> = {
  tr: { icon: "🧳", title: "Modül 2: Kriter Eleği", description: "Mavi çantaya dokunup aç, içindeki ölçütü oku. Çantayı mavi “Kabul Et” ya da kırmızı “Ele” alanına sürükle. 10 kartı tamamla." },
  en: { icon: "🧳", title: "Module 2: Criterion Filter", description: "Tap the blue case to open it and read the criterion. Drag it to the blue “Accept” or red “Reject” area. Complete 10 cards." },
};

const weekElevenModuleOneBrief: Record<"tr" | "en", ModuleBrief> = {
  tr: { icon: "⚖️", title: "Modül 1: Yatırım Terazisi", description: "Maliyet ile biriken faydayı karşılaştır, yatırımın kendini aştığı ilk tam yılı seç." },
  en: { icon: "⚖️", title: "Module 1: Investment Scale", description: "Compare cost with accumulated benefit and choose the first full year that moves into net benefit." },
};

const weekElevenModuleTwoBrief: Record<"tr" | "en", ModuleBrief> = {
  tr: { icon: "🛡️", title: "Modül 2: Kalite Kapısı", description: "İki hattın sağlam ürün oranını karşılaştır ve daha verimli hattı seç." },
  en: { icon: "🛡️", title: "Module 2: Quality Gate", description: "Compare the good-product rates of two lines and choose the more efficient line." },
};

const weekTenModuleOneBrief: Record<"tr" | "en", ModuleBrief> = {
  tr: { icon: "🕵️", title: "Modül 1: Hata Avı", description: "Normal ve sorunlu sahneyi karşılaştır; sorunu açıklayabilecek üç anlamlı farkı seç." },
  en: { icon: "🕵️", title: "Module 1: Error Hunt", description: "Compare the normal and faulty scene; select three meaningful differences that may explain the issue." },
};

const weekTenModuleTwoBrief: Record<"tr" | "en", ModuleBrief> = {
  tr: { icon: "🗂️", title: "Modül 2: Kayıp Peşinde", description: "Dört klasörden üçünü aç; kayıtları karşılaştır ve hedefe göre iki öncelikli problemi seç." },
  en: { icon: "🗂️", title: "Module 2: Follow the Loss", description: "Open three of four folders, compare their records, and choose two priorities for the stated goal." },
};

const weekTenLegacyModuleTwoBriefs: Record<"v1" | "v2" | "v3", Record<"tr" | "en", ModuleBrief>> = {
  v1: {
    tr: { icon: "📊", title: "Modül 2: Pareto Yapbozu", description: "Pareto verilerini incele ve en önemli sorunları belirle." },
    en: { icon: "📊", title: "Module 2: Pareto Puzzle", description: "Review the Pareto data and identify the most important issues." },
  },
  v2: {
    tr: { icon: "⚙️", title: "Modül 2: Kalite Operasyonu", description: "Hedefe ulaşmak için en etkili kalite iyileştirmelerini seç." },
    en: { icon: "⚙️", title: "Module 2: Quality Operation", description: "Choose the most effective quality improvements for the target." },
  },
  v3: {
    tr: { icon: "🁢", title: "Modül 2: Domino Etkisi", description: "Etki taşlarını sırala, hedefi karşılayan son taşı seç ve zinciri çalıştır." },
    en: { icon: "🁢", title: "Module 2: Domino Effect", description: "Order the impact tiles, choose the last tile that meets the target, and run the chain." },
  },
};

type ModuleStartCountdownProps = {
  weekId?: number;
  moduleId: ModuleId;
  weekNineVersion?: "v1" | "v2";
  weekTenVersion?: "v1" | "v2" | "v3" | "v4";
  startedAt: string;
  onComplete: () => void;
  onCancel?: () => void;
  canceling?: boolean;
};

const weekThirteenBriefs: Record<1 | 2, Record<"tr" | "en", ModuleBrief>> = {
  1: {
    tr: { icon: "🛠️", title: "Modül 1: Tasarla ve Test Et", description: "Üç parça seç ve aracı parkurda test et." },
    en: { icon: "🛠️", title: "Module 1: Design and Test", description: "Choose three parts and test the vehicle on the track." },
  },
  2: {
    tr: { icon: "🏗️", title: "Modül 2: Zaman Mimarı", description: "İş çubuklarını yerleştir ve inşaatı başlat." },
    en: { icon: "🏗️", title: "Module 2: Time Architect", description: "Place task bars and start construction." },
  },
};

const weekFourteenBriefs: Record<1 | 2, Record<"tr" | "en", ModuleBrief>> = {
  1: { tr: { icon: "◈", title: "Modül 1: Parça Birleştirici", description: "Birleşebilen iki parçayı birleştir." }, en: { icon: "◈", title: "Module 1: Part Integrator", description: "Join two parts that can be combined." } },
  2: { tr: { icon: "◇", title: "Modül 2: Değer Cerrahı", description: "İşlevi koru, gereksiz maliyeti çıkar." }, en: { icon: "◇", title: "Module 2: Value Surgeon", description: "Preserve function; remove needless cost." } },
};

export function ModuleStartCountdown({ weekId = 1, moduleId, weekNineVersion = "v1", weekTenVersion = "v4", startedAt, onComplete, onCancel, canceling = false }: ModuleStartCountdownProps) {
  const { locale } = useI18n();
  const [timeLeft, setTimeLeft] = useState(() => getRemainingCountdown(startedAt));
  const [visible, setVisible] = useState(() => getRemainingCountdown(startedAt) > 0);
  const current = weekId === 14 && (moduleId === 1 || moduleId === 2)
    ? weekFourteenBriefs[moduleId][locale]
    : weekId === 13 && (moduleId === 1 || moduleId === 2)
    ? weekThirteenBriefs[moduleId][locale]
    : weekId === 3 && moduleId === 1
    ? weekThreeModuleOneBrief[locale]
    : weekId === 3 && moduleId === 2
      ? weekThreeModuleTwoBrief[locale]
      : weekId === 3 && moduleId === 3
        ? weekThreeModuleThreeBrief[locale]
      : weekId === 4 && moduleId === 1
        ? weekFourModuleOneBrief[locale]
      : weekId === 4 && moduleId === 2
        ? weekFourModuleTwoBrief[locale]
      : weekId === 4 && moduleId === 3
        ? weekFourModuleThreeBrief[locale]
      : weekId === 5 && moduleId === 1
        ? weekFiveModuleOneBrief[locale]
      : weekId === 5 && moduleId === 2
        ? weekFiveModuleTwoBrief[locale]
      : weekId === 5 && moduleId === 3
        ? weekFiveModuleThreeBrief[locale]
      : weekId === 6 && moduleId === 1
        ? weekSixModuleOneBrief[locale]
      : weekId === 6 && moduleId === 2
        ? weekSixModuleTwoBrief[locale]
      : weekId === 6 && moduleId === 3
        ? weekSixModuleThreeBrief[locale]
      : weekId === 7 && moduleId === 1
        ? weekSevenModuleOneBrief[locale]
      : weekId === 7 && moduleId === 2
        ? weekSevenModuleTwoBrief[locale]
      : weekId === 7 && moduleId === 3
        ? weekSevenModuleThreeBrief[locale]
      : weekId === 8 && moduleId === 1
        ? weekEightModuleOneBrief[locale]
      : weekId === 8 && moduleId === 2
        ? weekEightModuleTwoBrief[locale]
      : weekId === 9 && moduleId === 1
        ? (weekNineVersion === "v2" ? weekNineV2ModuleOneBrief : weekNineV1ModuleOneBrief)[locale]
      : weekId === 9 && moduleId === 2
        ? (weekNineVersion === "v2" ? weekNineV2ModuleTwoBrief : weekNineV1ModuleTwoBrief)[locale]
      : weekId === 10 && moduleId === 1
        ? weekTenModuleOneBrief[locale]
      : weekId === 10 && moduleId === 2
        ? weekTenVersion === "v4" ? weekTenModuleTwoBrief[locale] : weekTenLegacyModuleTwoBriefs[weekTenVersion][locale]
      : weekId === 11 && moduleId === 1
        ? weekElevenModuleOneBrief[locale]
      : weekId === 11 && moduleId === 2
        ? weekElevenModuleTwoBrief[locale]
      : moduleBriefs[moduleId];

  useEffect(() => {
    function syncWithSessionStart() {
      const remaining = getRemainingCountdown(startedAt);
      setTimeLeft(remaining);
      if (remaining === 0) setVisible(false);
    }

    syncWithSessionStart();
    const timer = window.setInterval(syncWithSessionStart, 200);
    return () => window.clearInterval(timer);
  }, [startedAt]);

  return <AnimatePresence onExitComplete={onComplete}>
    {visible && <motion.div
      className="module-start-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="module-start-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: .38 }}
    >
      <motion.section
        className="module-start-card"
        initial={{ opacity: 0, scale: .9, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: .94, y: -12 }}
        transition={{ type: "spring", stiffness: 230, damping: 24 }}
      >
        <span className="module-start-eyebrow">{(weekId === 9 || weekId === 13 || weekId === 14) && locale === "en" ? `How to play · ${MODULE_COUNTDOWN_SECONDS} seconds` : `Nasıl oynanır? · ${MODULE_COUNTDOWN_SECONDS} saniye`}</span>
        <div className="module-start-heading">
          <motion.span className="module-start-icon" aria-hidden="true" animate={{ rotate: [0, -5, 5, 0], scale: [1, 1.06, 1] }} transition={{ duration: 2.2, repeat: Infinity }}>{current.icon}</motion.span>
          <h1 id="module-start-title">{current.title}</h1>
        </div>
        {current.description && <p className="module-start-description">{current.description}</p>}
        <ModuleGameplayDemo weekId={weekId} moduleId={moduleId} weekNineVersion={weekNineVersion} weekTenVersion={weekTenVersion} startedAt={startedAt} />
        <div
          className="module-start-counter"
          style={{ "--countdown-progress": `${timeLeft * (360 / MODULE_COUNTDOWN_SECONDS)}deg` } as CSSProperties}
          aria-live="assertive"
          aria-label={(weekId === 9 || weekId === 13 || weekId === 14) && locale === "en" ? `${timeLeft} seconds remaining` : `${timeLeft} saniye kaldı`}
        >
          <span key={timeLeft}>{timeLeft}</span>
        </div>
        <strong className="module-start-status">{(weekId === 9 || weekId === 13 || weekId === 14) && locale === "en" ? "Get ready, starting…" : "Hazır olun, başlıyor…"}</strong>
        {onCancel && <button type="button" className="module-start-cancel" disabled={canceling} onClick={onCancel}>
          {canceling ? <LoaderCircle size={18} className="animate-spin" /> : <CircleStop size={18} />}
          Başlatmayı İptal Et
        </button>}
      </motion.section>
    </motion.div>}
  </AnimatePresence>;
}
