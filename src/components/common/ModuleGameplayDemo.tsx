"use client";

import { MotionConfig, motion } from "framer-motion";
import Image from "next/image";
import { Box, Calculator, GitBranch, MousePointer2, Waves } from "lucide-react";
import { type ReactNode, type RefObject, useEffect, useRef, useState } from "react";
import { BossPortrait } from "@/components/modules/Week4_BossApproach/BossPortrait";
import { FlowSymbolShape } from "@/components/modules/Week3_FlowchartSymbols/FlowSymbolShape";
import type { FlowSymbol } from "@/components/modules/Week3_FlowchartSymbols/flowchartContent";
import { useI18n } from "@/lib/i18n/I18nContext";
import type { ModuleId } from "@/types";
import { WeekElevenInvestmentScaleVisual, WeekElevenQualityLineVisual } from "@/components/modules/Week11_Visuals";
import { qualityCases } from "@/components/modules/Week11_QualityGate/qualityGateContent";
import { PartArt } from "@/components/modules/Week13Visuals";
import { timeCases, timeTaskNames } from "@/components/modules/Week13_TimeArchitect/timeContent";
import { designParts } from "@/components/modules/Week13_DesignAndTest/designContent";
import { ProductScene, PartGlyph } from "@/components/modules/Week14/Visuals";
import week14Styles from "@/components/modules/Week14/week14.module.css";
import { MODULE_COUNTDOWN_SECONDS } from "@/lib/moduleCountdown";

const loop = { duration: 3.2, repeat: Infinity, repeatDelay: .35, ease: "easeInOut" as const };

const weekThreeLoop = { duration: 8.4, repeat: Infinity, ease: "easeInOut" as const };

const weekThreeFlowLoop = { duration: 5.6, repeat: Infinity, ease: "easeInOut" as const };

type RelativeRect = { left: number; top: number; width: number; height: number };

type FlowDemoLayout = {
  decision: RelativeRect;
  process: RelativeRect;
  target: RelativeRect;
};

type SystemDemoLayout = {
  correct: RelativeRect;
  wrong: RelativeRect;
  system: RelativeRect;
  trash: RelativeRect;
};

function useMeasuredDemoTargets(containerRef: RefObject<HTMLElement | null>, targetsRef: RefObject<Array<HTMLElement | null>>) {
  const [points, setPoints] = useState<Array<{ x: number; y: number } | null>>([]);
  useEffect(() => {
    const measure = () => {
      const container = containerRef.current;
      if (!container) return;
      const bounds = container.getBoundingClientRect();
      setPoints(targetsRef.current.map((target) => {
        if (!target || !bounds.width || !bounds.height) return null;
        const rect = target.getBoundingClientRect();
        return { x: rect.left - bounds.left + rect.width / 2, y: rect.top - bounds.top + rect.height / 2 };
      }));
    };
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    if (containerRef.current) observer?.observe(containerRef.current);
    targetsRef.current.forEach((target) => { if (target) observer?.observe(target); });
    window.addEventListener("resize", measure);
    return () => { observer?.disconnect(); window.removeEventListener("resize", measure); };
  }, [containerRef, targetsRef]);
  return points;
}

function getRelativeRect(container: DOMRect, element: Element): RelativeRect {
  const rect = element.getBoundingClientRect();
  return { left: rect.left - container.left, top: rect.top - container.top, width: rect.width, height: rect.height };
}

