"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, ChevronUp, Plus, RotateCcw, Sparkles, X } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nContext";
import type { LearningModuleProps, ModuleSubmission } from "@/types";
import type { Week10StudentContract } from "@/lib/session";
import { paretoPools, type ParetoScenario } from "./week10Content";
import { cumulativePareto, deterministicOrder, insertAt, type ParetoAnswer } from "./week10Engine";
import styles from "./week10Games.module.css";

type DraftPayload = { gameId?: unknown; selectedQuestionIds?: unknown; answers?: unknown; currentIndex?: unknown; currentOrder?: unknown; currentPriorityCount?: unknown };
const gameId = "week-10-pareto-puzzle-v1";
const copy = {
  tr: { title: "HAFTA 10 · MODÜL 2", progress: "Senaryo", problem: "PROBLEM", instruction: "Kartları büyük frekanstan küçüğe sırala. Grafik sırana göre güncellenir; ardından ilk gruplar arasından öncelik bölgesini seç.", rule: "%80 bu oyundaki hedeftir; Pareto için değişmez bir kural değildir.", add: "Sıraya ekle", remove: "Sıradan çıkar", up: "Yukarı taşı", down: "Aşağı taşı", selected: "seçildi", cumulative: "Kümülatif", continue: "Bu senaryoyu kaydet ve devam et", finish: "Beş senaryoyu bitir", saved: "İlerlemen kaydediliyor…", retry: "Tekrar kaydet", saveError: "Kaydetme başarısız. İlerlemen kaydedilmeden devam etme.", result: "Tur puanı", locked: "Bu tur tamamlandı. Sonuçlar öğretmen tarafından açılır.", reveal: "Öğretmen sonuçları açtı", priorityHint: "En az sayıda önde gelen grubu seçerek toplamın en az %80'ini kapsa. Sıralamayı değiştirirsen öncelik seçimi sıfırlanır." },
  en: { title: "WEEK 10 · MODULE 2", progress: "Scenario", problem: "PROBLEM", instruction: "Order cards from highest to lowest frequency. The chart follows your order; then choose the leading groups for the priority zone.", rule: "80% is the target in this game, not a universal Pareto rule.", add: "Add to order", remove: "Remove from order", up: "Move up", down: "Move down", selected: "selected", cumulative: "Cumulative", continue: "Save this scenario and continue", finish: "Finish all five scenarios", saved: "Saving your progress…", retry: "Save again", saveError: "Saving failed. Do not continue until your progress is saved.", result: "Round score", locked: "This round is complete. The teacher will reveal results.", reveal: "The teacher revealed results", priorityHint: "Choose the fewest leading groups that cover at least 80% of the total. Changing the order clears your priority choice." },
} as const;

function findScenario(id: string): ParetoScenario | null { return paretoPools.flatMap((pool) => pool.scenarios).find((scenario) => scenario.id === id) ?? null; }

function restore(payload: DraftPayload | undefined, contract: Week10StudentContract, seedKey: string) {
  if (payload?.gameId !== gameId || !Array.isArray(payload.selectedQuestionIds) || payload.selectedQuestionIds.join("|") !== contract.questionIds.join("|")) return { answers: [] as ParetoAnswer[], index: 0, order: [] as string[], priorityCount: 0 };
  const answers: ParetoAnswer[] = [];
  if (Array.isArray(payload.answers)) for (const value of payload.answers) {
    if (!value || typeof value !== "object") break;
    const candidate = value as Partial<ParetoAnswer>;
    const scenario = typeof candidate.questionId === "string" ? findScenario(candidate.questionId) : null;
    if (!scenario || !Array.isArray(candidate.order) || candidate.order.some((id) => typeof id !== "string" || !scenario.items.some((item) => item.id === id)) || new Set(candidate.order).size !== candidate.order.length || !Number.isInteger(candidate.priorityCount)) break;
    answers.push({ questionId: scenario.id, order: [...candidate.order], priorityCount: Math.max(0, Math.min(5, candidate.priorityCount ?? 0)) });
  }
  const index = Math.max(0, Math.min(4, Number.isInteger(payload.currentIndex) ? Number(payload.currentIndex) : answers.length));
  const scenario = findScenario(contract.questionIds[index] ?? "");
  const validIds = new Set(scenario?.items.map((item) => item.id) ?? []);
  const order = Array.isArray(payload.currentOrder) && payload.currentOrder.every((id) => typeof id === "string" && validIds.has(id)) && new Set(payload.currentOrder).size === payload.currentOrder.length
    ? [...payload.currentOrder]
    : scenario ? deterministicOrder(scenario.items, seedKey + ":" + scenario.id).map((item) => item.id) : [];
  return { answers, index, order, priorityCount: Math.max(0, Math.min(order.length, Number.isInteger(payload.currentPriorityCount) ? Number(payload.currentPriorityCount) : 0)) };
}

