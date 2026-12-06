"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, RotateCcw, Sparkles } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nContext";
import type { LearningModuleProps, ModuleSubmission } from "@/types";
import type { Week10StudentContract } from "@/lib/session";
import { qualityById } from "./week10ReplacementContent";
import { minimumQualityCategoryCount } from "./week10ReplacementEngineV2";
import styles from "./week10Replacement.module.css";

type Answer = { questionId: string; categoryIds: string[] };
type Payload = { gameId?: string; selectedQuestionIds?: string[]; answers?: Answer[]; currentIndex?: number };
const gameId = "week-10-quality-operation-v2";
const textCopy = {
  tr: { title: "KALİTE OPERASYONU", target: "Hedef kapsama", selected: "Seçilen hataların kapsamı", note: "Seçimler, iyileştirme planının hangi hata türlerini hedeflediğini gösterir; gerçek sonuç garantisi değildir.", choose: "Kapsama ulaşmak için kategorileri seç", confirm: "Planı onayla", next: "Sonraki senaryo", finish: "Turu tamamla", result: "Puan", teacher: "Öğretmen turu bitirdi", hidden: "Sonuçlar öğretmen tarafından açılacak.", saved: "Yanıt kaydediliyor…", failed: "Yanıt kaydedilemedi. İlerlemeden önce tekrar dene.", retry: "Tekrar dene", loading: "Senaryo yüklenemedi.", minimum: "En az kategori sayısı", sample: "Örnek en küçük plan", explanation: "Pareto analizi karar desteğidir; 80/20 oranı değişmez bir doğa kuralı değildir." },
  en: { title: "QUALITY OPERATION", target: "Coverage target", selected: "Coverage of selected defects", note: "Selections show which defect types the improvement plan targets; they do not guarantee real outcomes.", choose: "Select categories to reach the target", confirm: "Confirm plan", next: "Next scenario", finish: "Complete the round", result: "Score", teacher: "Your teacher ended the round", hidden: "Your teacher will reveal results.", saved: "Saving your answer…", failed: "Answer could not be saved. Try again before continuing.", retry: "Try again", loading: "Scenario could not be loaded.", minimum: "Minimum category count", sample: "One minimum-size plan", explanation: "Pareto analysis supports decisions; the 80/20 ratio is not a universal law." },
} as const;

function restore(payload: Payload | undefined, contract: Week10StudentContract) {
  if (payload?.gameId !== gameId || payload.selectedQuestionIds?.join("|") !== contract.questionIds.join("|")) return { answers: [] as Answer[], index: 0, selected: [] as string[] };
  const answers = (payload.answers ?? []).filter((item) => qualityById.has(item.questionId) && contract.questionIds.includes(item.questionId)).map((item) => ({ questionId: item.questionId, categoryIds: item.categoryIds.filter((id) => qualityById.get(item.questionId)?.categories.some((category) => category.id === id)) }));
  const index = Math.max(0, Math.min(4, payload.currentIndex ?? answers.length));
  return { answers, index, selected: [...(answers.find((item) => item.questionId === contract.questionIds[index])?.categoryIds ?? [])] };
}