function useFlowDemoLayout() {
  const demoRef = useRef<HTMLDivElement>(null);
  const decisionPaletteRef = useRef<HTMLSpanElement>(null);
  const processPaletteRef = useRef<HTMLSpanElement>(null);
  const decisionSlotRef = useRef<SVGPolygonElement>(null);
  const [layout, setLayout] = useState<FlowDemoLayout | null>(null);

  useEffect(() => {
    const measure = () => {
      const demo = demoRef.current;
      const decision = decisionPaletteRef.current;
      const process = processPaletteRef.current;
      const target = decisionSlotRef.current;
      if (!demo || !decision || !process || !target) return;

      const demoRect = demo.getBoundingClientRect();
      if (!demoRect.width || !demoRect.height) return;
      setLayout({
        decision: getRelativeRect(demoRect, decision),
        process: getRelativeRect(demoRect, process),
        target: getRelativeRect(demoRect, target),
      });
    };

    measure();
    const elements = [demoRef.current, decisionPaletteRef.current, processPaletteRef.current, decisionSlotRef.current].filter(Boolean) as Element[];
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    elements.forEach((element) => observer?.observe(element));
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return { demoRef, decisionPaletteRef, processPaletteRef, decisionSlotRef, layout };
}

function useSystemDemoLayout() {
  const demoRef = useRef<HTMLDivElement>(null);
  const correctCardRef = useRef<HTMLSpanElement>(null);
  const wrongCardRef = useRef<HTMLSpanElement>(null);
  const systemTargetRef = useRef<HTMLDivElement>(null);
  const trashTargetRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<SystemDemoLayout | null>(null);

  useEffect(() => {
    const measure = () => {
      const demo = demoRef.current;
      const correct = correctCardRef.current;
      const wrong = wrongCardRef.current;
      const system = systemTargetRef.current;
      const trash = trashTargetRef.current;
      if (!demo || !correct || !wrong || !system || !trash) return;
      const demoRect = demo.getBoundingClientRect();
      if (!demoRect.width || !demoRect.height) return;
      setLayout({
        correct: getRelativeRect(demoRect, correct),
        wrong: getRelativeRect(demoRect, wrong),
        system: getRelativeRect(demoRect, system),
        trash: getRelativeRect(demoRect, trash),
      });
    };

    measure();
    const elements = [demoRef.current, correctCardRef.current, wrongCardRef.current, systemTargetRef.current, trashTargetRef.current].filter(Boolean) as Element[];
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    elements.forEach((element) => observer?.observe(element));
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return { demoRef, correctCardRef, wrongCardRef, systemTargetRef, trashTargetRef, layout };
}

const weekThreeDemoCopy = {
  tr: {
    hierarchy: { pool: "Kart havuzu", activity: "İş emri", core: "Temel süreç", subprocess: "Alt süreç", task: "Faaliyet", correct: "✓", wrong: "×" },
    missing: { first: "Sipariş", last: "Paketle", correct: "Raftan topla", wrong: "Rapor hazırla", alternative: "Tedarikçi ara" },
    flow: { start: "Başla", check: "Kontrol?", yes: "Evet", no: "Hayır", update: "Güncelle", end: "Bitir", return: "dön", decision: "Karar", process: "İşlem" },
  },
  en: {
    hierarchy: { pool: "Card pool", activity: "Work order", core: "Core process", subprocess: "Sub-process", task: "Activity", correct: "✓", wrong: "×" },
    missing: { first: "Order", last: "Pack", correct: "Pick item", wrong: "Write report", alternative: "Find supplier" },
    flow: { start: "Start", check: "Check?", yes: "Yes", no: "No", update: "Update", end: "End", return: "return", decision: "Decision", process: "Process" },
  },
} as const;

const weekFourDemoCopy = {
  tr: {
    factoryPrompt: "Fabrikayı incele, karar ver; gerekirse 5 saniyede kurtar!",
    machine: "Makine",
    sensor: "Sensör",
    workers: "Çalışanlar",
    machineInfo: "iş tekrarı",
    sensorInfo: "akışta yığılma",
    workersInfo: "görevler belirsiz",
    wrongDecision: "Hızı artır",
    rightDecision: "Görevleri düzenle",
    jammed: "Hat sıkıştı!",
    rescue: "Kurtarma 5.0",
    repaired: "Akış düzeldi ✓",
    factoryFlow: "İncele → Karar ver → Kurtar",
    bossQuote: "Yeni yöntemi deneyip sonuçlarını ölçelim.",
    experimental: "Deneysel Yaklaşım",
    otherApproach: "Mekanik Yaklaşım",
    analytical: "Analitik Yaklaşım",
    reductionist: "İndirgemeci Yaklaşım",
    systemIs: "Sistemdir",
    systemIsNot: "Uygun değil",
    correctCard: "Parçalar ilişkilidir",
    wrongCard: "Çevre önemsizdir",
    drag: "Kartları doğru alana sürükle.",
  },
  en: {
    factoryPrompt: "Inspect the factory, decide, and rescue it in 5 seconds if needed!",
    machine: "Machine",
    sensor: "Sensor",
    workers: "Workers",
    machineInfo: "duplicate work",
    sensorInfo: "flow buildup",
    workersInfo: "unclear roles",
    wrongDecision: "Increase speed",
    rightDecision: "Organize roles",
    jammed: "Line jammed!",
    rescue: "Rescue 5.0",
    repaired: "Flow restored ✓",
    factoryFlow: "Inspect → Decide → Rescue",
    bossQuote: "Let’s test the new method and measure the results.",
    experimental: "Experimental Approach",
    otherApproach: "Mechanical Approach",
    analytical: "Analytical Approach",
    reductionist: "Reductionist Approach",
    systemIs: "System",
    systemIsNot: "Not suitable",
    correctCard: "Parts are connected",
    wrongCard: "The environment is irrelevant",
    drag: "Drag the cards to the correct area.",
  },
} as const;

function ModuleOneDemo() {
  return <div className="module-demo module-demo-one" aria-hidden="true">
    <motion.div
      className="module-demo-card"
      animate={{ x: ["0%", "0%", "220%", "220%", "0%"], scale: [1, 1.04, .94, .94, 1], opacity: [1, 1, 1, .35, 1] }}
      transition={{ ...loop, times: [0, .18, .55, .78, 1] }}
    >Girdi</motion.div>
    <motion.div
      className="module-demo-slot"
      animate={{ borderColor: ["#94a3b8", "#94a3b8", "#10b981", "#10b981", "#94a3b8"], backgroundColor: ["#f8fafc", "#f8fafc", "#d1fae5", "#d1fae5", "#f8fafc"] }}
      transition={{ ...loop, times: [0, .4, .58, .8, 1] }}
    >
      <motion.span animate={{ opacity: [0, 0, 1, 1, 0], scale: [.5, .5, 1.2, 1, .5] }} transition={{ ...loop, times: [0, .48, .62, .8, 1] }}>✓</motion.span>
    </motion.div>
    <div className="module-demo-arrow">→</div>
    <motion.span className="demo-hand demo-hand-one" animate={{ x: [0, 0, 220, 220, 0], y: [0, -5, -5, -5, 0], scale: [1, .9, 1, 1, 1] }} transition={{ ...loop, times: [0, .18, .55, .78, 1] }}>👆</motion.span>
  </div>;
}

function ModuleTwoDemo() {
  return <div className="module-demo module-demo-two" aria-hidden="true">
    <motion.div className="relation-demo-scene" animate={{ opacity: [1, 1, 0, 0, 1] }} transition={{ duration: 6, repeat: Infinity, times: [0, .43, .5, .93, 1] }}>
      <span className="relation-demo-trigger">Fiyat ↑</span>
      <div className="relation-demo-deck negative"><motion.div className="relation-demo-front" animate={{ x: [0, -96, -96, 0], rotate: [0, -8, -8, 0], opacity: [1, 1, 0, 1] }} transition={{ duration: 3, repeat: Infinity, times: [0, .48, .78, 1] }}><span>Talep ↓</span></motion.div></div>
      <motion.span className="demo-hand relation-demo-hand" animate={{ x: [0, -96, -96, 0], rotate: [0, -18, -18, 0] }} transition={{ duration: 3, repeat: Infinity, times: [0, .48, .78, 1] }}>👆</motion.span>
      <b className="relation-demo-sign negative">Negatif −</b>
    </motion.div>
    <motion.div className="relation-demo-scene" animate={{ opacity: [0, 0, 1, 1, 0] }} transition={{ duration: 6, repeat: Infinity, times: [0, .43, .5, .93, 1] }}>
      <span className="relation-demo-trigger">Reklam ↑</span>
      <div className="relation-demo-deck positive"><motion.div className="relation-demo-front" animate={{ x: [0, 96, 96, 0], rotate: [0, 8, 8, 0], opacity: [1, 1, 0, 1] }} transition={{ duration: 3, repeat: Infinity, times: [0, .48, .78, 1] }}><span>Satış ↑</span></motion.div></div>
      <motion.span className="demo-hand relation-demo-hand" animate={{ x: [0, 96, 96, 0], rotate: [0, 18, 18, 0] }} transition={{ duration: 3, repeat: Infinity, times: [0, .48, .78, 1] }}>👆</motion.span>
      <b className="relation-demo-sign positive">Pozitif +</b>
    </motion.div>
  </div>;
}

function ModuleThreeDemo() {
  return <div className="module-demo module-demo-three" aria-hidden="true">
    <span className="black-box-input">🌾 Buğday</span>
    <motion.div className="black-box-core" animate={{ backgroundColor: ["#0f172a", "#0f172a", "#fbbf24", "#fbbf24", "#0f172a"] }} transition={{ ...loop, times: [0, .4, .58, .8, 1] }}>
      <motion.b animate={{ opacity: [1, 1, 0, 0, 1] }} transition={{ ...loop, times: [0, .4, .48, .82, 1] }}>?</motion.b>
      <motion.small animate={{ opacity: [0, 0, 1, 1, 0], scale: [.8, .8, 1, 1, .8] }} transition={{ ...loop, times: [0, .44, .58, .82, 1] }}>Öğütme</motion.small>
    </motion.div>
    <span className="black-box-output">Un 🥣</span>
    <div className="black-box-options">
      <span>Isıtma</span>
      <motion.span animate={{ color: ["#64748b", "#64748b", "#065f46", "#065f46", "#64748b"], backgroundColor: ["#fff", "#fff", "#d1fae5", "#d1fae5", "#fff"], scale: [1, 1, 1.08, 1.08, 1] }} transition={{ ...loop, times: [0, .4, .56, .82, 1] }}>Öğütme ✓</motion.span>
      <span>Soğutma</span>
    </div>
    <motion.span className="demo-hand demo-hand-three" animate={{ y: [9, 9, -2, -2, 9], scale: [1, 1, .84, 1, 1] }} transition={{ ...loop, times: [0, .35, .48, .64, 1] }}>👆</motion.span>
  </div>;
}

function ModuleFourDemo() {
  return <div className="module-demo module-demo-four" aria-hidden="true">
    <motion.div className="match-demo-type" animate={{ borderColor: ["#cbd5e1", "#10b981", "#10b981", "#cbd5e1"], backgroundColor: ["#fff", "#d1fae5", "#d1fae5", "#fff"], scale: [1, 1.05, 1.05, 1] }} transition={{ ...loop, times: [0, .25, .75, 1] }}>Doğal Sistem</motion.div>
    <svg className="match-demo-line" viewBox="0 0 100 24" preserveAspectRatio="none"><motion.path d="M 3 12 C 30 12, 65 12, 97 12" fill="none" stroke="#10b981" strokeWidth="4" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: [0, 0, 1, 1, 0] }} transition={{ ...loop, times: [0, .22, .55, .82, 1] }} /></svg>
    <motion.div className="match-demo-visual" animate={{ boxShadow: ["0 0 0 0 rgba(16,185,129,0)", "0 0 0 0 rgba(16,185,129,0)", "0 0 0 7px rgba(16,185,129,.16)", "0 0 0 0 rgba(16,185,129,0)"] }} transition={{ ...loop, times: [0, .48, .66, 1] }}><span>🏞️</span><small>Doğa</small></motion.div>
    <motion.span className="demo-hand demo-hand-four" animate={{ x: [0, 0, 237, 237, 0], y: [0, -5, 0, 0, 0], scale: [1, .82, 1, .82, 1] }} transition={{ ...loop, times: [0, .2, .5, .66, 1] }}>👆</motion.span>
  </div>;
}

function ModuleFiveDemo() {
  return <div className="module-demo module-demo-five" aria-hidden="true">
    <motion.div className="balloon-demo" animate={{ y: [34, -18, -18, 10], scale: [1, 1, 1.06, 0], opacity: [1, 1, 1, 0] }} transition={{ duration: 3.4, repeat: Infinity, times: [0, .55, .72, .82], repeatDelay: .35 }}>
      <span>Paketleme, kalite kontrolden sonra yapılır.</span><i />
    </motion.div>
    <div className="needle-demo-list">
      <div className="needle-demo-item"><span>📌</span><b>Nedensel</b></div>
      <motion.div className="needle-demo-item selected" animate={{ x: [0, 0, 66, 66], y: [0, 0, -43, -43], rotate: [0, 0, -24, -24] }} transition={{ duration: 3.4, repeat: Infinity, times: [0, .54, .73, 1], repeatDelay: .35 }}><span>📌</span><b>Zamansal</b></motion.div>
      <div className="needle-demo-item"><span>📌</span><b>Mekânsal</b></div>
    </div>
    <motion.span className="demo-hand demo-hand-five" animate={{ x: [0, 0, 0, 66], y: [0, 0, -5, -48], scale: [1, 1, .8, 1] }} transition={{ duration: 3.4, repeat: Infinity, times: [0, .48, .58, .76], repeatDelay: .35 }}>👆</motion.span>
    <motion.div className="balloon-pop" animate={{ opacity: [0, 0, 1, 0], scale: [.3, .3, 1.4, 1.8] }} transition={{ duration: 3.4, repeat: Infinity, times: [0, .72, .79, .94], repeatDelay: .35 }}>✦</motion.div>
  </div>;
}

const weekNineDemoCopy = {
  tr: {
    point: "Nokta açıklaması",
    choose: "Bu cevabı seç",
    next: "Sonraki aşama",
    criterion: "Örnek ölçüt",
    accept: "KABUL ET",
    reject: "ELE",
    caseNumber: "04",
  },
  en: {
    point: "Point description",
    choose: "Choose this answer",
    next: "Next stage",
    criterion: "Sample criterion",
    accept: "ACCEPT",
    reject: "REJECT",
    caseNumber: "04",
  },
} as const;

const weekNineDemoLoop = { duration: 6.4, repeat: Infinity, ease: "easeInOut" as const, times: [0, .13, .27, .43, .61, .78, 1] };

function WeekNineForestDemo() {
  const { locale } = useI18n();
  const copy = weekNineDemoCopy[locale];
  return <div className="module-demo module-demo-week9-forest-v2" aria-hidden="true">
    <Image className="week-nine-forest-demo-image" src="/week9/forest-impact/stage-1.webp" alt="" fill sizes="(max-width: 620px) 90vw, 460px" priority />
    <span className="week-nine-forest-demo-shade" />
    <span className="week-nine-forest-demo-point point-one">1</span>
    <motion.span className="week-nine-forest-demo-point point-two" animate={{ scale: [1, 1, 1.18, 1, 1, 1, 1] }} transition={weekNineDemoLoop}>2</motion.span>
    <span className="week-nine-forest-demo-point point-three">3</span>
    <motion.div className="week-nine-forest-demo-panel" animate={{ opacity: [0, 0, 1, 1, 1, 0, 0], y: [8, 8, 0, 0, 0, 5, 8] }} transition={weekNineDemoLoop}>
      <span>{copy.point}</span>
      <b>{copy.choose}</b>
    </motion.div>
    <motion.span className="week-nine-demo-hand forest" animate={{ left: ["18%", "48%", "48%", "48%", "74%", "74%", "18%"], top: ["44%", "31%", "31%", "31%", "83%", "83%", "44%"], scale: [1, .82, 1, 1, .82, 1, 1] }} transition={weekNineDemoLoop}>👆</motion.span>
    <motion.strong className="week-nine-forest-demo-next" animate={{ opacity: [0, 0, 0, 0, 0, 1, 0], scale: [.94, .94, .94, .94, .94, 1, .96] }} transition={weekNineDemoLoop}>{copy.next} →</motion.strong>
  </div>;
}

function WeekNineCriteriaDemo() {
  const { locale } = useI18n();
  const copy = weekNineDemoCopy[locale];
  return <div className="module-demo module-demo-week9-criteria-v2" aria-hidden="true">
    <div className="week-nine-criteria-demo-targets">
      <motion.span className="accept" animate={{ scale: [1, 1, 1, 1.06, 1.06, 1, 1] }} transition={weekNineDemoLoop}>✓ {copy.accept}</motion.span>
      <span className="reject">× {copy.reject}</span>
    </div>
    <motion.div className="week-nine-demo-case" animate={{ left: ["calc(50% - 45px)", "calc(50% - 45px)", "calc(50% - 45px)", "calc(25% - 41px)", "calc(25% - 41px)", "calc(50% - 45px)", "calc(50% - 45px)"], y: [0, 0, 0, -58, -58, 0, 0], scale: [1, 1, 1, .92, .92, 1, 1] }} transition={weekNineDemoLoop}>
      <span className="week-nine-demo-case-interior"><small>{copy.criterion}</small><b>{locale === "tr" ? "Ölçüt metni" : "Criterion text"}</b></span>
      <span className="week-nine-demo-case-body"><i>{copy.caseNumber}</i><b>🏆</b></span>
      <motion.span className="week-nine-demo-case-lid" animate={{ rotateX: [0, 0, -112, -112, -112, 0, 0] }} transition={weekNineDemoLoop}><b>{copy.caseNumber}</b></motion.span>
    </motion.div>
    <motion.span className="week-nine-demo-hand criteria" animate={{ left: ["58%", "58%", "58%", "26%", "26%", "58%", "58%"], top: ["76%", "76%", "76%", "16%", "16%", "76%", "76%"], scale: [1, .82, 1, .82, 1, 1, 1] }} transition={weekNineDemoLoop}>👆</motion.span>
  </div>;
}

function WeekNineForestV1Demo() {
  return <div className="module-demo module-demo-week9-forest" aria-hidden="true"><span>🐛</span><i>→</i><b>🌲 Orman sağlığı</b><small>İlk doğrudan etki</small></div>;
}

function WeekNineCriteriaV1Demo() {
  return <div className="module-demo module-demo-week9-criteria" aria-hidden="true"><span>Ağırlıklı bekleme süresi (dk)</span><div><b>✓ KABUL ET</b><b>× ELE</b></div></div>;
}

function WeekThreeHierarchyDemo() {
  const { locale } = useI18n();
  const text = weekThreeDemoCopy[locale].hierarchy;
  return <div className="module-demo week-three-demo week-three-hierarchy-demo" aria-hidden="true">
    <span className="week-three-demo-kicker" data-i18n-skip>{text.pool}</span>
    <div className="week-three-hierarchy-source"><span>{text.core}</span><span>{text.subprocess}</span></div>
    <div className="week-three-hierarchy-pyramid">
      <div className="week-three-hierarchy-layer core"><small>{text.core}</small></div>
      <motion.div className="week-three-hierarchy-layer subprocess" animate={{ backgroundColor: ["#fff", "#fff", "#fff", "#fff1f2", "#fff1f2", "#fff"], borderColor: ["#cbd5e1", "#cbd5e1", "#cbd5e1", "#f87171", "#f87171", "#cbd5e1"], x: [0, 0, 0, -3, 3, 0] }} transition={{ ...weekThreeLoop, times: [0, .2, .38, .72, .8, 1] }}><small>{text.subprocess}</small></motion.div>
      <motion.div className="week-three-hierarchy-layer activity" animate={{ backgroundColor: ["#fff", "#fff", "#d1fae5", "#d1fae5", "#fff", "#fff"], borderColor: ["#cbd5e1", "#cbd5e1", "#34d399", "#34d399", "#cbd5e1", "#cbd5e1"] }} transition={{ ...weekThreeLoop, times: [0, .2, .29, .44, .55, 1] }}><small>{text.task}</small></motion.div>
    </div>
    <motion.span className="week-three-hierarchy-flying-card" data-i18n-skip animate={{ left: ["7%", "7%", "59%", "59%", "7%", "7%", "59%", "59%", "7%"], top: ["67%", "67%", "62%", "62%", "67%", "67%", "42%", "42%", "67%"], opacity: [1, 1, 1, .22, 1, 1, 1, .22, 1] }} transition={{ ...weekThreeLoop, times: [0, .13, .27, .43, .54, .63, .74, .84, 1] }}>{text.activity}</motion.span>
    <motion.span className="demo-hand week-three-demo-hand hierarchy" animate={{ left: ["13%", "13%", "62%", "62%", "13%", "13%", "62%", "62%", "13%"], top: ["70%", "66%", "60%", "60%", "70%", "66%", "40%", "40%", "70%"] }} transition={{ ...weekThreeLoop, times: [0, .13, .27, .43, .54, .63, .74, .84, 1] }}>👉</motion.span>
    <motion.span className="week-three-demo-verdict correct" animate={{ opacity: [0, 0, 1, 1, 0, 0], scale: [.6, .6, 1.1, 1, .6, .6] }} transition={{ ...weekThreeLoop, times: [0, .25, .31, .43, .54, 1] }}>{text.correct}</motion.span>
    <motion.span className="week-three-demo-verdict wrong" animate={{ opacity: [0, 0, 0, 0, 0, 1, 1, 0], scale: [.6, .6, .6, .6, .6, 1.1, 1, .6] }} transition={{ ...weekThreeLoop, times: [0, .5, .58, .64, .72, .76, .85, 1] }}>{text.wrong}</motion.span>
  </div>;
}

function WeekThreeMissingStepDemo() {
  const { locale } = useI18n();
  const text = weekThreeDemoCopy[locale].missing;
  return <div className="module-demo week-three-demo week-three-missing-demo" aria-hidden="true">
    <div className="week-three-missing-chain">
      <span className="week-three-missing-endpoint">{text.first}</span><b>→</b>
      <motion.div className="week-three-missing-box" animate={{ backgroundColor: ["#0f172a", "#0f172a", "#eef2ff", "#eef2ff", "#0f172a"], borderColor: ["#475569", "#475569", "#a5b4fc", "#a5b4fc", "#475569"], color: ["#f8fafc", "#f8fafc", "#312e81", "#312e81", "#f8fafc"] }} transition={{ ...weekThreeLoop, times: [0, .34, .48, .72, 1] }}>
        <motion.b animate={{ opacity: [1, 1, 0, 0, 1] }} transition={{ ...weekThreeLoop, times: [0, .36, .46, .74, 1] }}>?</motion.b>
        <motion.small animate={{ opacity: [0, 0, 1, 1, 0], scale: [.8, .8, 1, 1, .8] }} transition={{ ...weekThreeLoop, times: [0, .39, .49, .72, 1] }}>{text.correct}</motion.small>
      </motion.div>
      <b>→</b><span className="week-three-missing-endpoint">{text.last}</span>
    </div>
    <div className="week-three-missing-options"><span>{text.alternative}</span><motion.span animate={{ color: ["#334155", "#334155", "#047857", "#047857", "#334155"], backgroundColor: ["#fff", "#fff", "#d1fae5", "#d1fae5", "#fff"], borderColor: ["#cbd5e1", "#cbd5e1", "#34d399", "#34d399", "#cbd5e1"], scale: [1, 1, 1.06, 1.06, 1] }} transition={{ ...weekThreeLoop, times: [0, .36, .49, .72, 1] }}>{text.correct} ✓</motion.span><span>{text.wrong}</span></div>
    <motion.span className="demo-hand week-three-demo-hand week-three-missing-hand" animate={{ y: [10, 10, 1, 1, 10], scale: [1, 1, .82, 1, 1] }} transition={{ ...weekThreeLoop, times: [0, .33, .49, .72, 1] }}>👆</motion.span>
  </div>;
}

function MiniFlowchartSymbol({ symbol }: { symbol: FlowSymbol }) {
  return <svg className={`flowchart-demo-symbol flow-symbol-${symbol}`} viewBox="0 0 152 58" aria-hidden="true" preserveAspectRatio="xMidYMid meet"><FlowSymbolShape symbol={symbol} /></svg>;
}

function WeekThreeFlowchartDemo() {
  const { locale } = useI18n();
  const text = weekThreeDemoCopy[locale].flow;
  const { demoRef, decisionPaletteRef, processPaletteRef, decisionSlotRef, layout } = useFlowDemoLayout();
  const targetDelta = (source: RelativeRect) => layout ? {
    x: layout.target.left + layout.target.width / 2 - (source.left + source.width / 2),
    y: layout.target.top + layout.target.height / 2 - (source.top + source.height / 2),
  } : { x: 0, y: 0 };
  const movingStyle = (source: RelativeRect) => ({ left: source.left, top: source.top, width: source.width, height: source.height });
  const handStyle = (source: RelativeRect) => ({ left: source.left + source.width / 2 - 8, top: source.top + source.height / 2 + 4 });
  const decisionDelta = layout ? targetDelta(layout.decision) : null;
  const processDelta = layout ? targetDelta(layout.process) : null;

  return <div ref={demoRef} className="module-demo week-three-demo week-three-flow-demo" aria-hidden="true">
    <svg className="week-three-flow-map" viewBox="0 0 360 150" preserveAspectRatio="xMidYMid meet">
      <defs><marker id="week-three-flow-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M 0 0 L 8 4 L 0 8 z" /></marker></defs>
      <path className="week-three-flow-line" d="M 180 27 V 37" markerEnd="url(#week-three-flow-arrow)" />
      <path className="week-three-flow-line" d="M 216 56 H 249" markerEnd="url(#week-three-flow-arrow)" />
      <path className="week-three-flow-line" d="M 170 76 V 98 H 118" markerEnd="url(#week-three-flow-arrow)" />
      <path className="week-three-flow-line return" d="M 18 111 H 7 V 57 H 144" markerEnd="url(#week-three-flow-arrow)" />
      <FlowSymbolShape symbol="startEnd" x={135} y={5} width={90} height={22} /><text x="180" y="19" className="week-three-flow-text">{text.start}</text>
      <motion.polygon ref={decisionSlotRef} className="week-three-flow-slot" points="180,37 216,56 180,76 144,56" animate={{ fill: ["#f8fafc", "#f8fafc", "#d1fae5", "#d1fae5", "#f8fafc", "#f8fafc", "#fff1f2", "#fff1f2", "#f8fafc"], stroke: ["#94a3b8", "#94a3b8", "#34d399", "#34d399", "#94a3b8", "#94a3b8", "#f87171", "#f87171", "#94a3b8"] }} transition={{ ...weekThreeFlowLoop, times: [0, .18, .22, .36, .45, .66, .75, .84, 1] }} /><text x="180" y="60" className="week-three-flow-text">{text.check}</text>
      <FlowSymbolShape symbol="startEnd" x={249} y={45} width={88} height={22} /><text x="293" y="59" className="week-three-flow-text">{text.end}</text>
      <FlowSymbolShape symbol="process" x={18} y={99} width={100} height={24} /><text x="68" y="114" className="week-three-flow-text">{text.update}</text>
      <text x="228" y="48" className="week-three-flow-label">{text.yes}</text><text x="122" y="91" className="week-three-flow-label">{text.no}</text><text x="11" y="83" className="week-three-flow-label">{text.return}</text>
      <motion.g animate={{ opacity: [0, 0, 0, 1, 1, 0, 0] }} transition={{ ...weekThreeFlowLoop, times: [0, .14, .20, .22, .36, .44, 1] }}><FlowSymbolShape symbol="decision" x={144} y={37} width={72} height={39} /></motion.g>
      <motion.g className="week-three-flow-wrong-symbol" animate={{ opacity: [0, 0, 0, 0, 1, 1, 0] }} transition={{ ...weekThreeFlowLoop, times: [0, .58, .68, .73, .75, .84, 1] }}><FlowSymbolShape symbol="process" x={148} y={43} width={64} height={27} /></motion.g>
    </svg>
    <div className="week-three-flow-palette"><span><span ref={decisionPaletteRef} className="week-three-flow-palette-symbol"><MiniFlowchartSymbol symbol="decision" /></span><small>{text.decision}</small></span><span><span ref={processPaletteRef} className="week-three-flow-palette-symbol"><MiniFlowchartSymbol symbol="process" /></span><small>{text.process}</small></span></div>
    {layout && decisionDelta && <><motion.span className="week-three-flow-moving-symbol correct" style={movingStyle(layout.decision)} animate={{ x: [0, 0, decisionDelta.x, decisionDelta.x, 0, 0], y: [0, 0, decisionDelta.y, decisionDelta.y, 0, 0], opacity: [1, 1, 1, 1, 0, 0] }} transition={{ ...weekThreeFlowLoop, times: [0, .06, .21, .36, .44, 1] }}><MiniFlowchartSymbol symbol="decision" /></motion.span><motion.span className="demo-hand week-three-demo-hand week-three-flow-hand correct" style={handStyle(layout.decision)} animate={{ x: [0, 0, decisionDelta.x, decisionDelta.x, 0, 0], y: [0, 0, decisionDelta.y, decisionDelta.y, 0, 0], opacity: [1, 1, 1, 1, 0, 0], scale: [1, 1, .86, 1, 1, 1] }} transition={{ ...weekThreeFlowLoop, times: [0, .06, .21, .36, .44, 1] }}>👉</motion.span></>}
    {layout && processDelta && <><motion.span className="week-three-flow-moving-symbol wrong" style={movingStyle(layout.process)} animate={{ x: [0, 0, 0, processDelta.x, processDelta.x, 0, 0], y: [0, 0, 0, processDelta.y, processDelta.y, 0, 0], opacity: [0, 0, 1, 1, 1, 0, 0] }} transition={{ ...weekThreeFlowLoop, times: [0, .58, .64, .75, .84, .9, 1] }}><MiniFlowchartSymbol symbol="process" /></motion.span><motion.span className="demo-hand week-three-demo-hand week-three-flow-hand wrong" style={handStyle(layout.process)} animate={{ x: [0, 0, 0, processDelta.x, processDelta.x, 0, 0], y: [0, 0, 0, processDelta.y, processDelta.y, 0, 0], opacity: [0, 0, 1, 1, 1, 0, 0], scale: [1, 1, 1, .86, 1, 1, 1] }} transition={{ ...weekThreeFlowLoop, times: [0, .58, .64, .75, .84, .9, 1] }}>👉</motion.span></>}
  </div>;
}

function WeekFourFactoryDemo() {
  const { locale } = useI18n();
  const text = weekFourDemoCopy[locale];
  const transition = { duration: 10, repeat: Infinity, ease: "easeInOut" as const, times: [0, .08, .16, .2, .32, .4, .52, .6, .72, .82, 1] };
  return <div className="module-demo week-four-demo week-four-factory-demo" aria-hidden="true">
    <p className="week-four-factory-prompt" data-i18n-skip>{text.factoryPrompt}</p>
    <motion.div className="week-four-factory-marker machine" animate={{ borderColor: ["#9fb7aa", "#d4a62a", "#9fb7aa", "#9fb7aa", "#9fb7aa", "#e05a62", "#e05a62", "#d4a62a", "#d4a62a", "#36a269", "#9fb7aa"], boxShadow: ["none", "0 0 0 3px rgba(212,166,42,.24)", "none", "none", "none", "0 0 0 3px rgba(224,90,98,.22)", "none", "0 0 0 4px rgba(212,166,42,.28)", "0 0 0 4px rgba(212,166,42,.28)", "0 0 0 3px rgba(54,162,105,.24)", "none"] }} transition={transition}>
      <motion.span animate={{ rotate: [0, 35, 70, 90, 160, 310, 310, 310, 345, 420, 450] }} transition={transition}>⚙</motion.span><b>{text.machine}</b>
    </motion.div>
    <motion.div className="week-four-factory-marker sensor" animate={{ borderColor: ["#9fb7aa", "#9fb7aa", "#d4a62a", "#9fb7aa", "#9fb7aa", "#9fb7aa", "#9fb7aa", "#9fb7aa", "#9fb7aa", "#9fb7aa", "#9fb7aa"], boxShadow: ["none", "none", "0 0 0 3px rgba(212,166,42,.24)", "none", "none", "none", "none", "none", "none", "none", "none"] }} transition={transition}><span>◉</span><b>{text.sensor}</b></motion.div>
    <motion.div className="week-four-factory-marker workers" animate={{ borderColor: ["#9fb7aa", "#9fb7aa", "#9fb7aa", "#d4a62a", "#9fb7aa", "#9fb7aa", "#9fb7aa", "#9fb7aa", "#9fb7aa", "#9fb7aa", "#9fb7aa"], boxShadow: ["none", "none", "none", "0 0 0 3px rgba(212,166,42,.24)", "none", "none", "none", "none", "none", "none", "none"] }} transition={transition}><span>♟♟</span><b>{text.workers}</b></motion.div>
    <div className="week-four-factory-belt"><motion.i animate={{ x: [0, 10, 24, 40, 58, 58, 58, 62, 88, 98, 108] }} transition={transition}>▣</motion.i><motion.i animate={{ x: [20, 30, 45, 60, 76, 76, 76, 80, 104, 114, 124] }} transition={transition}>▣</motion.i></div>
    <motion.span className="week-four-factory-info" data-i18n-skip animate={{ opacity: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0], scale: [.8, 1, .8, .8, .8, .8, .8, .8, .8, .8, .8] }} transition={transition}>{text.machine}: {text.machineInfo}</motion.span>
    <motion.span className="week-four-factory-info" data-i18n-skip animate={{ opacity: [0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0], scale: [.8, .8, 1, .8, .8, .8, .8, .8, .8, .8, .8] }} transition={transition}>{text.sensor}: {text.sensorInfo}</motion.span>
    <motion.span className="week-four-factory-info" data-i18n-skip animate={{ opacity: [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0], scale: [.8, .8, .8, 1, .8, .8, .8, .8, .8, .8, .8] }} transition={transition}>{text.workers}: {text.workersInfo}</motion.span>
    <div className="week-four-factory-options"><motion.span animate={{ backgroundColor: ["#fff", "#fff", "#fff", "#fff", "#fff", "#fee2e2", "#fee2e2", "#fff", "#fff", "#fff", "#fff"], borderColor: ["#cbd5e1", "#cbd5e1", "#cbd5e1", "#cbd5e1", "#cbd5e1", "#e05a62", "#e05a62", "#cbd5e1", "#cbd5e1", "#cbd5e1", "#cbd5e1"] }} transition={transition}>{text.wrongDecision}</motion.span><motion.span animate={{ backgroundColor: ["#fff", "#fff", "#fff", "#fff", "#fff", "#fff", "#fff", "#fef3c7", "#fef3c7", "#d1fae5", "#fff"], borderColor: ["#cbd5e1", "#cbd5e1", "#cbd5e1", "#cbd5e1", "#cbd5e1", "#cbd5e1", "#cbd5e1", "#d4a62a", "#d4a62a", "#36a269", "#cbd5e1"] }} transition={transition}>{text.rightDecision}</motion.span></div>
    <motion.span className="week-four-factory-state" data-i18n-skip animate={{ opacity: [0, 0, 0, 0, 0, 1, 1, 1, 0, 1, 0], color: ["#be314b", "#be314b", "#be314b", "#be314b", "#be314b", "#be314b", "#be314b", "#be314b", "#17643e", "#17643e", "#17643e"] }} transition={transition}>{text.jammed}<motion.b animate={{ opacity: [0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0] }} transition={transition}> · {text.rescue}</motion.b><motion.em animate={{ opacity: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0] }} transition={transition}> {text.repaired}</motion.em></motion.span>
    <motion.span className="week-four-factory-flow" data-i18n-skip animate={{ opacity: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0] }} transition={transition}>{text.factoryFlow}</motion.span>
    <motion.span className="week-four-demo-hand week-four-factory-hand" animate={{ left: ["19%", "19%", "50%", "79%", "29%", "29%", "29%", "71%", "71%", "19%", "19%"], top: ["42%", "42%", "42%", "42%", "82%", "82%", "82%", "82%", "82%", "42%", "42%"], scale: [1, .82, .82, .82, 1, .82, 1, .82, 1, .82, 1] }} transition={transition}>👆</motion.span>
  </div>;
}

