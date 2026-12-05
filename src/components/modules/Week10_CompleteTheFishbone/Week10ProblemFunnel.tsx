"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Funnel, RotateCcw, Sparkles } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nContext";
import type { LearningModuleProps, ModuleSubmission } from "@/types";
import type { Week10StudentContract } from "@/lib/session";
import { funnelById } from "./week10ReplacementContent";
import { deterministicOrder } from "./week10Engine";
import styles from "./week10Replacement.module.css";

type Answer = { questionId: string; decisions: { stageId: string; optionId: string }[] };
type Payload = { gameId?: string; selectedQuestionIds?: string[]; answers?: Answer[]; currentIndex?: number; currentStage?: number };
const gameId = "week-10-problem-funnel-v2";
const copy = {
  tr: { title: "PROBLEM HUNİSİ", start: "Başlangıç problemi", evidence: "YENİ ARAŞTIRMA VERİSİ", choose: "Bir sonraki araştırma odağını seç", confirm: "Odağı hunide daralt", next: "Sonraki senaryo", finish: "Turu tamamla", saving: "Yanıt kaydediliyor…", failed: "Yanıt kaydedilemedi. Kaydedilmeden ilerleyemezsin.", retry: "Tekrar dene", teacher: "Öğretmen turu bitirdi", waiting: "Sonuçlar öğretmen tarafından açılacak.", result: "Puan", stage: "Daraltma", selected: "Seçilen odak", conclusion: "Araştırma sonucu", key: "Bu tur için senaryo yüklenemedi." },
  en: { title: "PROBLEM FUNNEL", start: "Starting problem", evidence: "NEW INVESTIGATION EVIDENCE", choose: "Choose the next investigation focus", confirm: "Narrow the funnel", next: "Next scenario", finish: "Complete the round", saving: "Saving your answer…", failed: "Answer could not be saved. You cannot continue until it is saved.", retry: "Try again", teacher: "Your teacher ended the round", waiting: "Your teacher will reveal results.", result: "Score", stage: "Narrowing step", selected: "Selected focus", conclusion: "Investigation summary", key: "Scenarios could not be loaded for this round." },
} as const;

function scenarioFor(id: string) { return funnelById.get(id) ?? null; }
function restore(payload: Payload | undefined, contract: Week10StudentContract) {
  if (payload?.gameId !== gameId || payload.selectedQuestionIds?.join("|") !== contract.questionIds.join("|")) return { answers: [] as Answer[], index: 0, stage: 0 };
  const answers = (payload.answers ?? []).filter((answer) => scenarioFor(answer.questionId) && contract.questionIds.includes(answer.questionId)).map((answer) => ({ questionId: answer.questionId, decisions: answer.decisions.filter((decision) => scenarioFor(answer.questionId)?.stages.some((stage) => stage.id === decision.stageId && stage.options.some((option) => option.id === decision.optionId))) }));
  return { answers, index: Math.max(0, Math.min(4, payload.currentIndex ?? answers.length)), stage: Math.max(0, Math.min(3, payload.currentStage ?? 0)) };
}

