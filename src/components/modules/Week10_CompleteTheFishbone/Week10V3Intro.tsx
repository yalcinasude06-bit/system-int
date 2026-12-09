"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { huntScenarios } from "./week10HuntDominoContent";
import { renderHuntSceneSvg, getHuntSceneSpec } from "./week10HuntScenes";

type Locale = "tr" | "en";
type Mode = "hunt" | "domino" | "loss-chase";

const huntTutorialCopy = {
  tr: { case: "Örnek vaka · Montaj istasyonu", normal: "Normal", faulty: "Sorunlu", selected: "nokta seçildi", next: "Sonraki vaka", steps: ["Normal ve sorunlu sahneyi karşılaştır.", "Sorunla ilişkili üç noktayı seç.", "Seçimler tamamlanınca sonraki vakaya geç."] },
  en: { case: "Sample case · Assembly station", normal: "Normal", faulty: "Faulty", selected: "points selected", next: "Next case", steps: ["Compare the normal and faulty scenes.", "Select three points related to the problem.", "When all three are selected, continue."] },
} as const;

const lossTutorialCopy = {
  tr: { rights: "dosya hakkı kaldı", record: "Dosya içeriği", analysis: "Üç dosyadan birleşik bulgular", problem: "Problem", events: "Olay", total: "Toplam kayıp", selected: "öncelik seçildi", next: "Sonraki vaka", loss: "kayıp" },
  en: { rights: "file opens left", record: "File contents", analysis: "Combined findings from 3 files", problem: "Problem", events: "Events", total: "Total loss", selected: "priorities selected", next: "Next case", loss: "loss" },
} as const;

function useDemoTargets(count: number) {
  const boardRef = useRef<HTMLDivElement>(null);
  const targetRefs = useRef<Array<HTMLElement | null>>([]);
  const [points, setPoints] = useState<Array<{ x: number; y: number } | null>>([]);

  useEffect(() => {
    const measure = () => {
      const board = boardRef.current;
      if (!board) return;
      const bounds = board.getBoundingClientRect();
      setPoints(targetRefs.current.slice(0, count).map((target) => {
        if (!target || !bounds.width || !bounds.height) return null;
        const rect = target.getBoundingClientRect();
        return { x: rect.left - bounds.left + rect.width / 2, y: rect.top - bounds.top + rect.height / 2 };
      }));
    };
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    if (boardRef.current) observer?.observe(boardRef.current);
    targetRefs.current.slice(0, count).forEach((target) => { if (target) observer?.observe(target); });
    window.addEventListener("resize", measure);
    return () => { observer?.disconnect(); window.removeEventListener("resize", measure); };
  }, [count]);

  const targetRef = useCallback((index: number) => (element: HTMLElement | null) => {
    targetRefs.current[index] = element;
  }, []);

  return { boardRef, targetRef, points };
}

function TutorialHand({ point, visible, tapping }: { point: { x: number; y: number } | null; visible: boolean; tapping: boolean }) {
  if (!point || !visible) return null;
  return <>
    {tapping && <i aria-hidden="true" className="w10-intro-touch" style={{ left: point.x, top: point.y }} />}
    <span aria-hidden="true" className={`w10-intro-hand ${tapping ? "tapping" : ""}`} style={{ left: point.x, top: point.y }}>👆</span>
  </>;
}