function WeekFourBossApproachDemo() {
  const { locale } = useI18n();
  const text = weekFourDemoCopy[locale];
  const transition = { duration: 4.3, repeat: Infinity, ease: "easeInOut" as const, times: [0, .24, .42, .67, 1] };
  return <div className="module-demo week-four-demo week-four-boss-demo" aria-hidden="true">
    <div className="week-four-boss-avatar"><BossPortrait variant={2} /></div>
    <blockquote data-i18n-skip>“{text.bossQuote}”</blockquote>
    <div className="week-four-boss-options"><span>{text.otherApproach}</span><span>{text.analytical}</span><span>{text.reductionist}</span><motion.span animate={{ color: ["#334155", "#334155", "#047857", "#047857", "#334155"], backgroundColor: ["#fff", "#fff", "#d1fae5", "#d1fae5", "#fff"], borderColor: ["#cbd5e1", "#cbd5e1", "#34d399", "#34d399", "#cbd5e1"], scale: [1, 1, 1.04, 1.04, 1] }} transition={transition}>✓ {text.experimental}</motion.span></div>
    <motion.span className="week-four-demo-hand week-four-boss-hand" animate={{ x: [0, 0, 0, 0, 0], y: [7, 7, -3, -3, 7], scale: [1, 1, .83, 1, 1] }} transition={transition}>👆</motion.span>
  </div>;
}