function submissionFor(contract: Week10StudentContract, answers: ParetoAnswer[], index: number, order: string[], priorityCount: number, reason: "draft" | "completed" | "teacher-ended") {
  const questionId = contract.questionIds[index];
  const rows = [...answers];
  if (questionId && (order.length || priorityCount)) {
    const answer = { questionId, order: [...order], priorityCount };
    const at = rows.findIndex((item) => item.questionId === questionId);
    if (at >= 0) rows[at] = answer; else rows.push(answer);
  }
  return { payload: { gameId, selectedQuestionIds: contract.questionIds, answers: rows, currentIndex: index, currentOrder: order, currentPriorityCount: priorityCount, completionReason: reason }, score: 0, stage: index + 1 } satisfies ModuleSubmission;
}

function ParetoChart({ scenario, order, priorityCount, locale }: { scenario: ParetoScenario; order: string[]; priorityCount: number; locale: "tr" | "en" }) {
  const points = cumulativePareto(order, scenario);
  const total = scenario.items.reduce((sum, item) => sum + item.count, 0);
  const maxCount = Math.max(...scenario.items.map((item) => item.count), 1);
  const baseY = 248; const topY = 43; const height = baseY - topY;
  const xAt = (index: number) => 100 + index * 105;
  const yBar = (count: number) => baseY - count / maxCount * height;
  const yPercent = (percent: number) => baseY - percent / 100 * height;
  const line = points.map((point, index) => xAt(index) + "," + yPercent(point.percent)).join(" ");
  const selectedPercent = points[Math.max(0, priorityCount - 1)]?.percent ?? 0;
  return <div className={styles.chartWrap}>
    <svg className={styles.paretoChart} viewBox="0 0 610 310" role="img" aria-label={(locale === "tr" ? "Pareto grafiği: " : "Pareto chart: ") + total + (locale === "tr" ? " toplam kayıt" : " total records")}>
      <title>{locale === "tr" ? "Frekans sütunları ve kümülatif yüzde eğrisi" : "Frequency bars and cumulative percentage curve"}</title>
      {[0, 25, 50, 75, 100].map((value) => <g key={value}>
        <line x1="62" x2="570" y1={yPercent(value)} y2={yPercent(value)} className={value === 80 ? styles.eightyLine : styles.chartGrid} />
        <text x="54" y={yPercent(value) + 4} textAnchor="end" className={styles.axisText}>{Math.round(value / 100 * maxCount)}</text>
        <text x="579" y={yPercent(value) + 4} textAnchor="start" className={styles.axisText}>{value}%</text>
      </g>)}
      <line x1="62" x2="62" y1={topY} y2={baseY} className={styles.chartAxis} />
      <line x1="570" x2="570" y1={topY} y2={baseY} className={styles.chartAxis} />
      <line x1="62" x2="570" y1={baseY} y2={baseY} className={styles.chartAxis} />
      <text x="65" y="24" className={styles.axisTitle}>{locale === "tr" ? "Frekans" : "Frequency"}</text>
      <text x="548" y="24" className={styles.axisTitle}>%</text>
      <text x="570" y={yPercent(80) - 7} textAnchor="end" className={styles.eightyLabel}>80%</text>
      {points.map((point, index) => <g key={point.id}>
        <rect x={xAt(index) - 27} y={yBar(point.count)} width="54" height={Math.max(1, baseY - yBar(point.count))} rx="7" className={index < priorityCount ? styles.priorityBar : styles.bar} />
        <text x={xAt(index)} y={yBar(point.count) - 8} textAnchor="middle" className={styles.barValue}>{point.count}</text>
        <text x={xAt(index)} y={baseY + 20} textAnchor="middle" className={styles.axisText}>{index + 1}</text>
      </g>)}
      {points.length > 1 && <polyline points={line} className={styles.cumulativeLine} />}
      {points.map((point, index) => <circle key={point.id + "-point"} cx={xAt(index)} cy={yPercent(point.percent)} r="5.5" className={styles.cumulativePoint}><title>{point.percent.toFixed(1) + "%"}</title></circle>)}
    </svg>
    <div className={styles.chartLegend}><span><i className={styles.legendBar} />{locale === "tr" ? "Frekans" : "Frequency"}</span><span><i className={styles.legendLine} />{locale === "tr" ? "Kümülatif yüzde" : "Cumulative percent"}</span></div>
    <p className={styles.cumulativeReadout}>{locale === "tr" ? "Seçilen ilk grupların kümülatif toplamı" : "Cumulative total for selected leading groups"}: <b>{selectedPercent.toFixed(1)}%</b></p>
  </div>;
}