function HuntTutorial({ locale, elapsed }: { locale: Locale; elapsed: number }) {
  const sample = huntScenarios[0];
  const spec = getHuntSceneSpec(sample.id);
  const { boardRef, targetRef, points } = useDemoTargets(4);
  const selectedCount = elapsed >= 7 ? 3 : elapsed >= 5 ? 2 : elapsed >= 4 ? 1 : 0;
  const pointerIndex = elapsed < 2 ? -1 : elapsed < 4 ? 0 : elapsed < 5 ? 1 : elapsed < 7 ? 2 : 3;
  const tapWindows = [[3.62, 4], [4.62, 5], [6.62, 7], [9.08, 9.58]] as const;
  const tapWindow = tapWindows.find((_, index) => index === pointerIndex);
  const tapping = Boolean(tapWindow && elapsed >= tapWindow[0] && elapsed < tapWindow[1]);
  const point = pointerIndex >= 0 ? points[pointerIndex] ?? null : null;
  const copy = huntTutorialCopy[locale];
  const anchors = spec?.anchors ?? [];

  return <div ref={boardRef} className="w10-v3-demo hunt w10-demo-interactive" data-demo-only="true" data-tutorial-phase={pointerIndex}>
    <div className="w10-demo-case-label">{copy.case}</div>
    <div className="w10-demo-hunt-scenes">
      <div className={`w10-demo-scene-panel ${elapsed < 2 ? "compare-focus" : ""}`}>
        <span>{copy.normal}</span>
        <div className="w10-demo-scene-art" dangerouslySetInnerHTML={{ __html: renderHuntSceneSvg(sample, false, locale) }} />
      </div>
      <div className={`w10-demo-scene-panel faulty ${elapsed < 2 ? "compare-focus" : ""}`}>
        <span>{copy.faulty}</span>
        <div className="w10-demo-scene-art" dangerouslySetInnerHTML={{ __html: renderHuntSceneSvg(sample, true, locale) }} />
        <div className="w10-demo-hunt-points" aria-hidden="true">
          {sample.objects.map((object, index) => <span
            key={object.id}
            ref={index < 3 ? targetRef(index) : undefined}
            className={`w10-demo-hunt-point ${index < selectedCount ? "selected" : ""} ${pointerIndex === index ? "focused" : ""}`}
            style={{ left: `${anchors[index]?.[0] ?? 0}%`, top: `${anchors[index]?.[1] ?? 0}%` }}
          >{index + 1}</span>)}
        </div>
      </div>
    </div>
    <div className="w10-demo-hunt-footer">
      <span className="w10-demo-selection-count"><b>{selectedCount}/3</b> {copy.selected}</span>
      <button ref={targetRef(3)} type="button" disabled={selectedCount < 3} className={selectedCount === 3 ? "ready" : ""}>{copy.next}<span aria-hidden="true"> →</span></button>
    </div>
    <TutorialHand point={point} visible={pointerIndex >= 0} tapping={tapping} />
  </div>;
}

const lossSample = {
  title: { tr: "Örnek vaka · Sevkiyat kayıpları", en: "Sample case · Shipping losses" },
  objective: { tr: "En yüksek toplam kayba yol açan iki problemi bul.", en: "Find the two problems with the highest total loss." },
  folders: [
    { id: "A", label: { tr: "Kabul", en: "Receiving" }, counts: [7, 2, 4, 3, 1] },
    { id: "B", label: { tr: "Depo", en: "Warehouse" }, counts: [6, 3, 5, 2, 2] },
    { id: "C", label: { tr: "Paketleme", en: "Packing" }, counts: [5, 2, 3, 4, 2] },
    { id: "D", label: { tr: "Teslimat", en: "Delivery" }, counts: [0, 0, 0, 0, 0] },
  ],
  categories: [
    { label: { tr: "Yanlış adres", en: "Wrong address" }, unitLoss: 150 },
    { label: { tr: "Eksik belge", en: "Missing document" }, unitLoss: 200 },
    { label: { tr: "Yanlış miktar", en: "Wrong quantity" }, unitLoss: 80 },
    { label: { tr: "Gecikmiş tarama", en: "Late scan" }, unitLoss: 60 },
    { label: { tr: "Hasarlı etiket", en: "Damaged label" }, unitLoss: 100 },
  ],
} as const;