function WeekFourSystemProcessDemo() {
  const { locale } = useI18n();
  const text = weekFourDemoCopy[locale];
  const { demoRef, correctCardRef, wrongCardRef, systemTargetRef, trashTargetRef, layout } = useSystemDemoLayout();
  const transition = { duration: 5.8, repeat: Infinity, ease: "easeInOut" as const, times: [0, .08, .25, .34, .43, .5, .57, .72, .79, .88, 1] };
  const delta = (source: RelativeRect, target: RelativeRect) => ({
    x: target.left + target.width / 2 - (source.left + source.width / 2),
    y: target.top + target.height / 2 - (source.top + source.height / 2),
  });
  const correctDelta = layout ? delta(layout.correct, layout.system) : { x: 0, y: 0 };
  const wrongDelta = layout ? delta(layout.wrong, layout.trash) : { x: 0, y: 0 };
  const cardStyle = (rect: RelativeRect) => ({ left: rect.left, top: rect.top, width: rect.width, height: rect.height });
  const handStyle = (rect: RelativeRect) => ({ left: rect.left + rect.width * .67, top: rect.top + rect.height * .52 });

  return <div ref={demoRef} className="module-demo week-four-demo week-four-system-demo" aria-hidden="true">
    <p className="week-four-system-prompt" data-i18n-skip>{text.drag}</p>
    <div className="week-four-system-targets">
      <motion.div ref={systemTargetRef} className="week-four-system-target accept" animate={{ borderColor: ["#75bd93", "#75bd93", "#23824f", "#75bd93", "#75bd93", "#75bd93", "#75bd93", "#75bd93", "#75bd93", "#75bd93", "#75bd93"], scale: [1, 1, 1.025, 1, 1, 1, 1, 1, 1, 1, 1] }} transition={transition}><b>✓</b><span>{text.systemIs}</span></motion.div>
      <div className="week-four-system-target reject"><div className="week-four-demo-trash"><motion.i className="week-four-demo-trash-lid" animate={{ rotate: [0, 0, 0, 0, 0, -32, -32, -32, 0, 0, 0] }} transition={transition} /><div ref={trashTargetRef} className="week-four-demo-trash-mouth" /><div className="week-four-demo-trash-body">×</div></div><span>{text.systemIsNot}</span></div>
    </div>
    <div className="week-four-system-source"><span ref={correctCardRef} /><span ref={wrongCardRef} /></div>
    {layout && <>
      <motion.span className="week-four-system-moving-card correct" style={cardStyle(layout.correct)} data-i18n-skip animate={{ x: [0, 0, correctDelta.x, correctDelta.x, correctDelta.x, 0, 0, 0, 0, 0, 0], y: [0, 0, correctDelta.y, correctDelta.y, correctDelta.y, 0, 0, 0, 0, 0, 0], opacity: [1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1], scale: [1, 1.03, .94, .94, .94, 1, 1, 1, 1, 1, 1] }} transition={transition}>{text.correctCard}</motion.span>
      <motion.span className="week-four-demo-hand correct" style={handStyle(layout.correct)} animate={{ x: [0, 0, correctDelta.x, correctDelta.x, correctDelta.x, 0, 0, 0, 0, 0, 0], y: [0, 0, correctDelta.y, correctDelta.y, correctDelta.y, 0, 0, 0, 0, 0, 0], opacity: [1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1], scale: [1, .84, 1, 1, 1, 1, 1, 1, 1, 1, 1] }} transition={transition}>👆</motion.span>
      <motion.span className="week-four-system-moving-card wrong" style={cardStyle(layout.wrong)} data-i18n-skip animate={{ x: [0, 0, 0, 0, 0, 0, 0, wrongDelta.x, wrongDelta.x, wrongDelta.x, 0], y: [0, 0, 0, 0, 0, 0, 0, wrongDelta.y, wrongDelta.y, wrongDelta.y, 0], opacity: [0, 0, 0, 0, 1, 1, 1, 1, .18, 0, 0], scale: [1, 1, 1, 1, 1, 1.03, 1, .62, .24, .2, 1] }} transition={transition}>{text.wrongCard}</motion.span>
      <motion.span className="week-four-demo-hand wrong" style={handStyle(layout.wrong)} animate={{ x: [0, 0, 0, 0, 0, 0, 0, wrongDelta.x, wrongDelta.x, wrongDelta.x, 0], y: [0, 0, 0, 0, 0, 0, 0, wrongDelta.y, wrongDelta.y, wrongDelta.y, 0], opacity: [0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0], scale: [1, 1, 1, 1, 1, .84, 1, 1, 1, 1, 1] }} transition={transition}>👆</motion.span>
    </>}
  </div>;
}

function WeekFiveDelayTrailDemo() {
  const { locale } = useI18n();
  const demoCopy = {
    tr: {
      prompt: "Başlatan kararı bul",
      months: ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran"],
      before: ["Yeni ekipman kuruldu", "Eğitim kısaltıldı", "Hatalar sıklaştı", "Hatalı ürün arttı", "İadeler çoğaldı", "Şikâyetler arttı"],
      after: ["Yeni ekipman kuruldu", "Eğitim tamamlandı", "Hatalar azaldı", "Kalite iyileşti", "İadeler azaldı", "Şikâyetler azaldı"],
    },
    en: {
      prompt: "Find the starting decision",
      months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
      before: ["New equipment installed", "Training shortened", "Errors increased", "Defects increased", "Returns increased", "Complaints increased"],
      after: ["New equipment installed", "Training completed", "Errors decreased", "Quality improved", "Returns decreased", "Complaints decreased"],
    },
  } as const;
  const text = demoCopy[locale];
  const times = [0, .13, .24, .35, .46, .57, .78, 1];
  const transition = { duration: 6.4, repeat: Infinity, ease: "easeInOut" as const, times };
  return <div className="module-demo week-five-delay-demo" aria-hidden="true">
    <b className="week-five-delay-demo-prompt">{text.prompt}</b>
    <div className="week-five-delay-demo-grid">
      {text.months.map((month, index) => {
        const threshold = index === 0 ? 9 : index + 1;
        const changed = times.map((_, point) => index > 0 && point >= threshold && point < 7 ? 1 : 0);
        return <motion.span key={month} animate={{ backgroundColor: changed.map((value) => value ? "#dcfce7" : "#ffffff"), borderColor: changed.map((value) => value ? "#36a269" : "#c7d2fe") }} transition={transition}>
          <small>{month}</small>
          <motion.i animate={{ opacity: changed.map((value) => value ? 0 : 1) }} transition={transition}>{text.before[index]}</motion.i>
          {index > 0 && <motion.i className="after" animate={{ opacity: changed }} transition={transition}>{text.after[index]}</motion.i>}
        </motion.span>;
      })}
    </div>
    <motion.span className="week-five-delay-demo-hand" animate={{ y: [8, 8, -3, 5, 5, 5, 5, 8], opacity: [1, 1, 1, 0, 0, 0, 0, 1], scale: [1, .82, 1, 1, 1, 1, 1, 1] }} transition={transition}>👆</motion.span>
  </div>;
}