export function Week10ProblemFunnel({ contract, existingDraft, existingSubmission, forceSubmit, onDraft, onSubmit }: LearningModuleProps & { contract: Week10StudentContract }) {
  const { locale } = useI18n(); const text = copy[locale];
  const restored = useMemo(() => restore((existingDraft?.payload ?? existingSubmission?.payload) as Payload | undefined, contract), [existingDraft?.payload, existingSubmission?.payload, contract]);
  const [answers, setAnswers] = useState(restored.answers); const [index, setIndex] = useState(restored.index); const [stageIndex, setStageIndex] = useState(restored.stage); const [selected, setSelected] = useState(""); const [busy, setBusy] = useState(false); const [failed, setFailed] = useState(false); const [sent, setSent] = useState(false);
  const state = useRef({ answers: restored.answers, index: restored.index, stage: restored.stage }); const once = useRef(false);
  const questionIds = contract.questionIds.slice(0, 5); const scenario = scenarioFor(questionIds[index] ?? ""); const currentStage = scenario?.stages[stageIndex]; const frozen = Boolean(existingSubmission);
  const currentOptions = currentStage ? deterministicOrder(currentStage.options, `${contract.runNumber}:${currentStage.id}`) : [];
  const make = (a: Answer[], i: number, s: number): ModuleSubmission => ({ payload: { gameId, selectedQuestionIds: questionIds, answers: a, currentIndex: i, currentStage: s, completionReason: i >= 5 ? "completed" : "draft" }, score: 0, stage: i * 4 + s + 1 });
  const save = async (a: Answer[], i: number, s: number) => { state.current = { answers: a, index: i, stage: s }; setAnswers(a); setIndex(i); setStageIndex(s); if (!onDraft) throw new Error("Draft storage unavailable"); await onDraft(make(a, i, s)); };
  const confirm = async () => {
    if (!scenario || !currentStage || !selected || busy || frozen || forceSubmit) return;
    setBusy(true); setFailed(false);
    try {
      const old = state.current.answers.find((answer) => answer.questionId === scenario.id) ?? { questionId: scenario.id, decisions: [] };
      const decisions = [...old.decisions.filter((decision) => decision.stageId !== currentStage.id), { stageId: currentStage.id, optionId: selected }];
      const nextAnswers = [...state.current.answers.filter((answer) => answer.questionId !== scenario.id), { questionId: scenario.id, decisions }];
      if (stageIndex < 3) { await save(nextAnswers, index, stageIndex + 1); setSelected(""); return; }
      const nextIndex = index + 1;
      await save(nextAnswers, nextIndex < 5 ? nextIndex : index, 0);
      setSelected("");
      if (nextIndex >= 5) {
        const final = { ...make(nextAnswers, index, 0), payload: { ...make(nextAnswers, index, 0).payload, completionReason: "completed" } };
        once.current = true; setSent(true);
        const accepted = await onSubmit(final);
        if (accepted === false) { once.current = false; setSent(false); setFailed(true); }
      }
    } catch { setFailed(true); }
    finally { setBusy(false); }
  };
  useEffect(() => {
    if (!forceSubmit || existingSubmission || once.current) return;
    once.current = true; setSent(true);
    const final: ModuleSubmission = { payload: { gameId, selectedQuestionIds: contract.questionIds.slice(0, 5), answers: state.current.answers, currentIndex: state.current.index, currentStage: state.current.stage, completionReason: "teacher-ended" }, score: 0, stage: state.current.index * 4 + state.current.stage + 1 };
    void Promise.resolve(onSubmit(final)).then((accepted) => { if (accepted === false) { once.current = false; setSent(false); } }).catch(() => { once.current = false; setSent(false); });
  }, [contract, contract.questionIds, forceSubmit, existingSubmission, onSubmit]);
  if (frozen || sent) {
    const review = (existingSubmission?.payload as Payload | undefined)?.answers ?? answers;
    return <section className={styles.shell} data-week10-game="problem-funnel"><Sparkles /><h2>{forceSubmit ? text.teacher : text.waiting}</h2>
      {existingSubmission && forceSubmit && <><strong>{text.result}: {existingSubmission.score}/100</strong>{review.map((answer) => {
        const item = scenarioFor(answer.questionId); if (!item) return null;
        return <article className={styles.result} key={answer.questionId}><b>{item.title[locale]}</b>{item.stages.map((step) => { const choice = step.options.find((option) => option.id === answer.decisions.find((decision) => decision.stageId === step.id)?.optionId); const correct = contract.answerKey?.[step.id]; const answerText = step.options.find((option) => option.id === correct)?.text[locale]; return <p key={step.id}>{choice?.text[locale] ?? "—"} · {answerText ?? "—"}</p>; })}<small>{item.conclusion[locale]}</small></article>;
      })}</>}
    </section>;
  }
  if (!scenario || !currentStage) return <section className={styles.shell} role="alert">{text.key}</section>;
  const answered = answers.find((answer) => answer.questionId === scenario.id)?.decisions ?? [];
  return <section className={styles.shell} data-week10-game="problem-funnel">
    <header className={styles.header}><span className={styles.brand}><Funnel size={18} />{text.title}</span><b>{index + 1}/5</b></header>
    <div className={styles.progress} aria-label={`${text.stage} ${stageIndex + 1}/4`}>{Array.from({ length: 5 }, (_, i) => <i key={i} className={i < index ? styles.done : i === index ? styles.active : ""} />)}</div>
    <div className={styles.hero}><small>{text.start}</small><h1>{scenario.problem[locale]}</h1><p>{scenario.title[locale]}</p></div>
    <div className={styles.funnel} aria-label={text.stage}>
      <div className={styles.funnelTop}><span>{scenario.problem[locale]}</span></div>
      {scenario.stages.slice(0, stageIndex).map((step) => { const choice = step.options.find((option) => option.id === answered.find((answer) => answer.stageId === step.id)?.optionId); return <div className={styles.funnelLayer} key={step.id}><small>{step.id.slice(-1)}</small><span>{choice?.text[locale] ?? text.selected}</span></div>; })}
      <div className={`${styles.funnelLayer} ${styles.funnelCurrent}`}><small>{stageIndex + 1}</small><span>{selected ? currentStage.options.find((option) => option.id === selected)?.text[locale] : text.choose}</span><ChevronDown size={20} /></div>
      {Array.from({ length: 3 - stageIndex }, (_, i) => <div key={`empty-${i}`} className={`${styles.funnelLayer} ${styles.funnelEmpty}`}><small>{stageIndex + i + 2}</small><span>···</span></div>)}
    </div>
    <div className={styles.evidence}><small>{text.evidence} · {stageIndex + 1}</small><p>{currentStage.evidence[locale]}</p></div>
    <fieldset className={styles.options}><legend>{text.choose}</legend>{currentOptions.map((option) => <button key={option.id} type="button" aria-pressed={selected === option.id} disabled={busy || frozen || forceSubmit} onClick={() => setSelected(option.id)}>{option.text[locale]}</button>)}</fieldset>
    <div className={styles.footer}><span>{text.stage} {stageIndex + 1}/4</span><button disabled={!selected || busy || failed || forceSubmit} onClick={() => void confirm()}>{stageIndex === 3 ? index === 4 ? text.finish : text.next : text.confirm}<Check size={18} /></button></div>
    {busy && <p className={styles.status} role="status">{text.saving}</p>}{failed && <div className={styles.error} role="alert">{text.failed}<button onClick={() => void save(state.current.answers, state.current.index, state.current.stage).then(() => setFailed(false)).catch(() => setFailed(true))}><RotateCcw size={15}/>{text.retry}</button></div>}
  </section>;
}