function LossChaseTutorial({ locale, elapsed }: { locale: Locale; elapsed: number }) {
  const { boardRef, targetRef, points } = useDemoTargets(7);
  const openedCount = elapsed >= 5 ? 3 : elapsed >= 4 ? 2 : elapsed >= 3 ? 1 : 0;
  const selectedCount = elapsed >= 7 ? 2 : elapsed >= 6 ? 1 : 0;
  const showAnalysis = elapsed >= 5;
  const pointerIndex = elapsed < 2 ? -1 : elapsed < 3 ? 0 : elapsed < 4 ? 1 : elapsed < 5 ? 2 : elapsed < 6 ? 6 : elapsed < 7 ? 3 : elapsed < 8 ? 4 : 5;
  const tapWindows = [[2.62, 3], [3.62, 4], [4.62, 5], [6.62, 7], [7.62, 8], [9.08, 9.58], [5.62, 6]] as const;
  const tapWindow = tapWindows.find((_, index) => index === pointerIndex);
  const tapping = Boolean(tapWindow && elapsed >= tapWindow[0] && elapsed < tapWindow[1]);
  const point = pointerIndex >= 0 ? points[pointerIndex] ?? null : null;
  const text = lossTutorialCopy[locale];
  const totals = lossSample.categories.map((category, index) => ({
    ...category,
    incidents: lossSample.folders.slice(0, 3).reduce((sum, folder) => sum + folder.counts[index], 0),
  }));
  const currentFolderIndex = Math.max(0, Math.min(2, openedCount - 1));
  const currentFolder = lossSample.folders[currentFolderIndex];
  const localeText = (value: { tr: string; en: string }) => value[locale];

  return <div ref={boardRef} className="w10-v3-demo loss-chase w10-demo-interactive" data-demo-only="true" data-tutorial-phase={pointerIndex}>
    <div className={`w10-loss-demo-objective ${elapsed < 2 ? "emphasis" : ""}`}>
      <b>{localeText(lossSample.title)}</b><span>{localeText(lossSample.objective)}</span>
    </div>
    <div className="w10-loss-demo-workspace">
      <div className="w10-loss-demo-folders">
        {lossSample.folders.map((folder, index) => <div
          key={folder.id}
          ref={index < 3 ? targetRef(index) : undefined}
          className={`w10-loss-demo-folder ${index < openedCount ? "opened" : ""} ${pointerIndex === index ? "focused" : ""}`}
        ><span className="w10-loss-demo-tab"/><b>{localeText(folder.label)}</b><i>{index < openedCount ? "✓" : ""}</i></div>)}
        <div className="w10-loss-demo-rights"><span className="w10-loss-demo-pips">{lossSample.folders.slice(0, 3).map((folder, index) => <i key={folder.id} className={index < openedCount ? "used" : ""}/>)}</span>{3 - openedCount} {text.rights}</div>
      </div>
      <div className={`w10-loss-demo-document ${openedCount > 0 ? "visible" : ""} ${showAnalysis ? "analysis" : ""}`}>
        <b ref={targetRef(6)}>{showAnalysis ? text.analysis : text.record}</b>
        <div className="w10-loss-demo-table-head"><span>{text.problem}</span><span>{text.events} · {text.loss}</span></div>
        {totals.map((category, index) => {
          const count = showAnalysis ? category.incidents : currentFolder.counts[index];
          const totalLoss = count * category.unitLoss;
          return <div className="w10-loss-demo-row" key={category.label.tr}><span>{localeText(category.label)}</span><span>{count} × {category.unitLoss} = {totalLoss.toLocaleString(locale === "tr" ? "tr-TR" : "en-US")} TL</span></div>;
        })}
      </div>
    </div>
    <div className="w10-loss-demo-decisions">
      {totals.map((category, index) => <span key={category.label.tr} ref={index < 2 ? targetRef(index + 3) : undefined} className={`${index < selectedCount ? "picked" : ""} ${pointerIndex === index + 3 ? "focused" : ""}`}><i>{index < selectedCount ? "✓" : ""}</i>{localeText(category.label)}</span>)}
    </div>
    <div className="w10-loss-demo-footer"><b className="w10-loss-demo-selected"><strong>{selectedCount}/2</strong> {text.selected}</b><button ref={targetRef(5)} type="button" disabled={selectedCount < 2} className={selectedCount === 2 ? "active" : ""}>{text.next}<span aria-hidden="true"> →</span></button></div>
    <TutorialHand point={point} visible={pointerIndex >= 0} tapping={tapping} />
  </div>;
}