function WeekFiveProblemHunterDemo() {
  const { locale } = useI18n();
  const copy = {
    tr: {
    mission: "YAPIYI YAKALA",
    definition: "Kuralı, planlama eksikliğini veya bağlantı sorununu yakala.",
    target: "Düzenli bakım planı yok.",
    },
    en: {
    mission: "CATCH THE STRUCTURE",
    definition: "Catch the rule, planning gap, or connection problem.",
    target: "There is no regular maintenance plan.",
    },
  } as const;
  const text = copy[locale];
  const transition = { duration: 4.4, repeat: Infinity, ease: "easeInOut" as const, times: [0, .2, .38, .55, .72, 1] };
  return <div className="module-demo week-five-hunter-demo" aria-hidden="true">
    <div className="week-five-hunter-demo-mission"><small>{text.mission}</small><b>{text.definition}</b></div>
    <div className="week-five-hunter-demo-grid">
      {Array.from({ length: 6 }, (_, hole) => <span className="week-five-hunter-demo-hole" key={hole}>
        {hole === 3 && <motion.i data-i18n-skip animate={{ y: [18, 18, 0, 0, 18, 18], opacity: [0, 0, 1, 1, 0, 0], scale: [.9, .9, 1, 1.04, .9, .9], backgroundColor: ["#fff", "#fff", "#fff", "#dcfce7", "#fff", "#fff"] }} transition={transition}>⚙️ <b>{text.target}</b></motion.i>}
      </span>)}
    </div>
    <motion.span className="week-five-hunter-demo-hand" animate={{ x: [0, 0, 0, 0, 0, 0], y: [9, 9, -2, -2, 9, 9], opacity: [0, 0, 1, 1, 0, 0], scale: [1, 1, .82, 1, 1, 1] }} transition={transition}>👆</motion.span>
  </div>;
}

function WeekFiveBalanceMasterDemo() {
  const { locale } = useI18n();
  const copy = {
    tr: { production: "Üretim", risk: "Arıza riski", accelerate: "Üretimi Hızlandır", maintenance: "Planlı Bakım", balance: "İş Yükünü Dengele", quality: "Kalite Kontrolü", delayed: "5 sn sonra: arıza riski arttı" },
    en: { production: "Production", risk: "Failure risk", accelerate: "Accelerate Production", maintenance: "Planned Maintenance", balance: "Balance Workload", quality: "Quality Control", delayed: "5 sec later: failure risk increased" },
  } as const;
  const text = copy[locale];
  const transition = { duration: 7.2, repeat: Infinity, ease: "easeInOut" as const, times: [0, .12, .28, .48, .68, .86, 1] };
  return <div className="module-demo week-five-balance-demo" aria-hidden="true">
    <div className="week-five-balance-demo-metrics"><span><b>{text.production}</b><motion.i animate={{ width: ["52%", "52%", "82%", "82%", "67%", "52%", "52%"], backgroundColor: ["#36a269", "#36a269", "#36a269", "#36a269", "#d4a62a", "#36a269", "#36a269"] }} transition={transition} /></span><span><b>{text.risk}</b><motion.i animate={{ width: ["18%", "18%", "22%", "22%", "73%", "32%", "18%"], backgroundColor: ["#36a269", "#36a269", "#36a269", "#36a269", "#d94b60", "#d4a62a", "#36a269"] }} transition={transition} /></span></div>
    <div className="week-five-balance-demo-factory"><motion.span animate={{ x: [0, 0, 45, 95, 140, 180, 0] }} transition={transition}>📦</motion.span><motion.b animate={{ rotate: [0, 0, 90, 180, 270, 360, 0], color: ["#315c4d", "#315c4d", "#315c4d", "#315c4d", "#972a3e", "#315c4d", "#315c4d"] }} transition={transition}>⚙</motion.b></div>
    <div className="week-five-balance-demo-actions"><motion.span animate={{ backgroundColor: ["#fff", "#dff2e6", "#dff2e6", "#fff", "#fff", "#fff", "#fff"], scale: [1, .97, 1.03, 1, 1, 1, 1] }} transition={transition}>⚡ {text.accelerate}</motion.span><span>🔧 {text.maintenance}</span><span>⚖️ {text.balance}</span><span>🔎 {text.quality}</span></div>
    <motion.div className="week-five-balance-demo-notice" animate={{ opacity: [0, 0, 0, 0, 1, 1, 0] }} transition={transition}>↪ {text.delayed}</motion.div>
    <motion.span className="week-five-balance-demo-hand" animate={{ y: [7, -2, -2, 7, 7, 7, 7], scale: [1, .82, 1, 1, 1, 1, 1], opacity: [1, 1, 1, 0, 0, 0, 1] }} transition={transition}>👆</motion.span>
  </div>;
}

function WeekSixFlowOperationDemo() {
  const { locale } = useI18n();
  const demoCopy = {
    tr: { task: "2 gün sonunda 52 ürün için üretim kaç/gün?", initial: "İlk stok: 40", production: "Üretim", shipping: "Sevkiyat 8/gün", unit: "/gün" },
    en: { task: "How many units/day reach 52 after 2 days?", initial: "Initial stock: 40", production: "Production", shipping: "Shipping 8/day", unit: "/day" },
  } as const;
  const text = demoCopy[locale];
  const transition = { duration: 10, repeat: Infinity, ease: "easeInOut" as const, times: [0, .16, .3, .46, .64, .84, 1] };
  return <div className="module-demo week-six-flow-demo" aria-hidden="true">
    <strong className="week-six-flow-demo-task">{text.task}</strong>
    <div className="week-six-flow-demo-factory"><small>{text.production}</small><motion.b className="question" animate={{ opacity: [1, 1, 1, 0, 0, 0, 1] }} transition={transition}>?{text.unit}</motion.b><motion.b className="answer" animate={{ opacity: [0, 0, 0, 1, 1, 1, 0] }} transition={transition}>14{text.unit}</motion.b><i /><i /><i /></div>
    <div className="week-six-flow-demo-belt"><motion.i animate={{ x: [-22, -22, -22, 52, 126, 178, -22] }} transition={transition} /><motion.i animate={{ x: [-48, -48, -48, 20, 92, 158, -48] }} transition={transition} /></div>
    <div className="week-six-flow-demo-depot"><small>{text.initial}</small><motion.b className="initial" animate={{ opacity: [1, 1, 1, 1, 0, 0, 1] }} transition={transition}>40</motion.b><motion.b className="result" animate={{ opacity: [0, 0, 0, 0, 1, 1, 0], scale: [.9, .9, .9, .9, 1.06, 1, .9] }} transition={transition}>52 ✓</motion.b></div>
    <span className="week-six-flow-demo-shipping">{text.shipping}</span>
    <div className="week-six-flow-demo-rates"><span>10{text.unit}</span><motion.span className="week-six-flow-demo-answer" animate={{ color: ["#344057", "#344057", "#344057", "#17643e", "#17643e", "#17643e", "#344057"], backgroundColor: ["#fff", "#fff", "#fff", "#e8f5ee", "#e8f5ee", "#e8f5ee", "#fff"], borderColor: ["#d6dbe7", "#d6dbe7", "#d6dbe7", "#65ad8a", "#65ad8a", "#65ad8a", "#d6dbe7"], scale: [1, 1, .96, 1.04, 1, 1, 1] }} transition={transition}>14{text.unit}</motion.span><span>18{text.unit}</span></div>
    <motion.span className="week-six-flow-demo-hand" animate={{ y: [8, 8, -3, -3, 4, 8, 8], scale: [1, 1, .88, 1, 1, 1, 1], opacity: [1, 1, 1, 0, 0, 0, 1] }} transition={transition}><MousePointer2 /></motion.span>
    <motion.div className="week-six-flow-demo-formula" animate={{ opacity: [0, 0, 0, 0, .2, 1, 0], y: [3, 3, 3, 3, 3, 0, 3] }} transition={transition}>40 + (14 − 8) × 2 = 52</motion.div>
  </div>;
}

function WeekSixSimulationRepairDemo() {
  const { locale } = useI18n();
  const demoCopy = {
    tr: { case: "Vaka 1/5 · Depoda gün sonu", initial: "İlk stok 100", production: "Üretim +20", shipping: "Sevkiyat −12", verification: "Doğrulama", validation: "Geçerlilik", diagnosisResult: "Doğru teşhis · +8", repair: "Hatalı kareye dokun", next: "Sonraki vakaya geçiliyor…" },
    en: { case: "Case 1/5 · Warehouse close", initial: "Initial stock 100", production: "Production +20", shipping: "Shipping −12", verification: "Verification", validation: "Validation", diagnosisResult: "Correct diagnosis · +8", repair: "Tap the faulty square", next: "Moving to the next case…" },
  } as const;
  const text = demoCopy[locale];
  const transition = { duration: 10, repeat: Infinity, ease: "easeInOut" as const, times: [0, .12, .23, .34, .44, .56, .7, .86, 1] };
  return <div className="module-demo week-six-repair-demo" aria-hidden="true">
    <div className="week-six-repair-demo-head"><b>{text.case}</b></div>
    <div className="week-six-repair-demo-facts"><span>{text.initial}</span><span>{text.production}</span><span>{text.shipping}</span></div>
    <motion.div className="week-six-repair-demo-diagnosis" animate={{ opacity: [1, 1, 1, 1, .15, 0, 0, 0, 1] }} transition={transition}><motion.span className="selected" animate={{ color: ["#344057", "#344057", "#344057", "#17643e", "#17643e", "#344057", "#344057", "#344057", "#344057"], backgroundColor: ["#fff", "#fff", "#fff", "#e8f5ee", "#e8f5ee", "#fff", "#fff", "#fff", "#fff"], borderColor: ["#d6dbe7", "#d6dbe7", "#d6dbe7", "#65ad8a", "#65ad8a", "#d6dbe7", "#d6dbe7", "#d6dbe7", "#d6dbe7"] }} transition={transition}>{text.verification}</motion.span><span>{text.validation}</span></motion.div>
    <motion.div className="week-six-repair-demo-feedback" animate={{ opacity: [0, 0, 0, 1, 1, 0, 0, 0, 0] }} transition={transition}>✓ {text.diagnosisResult}</motion.div>
    <motion.div className="week-six-repair-demo-instruction" animate={{ opacity: [0, 0, 0, 0, .25, 1, 1, 0, 0] }} transition={transition}>{text.repair}</motion.div>
    <div className="week-six-repair-demo-equation"><b>100</b><motion.i className="target" animate={{ color: ["#344057", "#344057", "#344057", "#344057", "#344057", "#344057", "#17643e", "#17643e", "#344057"], backgroundColor: ["#fff", "#fff", "#fff", "#fff", "#fff", "#fff", "#e8f5ee", "#e8f5ee", "#fff"], borderColor: ["#d6dbe7", "#d6dbe7", "#d6dbe7", "#d6dbe7", "#d6dbe7", "#d6dbe7", "#65ad8a", "#65ad8a", "#d6dbe7"] }} transition={transition}><motion.span animate={{ opacity: [1, 1, 1, 1, 1, 1, 0, 0, 1] }} transition={transition}>−</motion.span><motion.span className="fixed" animate={{ opacity: [0, 0, 0, 0, 0, 0, 1, 1, 0] }} transition={transition}>+</motion.span></motion.i><b>20</b><i>−</i><b>12</b><em>=</em><motion.strong><motion.span animate={{ opacity: [1, 1, 1, 1, 1, 1, 0, 0, 1] }} transition={transition}>68</motion.span><motion.span className="fixed" animate={{ opacity: [0, 0, 0, 0, 0, 0, 1, 1, 0] }} transition={transition}>108 ✓</motion.span></motion.strong></div>
    <motion.div className="week-six-repair-demo-next" animate={{ opacity: [0, 0, 0, 0, 0, 0, 0, 1, 0] }} transition={transition}>{text.next}</motion.div>
    <motion.span className="week-six-repair-demo-hand" animate={{ x: [-116, -116, -116, -116, -28, -28, 0, 0, -116], y: [8, 8, -1, -1, 8, 8, -26, -26, 8], scale: [1, 1, .88, 1, 1, 1, .88, 1, 1], opacity: [1, 1, 1, 0, 0, 1, 1, 0, 1] }} transition={transition}><MousePointer2 /></motion.span>
  </div>;
}