export function Week10Pareto({ contract, seedKey, existingDraft, existingSubmission, forceSubmit, onDraft, onSubmit }: LearningModuleProps & { contract: Week10StudentContract; seedKey: string }) {
  const { locale } = useI18n(); const text = copy[locale];
  const restored = useMemo(() => restore((existingDraft?.payload ?? existingSubmission?.payload) as DraftPayload | undefined, contract, seedKey), [existingDraft?.payload, existingSubmission?.payload, contract, seedKey]);
  const [index, setIndex] = useState(restored.index); const [order, setOrder] = useState(restored.order); const [priorityCount, setPriorityCount] = useState(restored.priorityCount);
  const [busy, setBusy] = useState(false); const [failed, setFailed] = useState(false); const [submitted, setSubmitted] = useState(false);
  const refs = useRef({ answers: restored.answers, index: restored.index, order: restored.order, priorityCount: restored.priorityCount }); const submitRef = useRef(false);
  const questionIds = contract.questionIds.slice(0, 5); const scenario = findScenario(questionIds[index] ?? "") ?? findScenario(questionIds[0] ?? ""); const locked = Boolean(existingSubmission);

  const save = useCallback(async (nextAnswers: ParetoAnswer[], nextIndex: number, nextOrder: string[], nextPriorityCount: number, reason: "draft" | "completed" | "teacher-ended" = "draft") => {
    const submission = submissionFor(contract, nextAnswers, nextIndex, nextOrder, nextPriorityCount, reason);
    refs.current = { answers: nextAnswers, index: nextIndex, order: nextOrder, priorityCount: nextPriorityCount };
    setIndex(nextIndex); setOrder(nextOrder); setPriorityCount(nextPriorityCount);
    if (!onDraft) throw new Error("Draft saving unavailable");
    await onDraft(submission); return submission;
  }, [contract, onDraft]);
  const changeOrder = async (nextOrder: string[]) => {
    if (busy || locked || forceSubmit || !scenario) return;
    setBusy(true); setFailed(false);
    try { await save(refs.current.answers, refs.current.index, nextOrder, 0); }
    catch { setFailed(true); }
    finally { setBusy(false); }
  };
  const changePriority = async (nextCount: number) => {
    if (busy || locked || forceSubmit || !scenario || order.length !== 5) return;
    setBusy(true); setFailed(false);
    try { await save(refs.current.answers, refs.current.index, refs.current.order, Math.max(0, Math.min(5, nextCount))); }
    catch { setFailed(true); }
    finally { setBusy(false); }
  };
  const advance = async () => {
    if (busy || locked || forceSubmit || !scenario || order.length !== 5) return;
    setBusy(true); setFailed(false);
    try {
      const nextAnswer = { questionId: scenario.id, order: [...refs.current.order], priorityCount: refs.current.priorityCount };
      const nextAnswers = [...refs.current.answers.filter((answer) => answer.questionId !== scenario.id), nextAnswer];
      const nextIndex = refs.current.index + 1;
      if (nextIndex >= questionIds.length) {
        const submission = await save(nextAnswers, refs.current.index, refs.current.order, refs.current.priorityCount, "completed");
        submitRef.current = true; setSubmitted(true);
        const accepted = await onSubmit(submission);
        if (accepted === false) { submitRef.current = false; setSubmitted(false); setFailed(true); }
      } else {
        const nextScenario = findScenario(questionIds[nextIndex]!);
        const nextOrder = nextScenario ? deterministicOrder(nextScenario.items, seedKey + ":" + nextScenario.id).map((item) => item.id) : [];
        await save(nextAnswers, nextIndex, nextOrder, 0);
      }
    } catch { setFailed(true); }
    finally { setBusy(false); }
  };
  useEffect(() => {
    if (!forceSubmit || existingSubmission || submitRef.current) return;
    submitRef.current = true; setSubmitted(true);
    const state = refs.current;
    void Promise.resolve(onSubmit(submissionFor(contract, state.answers, state.index, state.order, state.priorityCount, "teacher-ended"))).then((accepted) => { if (accepted === false) { submitRef.current = false; setSubmitted(false); } }).catch(() => { submitRef.current = false; setSubmitted(false); });
  }, [contract, existingSubmission, forceSubmit, onSubmit]);

  if (locked || submitted) return <section className={styles.shell + " " + styles.resultShell} data-week10-game="pareto"><Sparkles size={34} aria-hidden="true" /><h2>{forceSubmit && existingSubmission ? text.reveal : submitted ? text.saved : text.locked}</h2>{forceSubmit && existingSubmission && <strong>{text.result}: {existingSubmission.score}/100</strong>}</section>;
  if (!scenario) return <section className={styles.shell} role="alert">{locale === "tr" ? "Senaryo sözleşmesi yüklenemedi." : "Scenario contract could not be loaded."}</section>;
  const total = scenario.items.reduce((sum, item) => sum + item.count, 0); const cumulative = cumulativePareto(order, scenario);

  return <section className={styles.shell} data-week10-game="pareto">
    <header className={styles.header}><b>{text.title}</b><span>{text.progress} <strong>{index + 1}/{questionIds.length}</strong></span></header>
    <div className={styles.progress}>{questionIds.map((id, item) => <i key={id} className={item < index ? styles.done : item === index ? styles.active : ""} />)}</div>
    <div className={styles.brief}><span>{scenario.title[locale]}</span><h1>{text.problem}</h1><p>{scenario.problem[locale]}</p></div>
    <p className={styles.instruction}>{text.instruction}</p><div className={styles.ruleNote}>{text.rule}</div>
    <ParetoChart scenario={scenario} order={order} priorityCount={priorityCount} locale={locale} />
    <div className={styles.frequencyCards} aria-label={locale === "tr" ? "Karışık frekans kartları" : "Shuffled frequency cards"}>
      {scenario.items.filter((item) => !order.includes(item.id)).map((item) => <button type="button" key={item.id} disabled={busy} onClick={() => void changeOrder([...refs.current.order, item.id])}><span>{item.label[locale]}</span><b>{item.count}</b><small>{text.add}</small></button>)}
    </div>
    <ol className={styles.orderList} aria-label={locale === "tr" ? "Sıralanan sütunlar" : "Ordered bars"}>
      {order.map((id, itemIndex) => {
        const item = scenario.items.find((candidate) => candidate.id === id)!; const point = cumulative[itemIndex];
        return <li key={id} className={itemIndex < priorityCount ? styles.priorityItem : ""}><span className={styles.orderNumber}>{itemIndex + 1}</span><span>{item.label[locale]} <b>{item.count}</b>{point && <small> · {text.cumulative} {point.percent.toFixed(1)}%</small>}</span><div><button type="button" aria-label={text.up} disabled={busy || itemIndex === 0} onClick={() => void changeOrder(insertAt(order, itemIndex, itemIndex - 1))}><ChevronUp size={18} /></button><button type="button" aria-label={text.down} disabled={busy || itemIndex === order.length - 1} onClick={() => void changeOrder(insertAt(order, itemIndex, itemIndex + 1))}><ChevronDown size={18} /></button><button type="button" aria-label={text.remove} disabled={busy} onClick={() => void changeOrder(order.filter((candidate) => candidate !== id))}><X size={17} /></button></div></li>;
      })}
    </ol>
    {order.length === 5 && <section className={styles.priorityPanel} aria-label={locale === "tr" ? "Öncelik grubu sayısı" : "Priority group count"}>
      <p>{text.priorityHint}</p><div><button type="button" disabled={busy || priorityCount === 0} aria-label={locale === "tr" ? "Öncelik grubunu azalt" : "Remove one priority group"} onClick={() => void changePriority(priorityCount - 1)}><X size={17} /></button><strong>{priorityCount} / 5 {text.selected}</strong><button type="button" disabled={busy || priorityCount === 5} aria-label={locale === "tr" ? "Öncelik grubunu artır" : "Add a priority group"} onClick={() => void changePriority(priorityCount + 1)}><Plus size={17} /></button></div><small>{total} {locale === "tr" ? "toplam kayıt" : "total records"}</small>
    </section>}
    <div className={styles.footer}><span>{order.length}/5 {locale === "tr" ? "sütun sıralandı" : "bars ordered"}</span><button type="button" disabled={busy || order.length !== 5 || failed} onClick={() => void advance()}>{index === 4 ? text.finish : text.continue} <Check size={17} /></button></div>
    {failed && <div className={styles.saveError} role="alert"><span>{text.saveError}</span><button type="button" disabled={busy} onClick={() => void save(refs.current.answers, refs.current.index, refs.current.order, refs.current.priorityCount).then(() => setFailed(false)).catch(() => setFailed(true))}><RotateCcw size={16} />{text.retry}</button></div>}
    {busy && <span className={styles.saving} role="status">{text.saved}</span>}
  </section>;
}