export function Week10V3Intro({ locale, title, lines, mode, onDone }: { locale: Locale; title: string; lines: [string, string, string]; mode: Mode; onDone: () => void }) {
  const [elapsed, setElapsed] = useState(0);
  const onDoneRef = useRef(onDone);
  const doneRef = useRef(false);

  useEffect(() => { onDoneRef.current = onDone; }, [onDone]);

  useEffect(() => {
    const started = Date.now();
    const timer = window.setInterval(() => {
      const seconds = Math.min(10, (Date.now() - started) / 1000);
      setElapsed(seconds);
      if (seconds >= 10 && !doneRef.current) {
        doneRef.current = true;
        window.clearInterval(timer);
        onDoneRef.current();
      }
    }, 50);
    return () => window.clearInterval(timer);
  }, []);

  const left = Math.max(0, Math.ceil(10 - elapsed));
  const activeLine = mode === "hunt" ? (elapsed < 2 ? 0 : elapsed < 7 ? 1 : 2) : (elapsed < 2 ? 0 : elapsed < 6 ? 1 : 2);
  const dominoOrder = [48, 35, 22, 14, 9];
  const trayOrder = [22, 48, 9, 35, 14];
  const placedCount = Math.max(0, Math.min(5, Math.floor(elapsed / 2)));

  return <section className="w10-v3-intro" role="dialog" aria-modal="true" aria-label={title}>
    <h2>{title}</h2>
    {mode === "hunt" ? <HuntTutorial locale={locale} elapsed={elapsed} /> : mode === "loss-chase" ? <LossChaseTutorial locale={locale} elapsed={elapsed} /> : <div className="w10-v3-demo domino" aria-hidden="true">
      <div className="w10-demo-domino-board" data-placed-count={placedCount}>
        <div className="w10-demo-domino-chain">{dominoOrder.map((n, i) => <span className="w10-demo-domino-slot" key={`target-${n}`}>{i < placedCount && <span className={`w10-demo-domino-tile placed ${elapsed >= 8 && i < placedCount ? "fall" : ""}`}><span className="w10-demo-domino-half"><em>{"●".repeat(Math.max(1, Math.ceil(n / 9)))}</em></span><i/><span className="w10-demo-domino-half"><em>{"●".repeat(Math.max(1, Math.ceil(n / 9)))}</em></span><b>{n}</b></span>}</span>)}</div>
        <div className="w10-demo-domino-tray">{trayOrder.map((n) => <span className={`w10-demo-domino-tile ${dominoOrder.slice(0, placedCount).includes(n) ? "used" : ""}`} key={`tray-${n}`}><span className="w10-demo-domino-half"><em>{"●".repeat(Math.max(1, Math.ceil(n / 9)))}</em></span><i/><span className="w10-demo-domino-half"><em>{"●".repeat(Math.max(1, Math.ceil(n / 9)))}</em></span><b>{n}</b></span>)}</div>
      </div>
      <span className={`w10-demo-run ${elapsed >= 8 ? "active" : ""}`}>{locale === "tr" ? "Etki zinciri" : "Impact chain"}</span>
      <svg className="w10-v3-finger" viewBox="0 0 48 64"><path d="M18 31V10a5 5 0 0 1 10 0v18-7a5 5 0 0 1 10 0v7-4a5 5 0 0 1 9 2v15c0 13-8 21-21 21h-3C11 62 4 51 4 43V33a5 5 0 0 1 10 0v8" fill="#f6c4a3" stroke="#153d55" strokeWidth="3" strokeLinejoin="round"/></svg><i />
    </div>}
    <ol>{lines.map((line, index) => <li key={line} className={activeLine === index ? "active" : ""}>{line}</li>)}</ol>
    <div className="w10-v3-intro-actions"><span>{left}s</span><button type="button" onClick={() => { if (!doneRef.current) { doneRef.current = true; onDoneRef.current(); } }}>{locale === "tr" ? "Atla" : "Skip"}</button></div>
  </section>;
}