function WeekSixModelAgencyDemo() {
  const { locale } = useI18n();
  const l = (tr: string, en: string) => locale === "tr" ? tr : en;
  const text = { progress: l("Proje 1/10", "Project 1/10"), role: l("Şehir Plancısı", "Urban Planner"), request: l("Yeni meydanın ölçekli maketini hazırlayın.", "Prepare a scale model of the new square."), question: l("Model türünü seç", "Choose the model type"), physical: l("Fiziksel", "Physical"), analog: l("Analog", "Analog"), schematic: l("Şematik", "Schematic"), mathematical: l("Matematiksel", "Mathematical"), correct: l("Doğru ✓", "Correct ✓"), next: l("Sıradaki müşteri geliyor…", "The next client is arriving…") };
  const transition = { duration: 10, repeat: Infinity, ease: "easeInOut" as const, times: [0, .18, .34, .5, .68, .86, 1] };
  return <div className="module-demo week-six-agency-demo" aria-hidden="true">
    <div className="week-six-agency-demo-client"><BossPortrait variant={4} /></div>
    <motion.div className="week-six-agency-demo-card" animate={{ opacity: [1, 1, 1, 1, 1, .35, 1], x: [0, 0, 0, 0, 0, -8, 0] }} transition={transition}>
      <div className="week-six-agency-demo-brief"><small>{text.progress}</small><b>{text.role}</b><p>“{text.request}”</p><strong>{text.question}</strong></div>
      <div className="week-six-agency-demo-options"><motion.span className="selected" animate={{ color: ["#344057", "#344057", "#344057", "#17643e", "#17643e", "#17643e", "#344057"], borderColor: ["#d8dce8", "#d8dce8", "#d8dce8", "#65ad8a", "#65ad8a", "#65ad8a", "#d8dce8"], backgroundColor: ["#fff", "#fff", "#fff", "#e8f5ee", "#e8f5ee", "#e8f5ee", "#fff"], scale: [1, 1, .97, 1.03, 1, 1, 1] }} transition={transition}><Box />{text.physical}</motion.span><span><Waves />{text.analog}</span><span><GitBranch />{text.schematic}</span><span><Calculator />{text.mathematical}</span></div>
    </motion.div>
    <motion.div className="week-six-agency-demo-feedback" animate={{ opacity: [0, 0, 0, 1, 1, 0, 0] }} transition={transition}>{text.correct}</motion.div>
    <motion.div className="week-six-agency-demo-next" animate={{ opacity: [0, 0, 0, 0, 0, 1, 0] }} transition={transition}>{text.next}</motion.div>
    <motion.span className="week-six-agency-demo-hand" animate={{ x: [66, 66, 0, 0, 0, 66, 66], y: [28, 28, 0, 0, 0, 28, 28], scale: [1, 1, .88, 1, 1, 1, 1], opacity: [1, 1, 1, 0, 0, 0, 1] }} transition={transition}><MousePointer2 /></motion.span>
  </div>;
}

function WeekSevenLoopSignsDemo() {
  const { locale } = useI18n();
  const diagramRef = useRef<HTMLDivElement>(null);
  const signRefs = useRef<Array<HTMLElement | null>>([]);
  const targets = useMeasuredDemoTargets(diagramRef, signRefs);
  const demoCopy = {
    tr: { stock: "Reklam", gap: "Bilinirlik", plan: "Satış geliri", question: "Bu döngü?", options: ["R Pekiştirici", "B Dengeleyici"], result: "R · Tüm işaretler doğru" },
    en: { stock: "Advertising", gap: "Awareness", plan: "Sales revenue", question: "This loop?", options: ["R Reinforcing", "B Balancing"], result: "R · All signs correct" },
  } as const;
  const text = demoCopy[locale];
  const transition = { duration: 10, repeat: Infinity, ease: "easeInOut" as const, times: [0, .12, .24, .36, .48, .62, .76, .9, 1] };
  return <div className="module-demo week-seven-loop-demo" aria-hidden="true">
    <div ref={diagramRef} className="week-seven-demo-diagram">
      <span className="week-seven-demo-node stock">{text.stock}</span>
      <span className="week-seven-demo-node gap">{text.gap}</span>
      <span className="week-seven-demo-node plan">{text.plan}</span>
      <svg viewBox="0 0 100 64" preserveAspectRatio="none"><defs><marker id="week-seven-demo-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" /></marker></defs><path markerEnd="url(#week-seven-demo-arrow)" d="M 29 16 Q 50 4 71 16" /><path markerEnd="url(#week-seven-demo-arrow)" d="M 78 24 Q 82 48 57 51" /><path markerEnd="url(#week-seven-demo-arrow)" d="M 43 51 Q 18 47 22 24" /></svg>
      <motion.button ref={(element) => { signRefs.current[0] = element; }} className="week-seven-demo-control sign first" tabIndex={-1} animate={{ backgroundColor: ["#fff", "#fff", "#fff", "#dcfce7", "#dcfce7", "#dcfce7", "#dcfce7", "#dcfce7", "#fff"], borderColor: ["#cbd5e1", "#cbd5e1", "#cbd5e1", "#22c55e", "#22c55e", "#22c55e", "#22c55e", "#22c55e", "#cbd5e1"], scale: [1, 1, .94, 1.08, 1, 1, 1, 1, 1] }} transition={transition}><motion.span animate={{ opacity: [1, 1, 1, 0, 0, 0, 0, 0, 1] }} transition={transition}>?</motion.span><motion.span className="fixed" animate={{ opacity: [0, 0, 0, 1, 1, 1, 1, 1, 0] }} transition={transition}>+</motion.span></motion.button>
      <motion.button ref={(element) => { signRefs.current[1] = element; }} className="week-seven-demo-control sign second" tabIndex={-1} animate={{ backgroundColor: ["#fff", "#fff", "#fff", "#fff", "#fff", "#dcfce7", "#dcfce7", "#dcfce7", "#fff"], borderColor: ["#cbd5e1", "#cbd5e1", "#cbd5e1", "#cbd5e1", "#cbd5e1", "#22c55e", "#22c55e", "#22c55e", "#cbd5e1"], scale: [1, 1, 1, 1, .94, 1.08, 1, 1, 1] }} transition={transition}><motion.span animate={{ opacity: [1, 1, 1, 1, 1, 0, 0, 0, 1] }} transition={transition}>?</motion.span><motion.span className="fixed" animate={{ opacity: [0, 0, 0, 0, 0, 1, 1, 1, 0] }} transition={transition}>−</motion.span></motion.button>
      {targets[0] && <motion.span className="week-seven-demo-hand" style={{ left: targets[0].x - 6, top: targets[0].y - 4 }} animate={{ opacity: [0, 0, 1, 1, 0, 0, 0, 0, 0], scale: [1, 1, .82, 1, 1, 1, 1, 1, 1] }} transition={transition}><MousePointer2 /></motion.span>}
      {targets[1] && <motion.span className="week-seven-demo-hand" style={{ left: targets[1].x - 6, top: targets[1].y - 4 }} animate={{ opacity: [0, 0, 0, 0, 1, 1, 0, 0, 0], scale: [1, 1, 1, 1, .82, 1, 1, 1, 1] }} transition={transition}><MousePointer2 /></motion.span>}
    </div>
    <div className="week-seven-demo-prediction"><b>{text.question}</b><div>{text.options.map((option, index) => <motion.span key={option} className={index === 0 ? "answer" : ""} animate={index === 0 ? { color: ["#526078", "#526078", "#526078", "#526078", "#526078", "#526078", "#17643e", "#17643e", "#526078"], backgroundColor: ["#fff", "#fff", "#fff", "#fff", "#fff", "#fff", "#e8f5ee", "#e8f5ee", "#fff"], borderColor: ["#d6dbe7", "#d6dbe7", "#d6dbe7", "#d6dbe7", "#d6dbe7", "#d6dbe7", "#65ad8a", "#65ad8a", "#d6dbe7"] } : undefined} transition={transition}>{String.fromCharCode(65 + index)} · {option}</motion.span>)}</div></div>
    <motion.div className="week-seven-demo-success" animate={{ opacity: [0, 0, 0, 0, 0, 0, 0, 1, 0], y: [3, 3, 3, 3, 3, 3, 3, 0, 3] }} transition={transition}>✓ {text.result}</motion.div>
  </div>;
}

function WeekSevenStockRaceDemo() {
  const { locale } = useI18n();
  const stageRef = useRef<HTMLDivElement>(null);
  const tankRefs = useRef<Array<HTMLElement | null>>([]);
  const targets = useMeasuredDemoTargets(stageRef, tankRefs);
  const demoCopy = {
    tr: { input: "Giriş", output: "Çıkış", result: "A ilk ulaştı" },
    en: { input: "Inflow", output: "Outflow", result: "A arrived first" },
  } as const;
  const text = demoCopy[locale];
  const transition = { duration: 10, repeat: Infinity, ease: "easeInOut" as const, times: [0, .13, .26, .42, .6, .76, .9, 1] };
  return <div className="module-demo week-seven-stock-demo" aria-hidden="true">
    <div ref={stageRef} className="week-seven-stock-demo-stage">
      {[{ id: "A", input: 12, output: 4, heights: [24, 24, 24, 42, 65, 84, 84, 24] }, { id: "B", input: 7, output: 3, heights: [48, 48, 48, 57, 67, 75, 75, 48] }].map((tank, index) => <div ref={(element) => { tankRefs.current[index] = element; }} className="week-seven-stock-demo-tank" key={tank.id}><div><motion.i animate={{ height: tank.heights.map((height) => `${height}%`) }} transition={transition} /></div><b>{tank.id}</b><small>↓ {text.input} +{tank.input}</small><small>↘ {text.output} −{tank.output}</small></div>)}
      {targets[0] && <motion.span className="week-seven-stock-demo-hand" style={{ left: targets[0].x - 6, top: targets[0].y - 4 }} animate={{ scale: [1, 1, .82, 1, 1, 1, 1, 1], opacity: [0, 0, 1, 1, 0, 0, 0, 0] }} transition={transition}><MousePointer2 /></motion.span>}
    </div>
    <motion.div className="week-seven-demo-success" animate={{ opacity: [0, 0, 0, 0, 0, 0, 1, 0] }} transition={transition}>✓ {text.result}</motion.div>
  </div>;
}

function WeekSevenDrawCurveDemo() {
  const transition = { duration: 10, repeat: Infinity, ease: "easeInOut" as const, times: [0, .15, .3, .48, .65, .8, .92, 1] };
  return <div className="module-demo week-seven-curve-demo" aria-hidden="true">
    <div className="week-seven-curve-demo-chart">
      <svg viewBox="0 0 100 58" preserveAspectRatio="none"><path className="axis" d="M5 4V53H96" /><line x1="43" y1="4" x2="43" y2="53" /><path className="past" d="M7 48 C20 44 31 37 43 30" /><motion.path className="student" d="M43 30 C57 25 70 17 93 9" initial={false} animate={{ pathLength: [0, 0, .2, .7, 1, 1, 1, 0], opacity: [0, 0, 1, 1, 1, .55, .55, 0] }} transition={transition} /><motion.path className="actual" d="M43 30 C57 27 72 19 93 8" initial={false} animate={{ pathLength: [0, 0, 0, 0, 0, .2, 1, 0], opacity: [0, 0, 0, 0, 0, 1, 1, 0] }} transition={transition} /><motion.g className="week-seven-curve-demo-hand" animate={{ x: [43, 43, 55, 72, 93, 93, 93, 43], y: [30, 30, 25, 17, 9, 9, 9, 30], opacity: [0, 1, 1, 1, 1, .3, 0, 0] }} transition={transition}><path d="M0 0L.8 4.2L1.8 3.2L3 5.8L4 5.3L2.9 2.5L5.1 2.5Z" /></motion.g></svg>
    </div>
    <motion.div className="week-seven-demo-success" animate={{ opacity: [0, 0, 0, 0, 0, 0, 1, 0] }} transition={transition}>✓</motion.div>
  </div>;
}