export function Week10QualityOperation({ contract, existingDraft, existingSubmission, forceSubmit, onDraft, onSubmit }: LearningModuleProps & { contract: Week10StudentContract }) {
  const { locale } = useI18n(); const copy = textCopy[locale];
  const restored = useMemo(() => restore((existingDraft?.payload ?? existingSubmission?.payload) as Payload | undefined, contract), [existingDraft?.payload, existingSubmission?.payload, contract]);
  const [answers, setAnswers] = useState(restored.answers); const [index, setIndex] = useState(restored.index); const [selected, setSelected] = useState(restored.selected); const [busy, setBusy] = useState(false); const [failed, setFailed] = useState(false); const [sent, setSent] = useState(false);
  const state = useRef({ answers: restored.answers, index: restored.index, selected: restored.selected }); const once = useRef(false);
  const questionIds = contract.questionIds.slice(0, 5); const scenario = qualityById.get(questionIds[index] ?? ""); const locked = Boolean(existingSubmission);
  const selectedTotal = scenario?.categories.reduce((sum, category) => sum + (selected.includes(category.id) ? category.count : 0), 0) ?? 0;
  const total = scenario?.categories.reduce((sum, category) => sum + category.count, 0) ?? 0;
  const coverage = total ? selectedTotal / total * 100 : 0;
  const k = scenario ? minimumQualityCategoryCount(scenario.categories.map((category) => category.count), scenario.target) : 0;
  const make = (a: Answer[], i: number, reason = "draft"): ModuleSubmission => ({ payload: { gameId, selectedQuestionIds: questionIds, answers: a, currentIndex: i, completionReason: reason }, score: 0, stage: i + 1 });
  const save = async (a: Answer[], i: number, chosen: string[]) => { state.current = { answers: a, index: i, selected: chosen }; setAnswers(a); setIndex(i); setSelected(chosen); if (!onDraft) throw new Error("Draft storage unavailable"); await onDraft(make(a, i)); };
  const toggle = async (id: string) => {
    if (!scenario || busy || locked || forceSubmit) return;
    setBusy(true); setFailed(false);
    const next = selected.includes(id) ? selected.filter((value) => value !== id) : [...selected, id];
    try { await save(state.current.answers, state.current.index, next); }
    catch { setFailed(true); }
    finally { setBusy(false); }
  };
  const confirm = async () => {
    if (!scenario || !selected.length || busy || locked || forceSubmit) return;
    setBusy(true); setFailed(false);
    try {
      const answer = { questionId: scenario.id, categoryIds: [...selected] };
      const nextAnswers = [...state.current.answers.filter((item) => item.questionId !== scenario.id), answer];
      const nextIndex = index + 1;
      if (nextIndex < 5) await save(nextAnswers, nextIndex, []);
      else {
        const submission = make(nextAnswers, index, "completed");
        state.current = { answers: nextAnswers, index, selected }; setAnswers(nextAnswers); setSent(true); once.current = true;
        const accepted = await onSubmit(submission);
        if (accepted === false) { once.current = false; setSent(false); setFailed(true); }
      }
    } catch { setFailed(true); }
    finally { setBusy(false); }
  };
  useEffect(() => {
    if (!forceSubmit || existingSubmission || once.current) return;
    once.current = true; setSent(true);
    const final: ModuleSubmission = { payload: { gameId, selectedQuestionIds: contract.questionIds.slice(0, 5), answers: state.current.answers, currentIndex: state.current.index, completionReason: "teacher-ended" }, score: 0, stage: state.current.index + 1 };
    void Promise.resolve(onSubmit(final)).then((accepted) => { if (accepted === false) { once.current = false; setSent(false); } }).catch(() => { once.current = false; setSent(false); });
  }, [contract, forceSubmit, existingSubmission, onSubmit]);
  if (locked || sent) {
    const review = (existingSubmission?.payload as Payload | undefined)?.answers ?? answers;
    return <section className={styles.shell} data-week10-game="quality-operation"><Sparkles /><h2>{forceSubmit ? copy.teacher : copy.hidden}</h2>
      {existingSubmission && forceSubmit && <><strong>{copy.result}: {existingSubmission.score}/100</strong>{review.map((answer) => {
        const item = qualityById.get(answer.questionId); if (!item) return null;
        const sampleIds = contract.optimalCategoryIds?.[answer.questionId] ?? [];
        const picked = new Set(answer.categoryIds);
        const covered = item.categories.filter((category) => picked.has(category.id)).reduce((sum, category) => sum + category.count, 0);
        return <article className={styles.result} key={answer.questionId}><b>{item.title[locale]}</b><p>{copy.selected}: {covered} / {item.categories.reduce((sum, category) => sum + category.count, 0)} ({(covered / item.categories.reduce((sum, category) => sum + category.count, 0) * 100).toFixed(1)}%) · {copy.target} {item.target}%</p><small>{copy.minimum}: {minimumQualityCategoryCount(item.categories.map((category) => category.count), item.target)} · {copy.sample}: {sampleIds.map((id) => item.categories.find((category) => category.id === id)?.label[locale]).filter(Boolean).join(" + ")}</small></article>;
      })}<p className={styles.note}>{copy.explanation}</p></>}
    </section>;
  }
  if (!scenario) return <section className={styles.shell} role="alert">{copy.loading}</section>;
  const maxBar = Math.max(...scenario.categories.map((category) => category.count));
  return <section className={styles.shell} data-week10-game="quality-operation">
    <header className={styles.header}><span className={styles.brand}><span aria-hidden="true">⚙️</span>{copy.title}</span><b>{index + 1}/5</b></header>
    <div className={styles.progress}>{questionIds.map((id, i) => <i key={id} className={i < index ? styles.done : i === index ? styles.active : ""} />)}</div>
    <div className={styles.hero}><small>{scenario.title[locale]}</small><h1>{copy.target}: {scenario.target}%</h1><p>{total} {locale === "tr" ? "toplam hata" : "total defects"}</p></div>
    <div className={styles.operationPanel}>
      <div className={styles.conveyor} aria-hidden="true"><span>□</span><i /><span>□</span><i /><span>□</span><i /><span>□</span></div>
      <div className={styles.coverageReadout}><div><small>{copy.selected}</small><strong>{selectedTotal} / {total}</strong><b>{coverage.toFixed(1)}%</b></div><div className={styles.meter} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(coverage, 100)}><i style={{ width: `${Math.min(coverage, 100)}%` }} /><span style={{ left: `${scenario.target}%` }} /></div><small>{copy.target} {scenario.target}% · {copy.minimum}: {k}</small></div>
    </div>
    <p className={styles.helper}>{copy.choose}</p>
    <div className={styles.categoryGrid}>{scenario.categories.map((category) => { const active = selected.includes(category.id); return <button key={category.id} type="button" className={active ? styles.categoryActive : ""} aria-pressed={active} disabled={busy || locked || forceSubmit} onClick={() => void toggle(category.id)}><span className={styles.categoryIcon} aria-hidden="true">{active ? "✓" : "＋"}</span><span><b>{category.label[locale]}</b><small>{category.count} {locale === "tr" ? "hata" : "defects"}</small></span><i className={styles.categoryBar} style={{ width: `${category.count / maxBar * 100}%` }} /></button>; })}</div>
    <p className={styles.note}>{copy.note}</p>
    <div className={styles.footer}><span>{selected.length} {locale === "tr" ? "kategori seçildi" : "categories selected"}</span><button disabled={!selected.length || busy || failed || forceSubmit} onClick={() => void confirm()}>{index === 4 ? copy.finish : copy.confirm}<Check size={18} /></button></div>
    {busy && <p className={styles.status} role="status">{copy.saved}</p>}{failed && <div className={styles.error} role="alert">{copy.failed}<button onClick={() => void save(state.current.answers, state.current.index, state.current.selected).then(() => setFailed(false)).catch(() => setFailed(true))}><RotateCcw size={15}/>{copy.retry}</button></div>}
  </section>;
}