function WeekEightCrisisDemo() {
  const { locale } = useI18n();
  const people = [
    { role: { tr: "Planlama", en: "Planning" }, proposal: { tr: "İkiye bölelim.", en: "Split it in two." } },
    { role: { tr: "Ekip", en: "Team" }, proposal: { tr: "Deneyimi taşıyalım.", en: "Move experience." } },
    { role: { tr: "Kalite", en: "Quality" }, proposal: { tr: "Kontrol ekleyelim.", en: "Add inspection." } },
    { role: { tr: "Üretim", en: "Production" }, proposal: { tr: "Hattı hızlandıralım.", en: "Speed up the line." } },
  ];
  const tokenOwners = [2, 2, 3] as const;
  const tokenTimes = [[0, .08, .22, .82, .9, 1], [0, .25, .39, .82, .9, 1], [0, .42, .56, .82, .9, 1]];
  const loop = { duration: 5.2, repeat: Infinity, ease: "easeInOut" as const, times: [0, .18, .44, .7, .88, 1] };
  return <div className="module-demo week-eight-crisis-demo" aria-hidden="true">
    <motion.div className="week-eight-demo-table" animate={{ boxShadow: ["0 8px 18px #7e572826", "0 8px 18px #7e572826", "0 0 0 7px #78c7a433", "0 0 0 7px #78c7a400", "0 8px 18px #7e572826", "0 8px 18px #7e572826"] }} transition={loop}><span>8</span></motion.div>
    {people.map((person, index) => <motion.div key={person.role.en} className={`week-eight-demo-person person-${index + 1}`} animate={index >= 2 ? { scale: [1, 1, 1.04, 1.04, 1, 1], filter: ["brightness(1)", "brightness(1)", "brightness(1.08)", "brightness(1.08)", "brightness(1)", "brightness(1)"] } : undefined} transition={loop}>
      <i><b /></i><span><strong>{person.role[locale]}</strong><small>{person.proposal[locale]}</small></span>
      <em className="week-eight-demo-token-slot">{tokenOwners.map((owner, token) => {
        if (owner !== index) return null;
        const startX = index === 2 ? 88 : -88;
        const spread = token < 2 ? (token === 0 ? -6 : 6) : 0;
        return <motion.i data-token-owner={owner} className={`week-eight-demo-token token-${token + 1}`} key={token} animate={{ x: [startX, startX, spread, spread, spread, startX], y: [34, 34, 0, 0, 0, 34], opacity: [0, 1, 1, 1, 0, 0], scale: [1, .82, 1.08, 1, .9, 1] }} transition={{ duration: 5.2, repeat: Infinity, repeatDelay: .35, ease: "easeInOut", times: tokenTimes[token] }}>●</motion.i>;
      })}</em>
    </motion.div>)}
    <div className="week-eight-demo-gauges">{["", "", ""].map((_, index) => <span key={index}><motion.i animate={{ width: ["50%", "50%", `${72 + index * 6}%`, `${72 + index * 6}%`, "50%", "50%"] }} transition={loop} /></span>)}</div>
  </div>;
}

function WeekEightEvidenceDemo() {
  const { locale } = useI18n();
  const loop = { duration: 5.8, repeat: Infinity, ease: "easeInOut" as const, times: [0, .16, .34, .56, .76, 1] };
  return <div className="module-demo week-eight-evidence-demo" aria-hidden="true">
    <div className="week-eight-demo-files">{[0, 1, 2, 3, 4].map((index) => <motion.span key={index} animate={index === 1 || index === 3 ? { rotateX: [0, 0, -68, -68, 0, 0], backgroundColor: ["#f5c768", "#f5c768", "#bde6d2", "#bde6d2", "#bde6d2", "#f5c768"] } : undefined} transition={{ ...loop, delay: index === 3 ? .35 : 0 }}><i>{index + 1}</i></motion.span>)}</div>
    <motion.div className="week-eight-demo-report" animate={{ opacity: [0, 0, 1, 1, 0, 0], y: [8, 8, 0, 0, -5, 8], scale: [.94, .94, 1, 1, .96, .94] }} transition={loop}><b>{locale === "tr" ? "Rota raporu" : "Route report"}</b><svg viewBox="0 0 80 30"><path d="M7 24c14-22 20 5 33-12s21 12 33-5" /><circle cx="7" cy="24" r="3" /><circle cx="73" cy="7" r="3" /></svg></motion.div>
    <motion.div className="week-eight-demo-collected" animate={{ opacity: [0, 0, 1, 1, 0, 0] }} transition={loop}><span>✓ {locale === "tr" ? "Rota verimsiz" : "Route inefficient"}</span><span>✓ {locale === "tr" ? "Yoğunluk yüksek" : "High density"}</span></motion.div>
    <motion.div className="week-eight-demo-solutions" animate={{ opacity: [0, 0, 0, .2, 1, 0], y: [8, 8, 8, 8, 0, 8] }} transition={loop}><span>{locale === "tr" ? "Forklift" : "Forklift"}</span><span className="selected">{locale === "tr" ? "Rota düzeni" : "Route plan"}</span><span>{locale === "tr" ? "Depoyu büyüt" : "Expand storage"}</span></motion.div>
    <span className="week-eight-demo-credit"><motion.b animate={{ opacity: [1, 1, 0, 0, 0, 1] }} transition={loop}>100</motion.b><motion.b animate={{ opacity: [0, 0, 1, 1, 0, 0] }} transition={loop}>70</motion.b><motion.b animate={{ opacity: [0, 0, 0, 0, 1, 0] }} transition={loop}>45</motion.b></span>
    <motion.strong className="week-eight-demo-stamp" animate={{ opacity: [0, 0, 0, 0, 1, 0], scale: [1.5, 1.5, 1.5, 1.5, 1, 1.5], rotate: [-10, -10, -10, -10, -5, -10] }} transition={loop}>{locale === "tr" ? "ONAY" : "APPROVED"}</motion.strong>
  </div>;
}

function WeekElevenInvestmentDemo() {
  const { locale } = useI18n();
  const [elapsedMs, setElapsedMs] = useState(0);
  useEffect(() => {
    const advance = window.setInterval(() => setElapsedMs(value => Math.min(10_000, value + 100)), 100);
    return () => window.clearInterval(advance);
  }, []);
  const cost = 100_000;
  const annualBenefit = 18_000;
  const year = Math.min(6, 1 + Math.floor(elapsedMs / 700));
  const confirmed = elapsedMs >= 4_200;
  const revealYear = confirmed ? Math.min(6, 1 + Math.floor((elapsedMs - 4_200) / 500)) : 0;
  const accumulated = annualBenefit * revealYear;
  const tilt = Math.max(-8, Math.min(8, (accumulated - cost) / cost * 8));
  const formatMoney = (value: number) => new Intl.NumberFormat(locale === "tr" ? "tr-TR" : "en-US", { maximumFractionDigits: 0 }).format(value) + (locale === "tr" ? " TL" : "");
  const yearText = locale === "tr" ? `${year}. yıl` : `Year ${year}`;
  return <div className="module-demo week-eleven-investment-demo" aria-hidden="true">
    <div className="week-eleven-scale-demo-data"><span className="investment-cost-card"><small>{locale === "tr" ? "Maliyet" : "Cost"}</small><b>{formatMoney(cost)}</b></span><span className="investment-benefit-card"><small>{locale === "tr" ? "Yıllık fayda" : "Annual benefit"}</small><b>{formatMoney(annualBenefit)}</b></span></div>
    <WeekElevenInvestmentScaleVisual tilt={confirmed ? tilt : 0} coinCount={revealYear} scaleLabel={locale === "tr" ? "Yatırım terazisi" : "Investment scale"} className="week-eleven-scale-visual" />
    {!confirmed ? <div className="week-eleven-scale-demo-controls"><label><strong>{yearText}</strong><input type="range" min="1" max="6" value={year} readOnly /></label><strong className="week-eleven-demo-confirm">{locale === "tr" ? "Yılı Onayla" : "Confirm Year"}</strong></div>
      : <div className="week-eleven-scale-demo-result"><span>{locale === "tr" ? "Maliyet" : "Cost"}</span><strong>{locale === "tr" ? "6. yıl" : "Year 6"}</strong><span>{locale === "tr" ? "Birikmiş fayda" : "Accumulated benefit"} <b>{formatMoney(accumulated)}</b></span></div>}
  </div>;
}

function WeekElevenQualityDemo() {
  const { locale } = useI18n();
  const [active, setActive] = useState(false);
  const [resultReady, setResultReady] = useState(false);
  const sample = qualityCases[0]!;
  const [counts, setCounts] = useState({ A: { good: 0, defective: 0 }, B: { good: 0, defective: 0 } });
  const completedProductsRef = useRef(new Set<string>());
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setActive(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);
  const recordProductCompletion = (lineId: "A" | "B", productIndex: number, isGood: boolean) => {
    const key = `${lineId}-${productIndex}`;
    if (completedProductsRef.current.has(key)) return;
    completedProductsRef.current.add(key);
    setCounts(previous => ({ ...previous, [lineId]: { ...previous[lineId], [isGood ? "good" : "defective"]: previous[lineId][isGood ? "good" : "defective"] + 1 } }));
    if (completedProductsRef.current.size === sample.lineA.total + sample.lineB.total) setResultReady(true);
  };
  return <div className="module-demo week-eleven-quality-demo" aria-hidden="true">
    {(["A", "B"] as const).map(lineId => {
      const line = lineId === "A" ? sample.lineA : sample.lineB;
      const rate = `${Math.round(line.good / line.total * 1000) / 10}%`;
      return <div className={`week-eleven-demo-line line-${lineId}`} key={lineId}>
        <div className="week-eleven-demo-line-head"><b>{lineId}</b><span>{locale === "tr" ? "Üretim" : "Produced"} <strong>{line.total}</strong></span></div>
        <WeekElevenQualityLineVisual lineId={lineId} total={line.total} good={line.good} active={active} resultReady={resultReady} reducedMotion={false} staggerSeconds={.55} goodLabel={locale === "tr" ? "Sağlam" : "Good"} rejectLabel={locale === "tr" ? "Hatalı" : "Reject"} onProductComplete={(productIndex, isGood) => recordProductCompletion(lineId, productIndex, isGood)} className="week-eleven-quality-svg" />
        <div className="week-eleven-demo-line-stats"><span className="good">✓ {locale === "tr" ? "Sağlam" : "Good"} <b>{counts[lineId].good}</b></span><span className="defective">× {locale === "tr" ? "Hatalı" : "Defective"} <b>{counts[lineId].defective}</b></span>{resultReady && <strong>{rate}</strong>}</div>
      </div>;
    })}
    <small>{locale === "tr" ? "İki hattın sağlam ürün oranını karşılaştır." : "Compare good-product rates across both lines."}</small>
  </div>;
}

function WeekTenFishboneDemo() {
  const { locale } = useI18n();
  return <div className="module-demo week-ten-funnel-demo" aria-hidden="true">
    <div className="week-ten-v3-hunt-preview"><div><small>{locale === "tr" ? "NORMAL" : "NORMAL"}</small><span>⚙︎</span><i>▰ ▰ ▰</i></div><div><small>{locale === "tr" ? "SORUNLU" : "FAULTY"}</small><span>⚙︎</span><i>▰ ▱ ▰</i></div></div>
    <div className="week-ten-v3-hotspots">{["⚙︎","◉","▤","◷","▧","▦"].map((item,index)=><motion.i key={item+index} animate={index<3?{backgroundColor:["#fff","#dcefe3","#fff"],scale:[1,.9,1]}:undefined} transition={{duration:2.8,repeat:Infinity,delay:index*.14}}>{item}</motion.i>)}</div>
    <motion.svg className="week-ten-v3-hand" viewBox="0 0 48 64" animate={{x:[-30,-10,10,30],y:[0,0,0,36]}} transition={{duration:9,repeat:Infinity,ease:"easeInOut",times:[0,.3,.62,.82]}} aria-hidden="true"><path d="M18 31V10a5 5 0 0 1 10 0v18-7a5 5 0 0 1 10 0v7-4a5 5 0 0 1 9 2v15c0 13-8 21-21 21h-3C11 62 4 51 4 43V33a5 5 0 0 1 10 0v8" fill="#f6c4a3" stroke="#153d55" strokeWidth="3" strokeLinejoin="round"/></motion.svg>
    <small>{locale === "tr" ? "İki görünümü karşılaştır, üç anlamlı farkı seç" : "Compare both views and select three meaningful differences"}</small>
  </div>;
}

function WeekTenParetoDemo() {
  const { locale } = useI18n();
  return <div className="module-demo week-ten-quality-demo" aria-hidden="true">
    <div className="week-ten-v3-domino-chain">{[42,26,18,9,5].map((value,index)=><motion.i key={value} animate={{rotate:index<3?[0,14,0]:0}} transition={{duration:2.6,repeat:Infinity,delay:index*.2}}><b>•</b>{value}</motion.i>)}</div>
    <div className="week-ten-quality-demo-top"><strong>{locale === "tr" ? "Hedef en az %75" : "Target at least 75%"}</strong><span>{locale === "tr" ? "3 taş" : "3 tiles"}</span></div>
    <motion.svg className="week-ten-v3-hand domino" viewBox="0 0 48 64" animate={{x:[-34,0,32],y:[0,-8,25]}} transition={{duration:9,repeat:Infinity,ease:"easeInOut",times:[0,.45,.8]}} aria-hidden="true"><path d="M18 31V10a5 5 0 0 1 10 0v18-7a5 5 0 0 1 10 0v7-4a5 5 0 0 1 9 2v15c0 13-8 21-21 21h-3C11 62 4 51 4 43V33a5 5 0 0 1 10 0v8" fill="#f6c4a3" stroke="#153d55" strokeWidth="3" strokeLinejoin="round"/></motion.svg>
    <small>{locale === "tr" ? "Etkiyi sırala, hedefi karşılayan son taşı seç" : "Rank the impact and choose the last tile that meets the target"}</small>
  </div>;
}

function WeekTenLossChaseDemo() {
  const { locale } = useI18n();
  const folderNames = locale === "tr" ? ["Üretim", "Kalite", "Depo", "Sevkiyat"] : ["Production", "Quality", "Storage", "Shipping"];
  return <div className="module-demo week-ten-loss-demo" aria-hidden="true">
    <div className="week-ten-loss-files">{folderNames.map((name, index) => <motion.div key={name} className={`week-ten-loss-folder folder-${index}`} animate={index < 3 ? { y: [0, -3, 0], rotate: [0, -1, 0] } : undefined} transition={{ duration: 2.8, repeat: Infinity, delay: index * .18 }}><span className="folder-tab"/><b>{name}</b><small>{index < 3 ? (locale === "tr" ? "Kayıt var" : "Records") : (locale === "tr" ? "Kapalı" : "Closed")}</small></motion.div>)}</div>
    <div className="week-ten-loss-paper"><strong>{locale === "tr" ? "Olay kayıtları" : "Incident records"}</strong><span><i/> {locale === "tr" ? "Makine" : "Machine"} <b>5 × 50</b></span><span><i/> {locale === "tr" ? "Etiket" : "Label"} <b>15 × 10</b></span><span><i/> {locale === "tr" ? "Sensör" : "Sensor"} <b>4 × 150</b></span></div>
    <div className="week-ten-loss-priorities"><span>01&nbsp; {locale === "tr" ? "Önceliği seç" : "Choose priority"}</span><span>02&nbsp; {locale === "tr" ? "Önceliği seç" : "Choose priority"}</span></div>
    <motion.svg className="week-ten-loss-hand" viewBox="0 0 48 64" animate={{ x: [-58, -22, 18, 52], y: [4, -13, 8, 28] }} transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", times: [0, .28, .63, .86] }} aria-hidden="true"><path d="M18 31V10a5 5 0 0 1 10 0v18-7a5 5 0 0 1 10 0v7-4a5 5 0 0 1 9 2v15c0 13-8 21-21 21h-3C11 62 4 51 4 43V33a5 5 0 0 1 10 0v8" fill="#f6c4a3" stroke="#153d55" strokeWidth="3" strokeLinejoin="round"/></motion.svg>
    <small>{locale === "tr" ? "Üç dosyayı incele, hedefe göre iki öncelik belirle" : "Open three files and choose two priorities for the goal"}</small>
  </div>;
}

function useWeekThirteenDemoTime(startedAt?: string) {
  const localStart=useRef(0);
  const [tick,setTick]=useState(0);
  useEffect(()=>{
    localStart.current=performance.now();
    const update=()=>{
      const elapsed=startedAt?(Date.now()-new Date(startedAt).getTime())/1000:(performance.now()-localStart.current)/1000;
      const bounded=Math.max(0,Math.min(MODULE_COUNTDOWN_SECONDS,elapsed));
      setTick(window.matchMedia("(prefers-reduced-motion: reduce)").matches?(bounded<4?2:bounded<8?6:9):bounded);
    };
    update();const timer=window.setInterval(update,80);return()=>window.clearInterval(timer);
  },[startedAt]);
  return tick;
}

function WeekThirteenDesignDemo({startedAt}:{startedAt?:string}) {
  const { locale } = useI18n();
  const tick=useWeekThirteenDemoTime(startedAt);
  const selected=[2,2,0],active=tick<3.2?0:tick<6.4?1:2;
  const keys=["wheels","motors","bodies"] as const;
  const labels=locale==="tr"?["Tekerlek","Motor","Kasa"]:["Wheels","Motor","Body"];
  return <div className="module-demo week-thirteen-demo week13-design-demo" aria-hidden="true"><div className="week13-demo-selection">
    {keys.map((key,group)=><div className="week13-demo-selection-row" key={key}><b>{labels[group]}</b><div className="week13-demo-selection-options">{designParts[key].map((part,option)=><span key={option} className={tick>=(group+1)*3-0.2&&option===selected[group]?"chosen":""} title={part[locale]}><PartArt group={group} option={option}/>{tick>=(group+1)*3-0.2&&option===selected[group]&&<i>✓</i>}</span>)}</div></div>)}
    {tick<9.4&&<span className="week13-demo-hand" style={{top:`${(active+.5)/3*100}%`,left:active===2?"36%":"84%"}}>👆</span>}
  </div></div>;
}

function WeekThirteenTimeDemo({startedAt}:{startedAt?:string}) {
  const { locale } = useI18n();
  const tick=useWeekThirteenDemoTime(startedAt);
  const item=timeCases[0],wallStart=tick<1?0:tick<4?Math.min(2,(tick-1)/3*2):2,roofStart=tick<5?2:tick<8?2+(tick-5)/3*2:4;
  const start=[0,wallStart,roofStart,4],active=tick<4?1:tick<8?2:-1;
  return <div className="module-demo week-thirteen-demo week13-time-demo" aria-hidden="true"><div className="week13-demo-gantt">
    <div className="week13-demo-gantt-axis"><span/>{Array.from({length:item.days},(_,day)=><b key={day}>{day+1}</b>)}</div>
    {[0,1,2,3].map(task=><div className="week13-demo-gantt-row" key={task}><span>{timeTaskNames[task][locale]}</span><div className="week13-demo-gantt-track"><i className={task===active?"dragging":""} style={{left:`${start[task]/item.days*100}%`,width:`${item.durations[task]/item.days*100}%`}}>{item.durations[task]}</i>{task===active&&<span className="week13-demo-gantt-hand" style={{left:`${(start[task]+item.durations[task]/2)/item.days*100}%`}}>👆</span>}</div></div>)}
    {tick>=8&&<span className="week13-demo-plan-check">✓</span>}
  </div></div>;
}

function WeekFourteenDemo({kind,startedAt}:{kind:"assembly"|"value";startedAt?:string}) {
  const {locale}=useI18n(),tick=useWeekThirteenDemoTime(startedAt),product=kind==="assembly"?"kettle":"lamp",part=kind==="assembly"?"grip":"wireless";
  const progress=Math.max(0,Math.min(1,(tick-1)/6.4)),x=kind==="assembly"?68-progress*37:70,y=kind==="assembly"?36+progress*22:61;
  const done=tick>=7.4;
  return <div className={`module-demo ${week14Styles.demo} ${kind==="value"?week14Styles.demoValue:""}`} aria-hidden="true">
    <ProductScene product={product} caseId={kind==="value"?"task-lamp":"handle"} answerPart={kind==="value"?"wireless":undefined} highlightedPart={kind==="assembly"&&!done?"grip":!done?"wireless":null} completed={done}/>
    {kind==="assembly"&&<div className={week14Styles.demoPart} style={{left:`${x}%`,top:`${y}%`,opacity:done?0:1}}><PartGlyph product={product} id={part}/></div>}
    {kind==="assembly"&&<div className={week14Styles.demoTarget} style={{left:"31%",top:"58%"}}>{done?"✓":"＋"}</div>}
    {kind==="assembly"&&<svg className={week14Styles.demoCursor} style={{left:`${x+3}%`,top:`${y+10}%`,opacity:done?0:1}} viewBox="0 0 32 42"><path d="M11 22V5a4 4 0 0 1 8 0v16-6a4 4 0 0 1 8 0v13c0 8-5 12-12 12S3 32 3 26v-6a4 4 0 0 1 8 0" fill="#f6cfb5" stroke="#426b7a" strokeWidth="2"/></svg>}
    {kind==="value"&&<><span className={week14Styles.demoNeed}>{locale==="tr"?"İhtiyaç: ayarlı ve dengeli ışık · kablosuz gerekmez":"Need: adjustable, stable light · no wireless required"}</span><span className={week14Styles.demoFeature} data-off={done}>{locale==="tr"?"Kablosuz modül":"Wireless module"}</span></>}
    {done&&<span className={week14Styles.demoResult}>{kind==="value"?"120 → 102":"✓"}</span>}
    <span className={week14Styles.demoCaption}>{kind==="assembly"?(locale==="tr"?"İkinci parçaya dokun veya parçayı diğerine sürükle.":"Tap a second part or drag one onto the other."):(locale==="tr"?"Özelliğe dokun; sistem sonucu hemen değerlendirir.":"Tap a feature to evaluate it immediately.")}</span>
  </div>;
}

const demos: Record<ModuleId, () => ReactNode> = {
  1: ModuleOneDemo,
  2: ModuleTwoDemo,
  3: ModuleThreeDemo,
  4: ModuleFourDemo,
  5: ModuleFiveDemo,
};

export function ModuleGameplayDemo({ moduleId, weekId = 1, weekNineVersion = "v1", weekTenVersion = "v4", startedAt }: { moduleId: ModuleId; weekId?: number; weekNineVersion?: "v1" | "v2"; weekTenVersion?: "v1" | "v2" | "v3" | "v4"; startedAt?: string }) {
  if(weekId===14&&moduleId<=2)return <MotionConfig reducedMotion="user"><WeekFourteenDemo kind={moduleId===1?"assembly":"value"} startedAt={startedAt}/></MotionConfig>;
  if(weekId===13&&moduleId===1)return <MotionConfig reducedMotion="user"><WeekThirteenDesignDemo startedAt={startedAt}/></MotionConfig>;
  if(weekId===13&&moduleId===2)return <MotionConfig reducedMotion="user"><WeekThirteenTimeDemo startedAt={startedAt}/></MotionConfig>;
  const Demo = weekId === 10 && moduleId === 1
    ? WeekTenFishboneDemo
    : weekId === 10 && moduleId === 2
      ? weekTenVersion === "v3" ? WeekTenParetoDemo : WeekTenLossChaseDemo
      : weekId === 9 && moduleId === 1 && weekNineVersion === "v2"
    ? WeekNineForestDemo
    : weekId === 9 && moduleId === 2 && weekNineVersion === "v2"
      ? WeekNineCriteriaDemo
      : weekId === 9 && moduleId === 1
        ? WeekNineForestV1Demo
        : weekId === 9 && moduleId === 2
          ? WeekNineCriteriaV1Demo
      : weekId === 3 && moduleId === 1
    ? WeekThreeHierarchyDemo
    : weekId === 3 && moduleId === 2
      ? WeekThreeMissingStepDemo
      : weekId === 3 && moduleId === 3
        ? WeekThreeFlowchartDemo
      : weekId === 4 && moduleId === 1
        ? WeekFourFactoryDemo
      : weekId === 4 && moduleId === 2
        ? WeekFourBossApproachDemo
      : weekId === 4 && moduleId === 3
        ? WeekFourSystemProcessDemo
      : weekId === 5 && moduleId === 1
        ? WeekFiveDelayTrailDemo
      : weekId === 5 && moduleId === 2
        ? WeekFiveProblemHunterDemo
      : weekId === 5 && moduleId === 3
        ? WeekFiveBalanceMasterDemo
      : weekId === 6 && moduleId === 1
        ? WeekSixFlowOperationDemo
      : weekId === 6 && moduleId === 2
        ? WeekSixSimulationRepairDemo
      : weekId === 6 && moduleId === 3
        ? WeekSixModelAgencyDemo
      : weekId === 7 && moduleId === 1
        ? WeekSevenLoopSignsDemo
      : weekId === 7 && moduleId === 2
        ? WeekSevenStockRaceDemo
      : weekId === 7 && moduleId === 3
        ? WeekSevenDrawCurveDemo
      : weekId === 8 && moduleId === 1
        ? WeekEightCrisisDemo
      : weekId === 8 && moduleId === 2
        ? WeekEightEvidenceDemo
      : weekId === 11 && moduleId === 1
        ? WeekElevenInvestmentDemo
      : weekId === 11 && moduleId === 2
        ? WeekElevenQualityDemo
      : weekId === 13 && moduleId === 1
        ? WeekThirteenDesignDemo
      : weekId === 13 && moduleId === 2
        ? WeekThirteenTimeDemo
      : demos[moduleId];
  return <MotionConfig reducedMotion="user"><Demo /></MotionConfig>;
}
