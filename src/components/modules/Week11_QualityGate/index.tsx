"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, LockKeyhole, RotateCcw } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nContext";
import type { LearningModuleProps, ModuleDraft, ModuleSubmission } from "@/types";
import styles from "../week11Games.module.css";
import { WeekElevenQualityLineVisual } from "../Week11_Visuals";
import { QUALITY_GATE_GAME_ID, qualityCases, type ProductionLine } from "./qualityGateContent";
import { correctQualityLine, scoreQualityAttempt, scoreQualityAttempts, yieldRate, type QualityAttempt, type QualityLineId } from "./qualityGateEngine";

const copy = {
  tr: { title: "Kalite Kapısı", case: "Vaka", score: "Puan", instruction: "Sağlam ürün oranı daha yüksek olan hattı seç.", line: "Hattı", produced: "Üretim", good: "Sağlam", defective: "Hatalı", rate: "Sağlam ürün oranı", correct: "Sağlam ürün oranı daha yüksek olan hat", wrong: "Sağlam ürün oranı daha yüksek olan hat", locked: "Bu kalite turu tamamlandı.", saving: "Sonuç kaydediliyor…", failed: "Kayıt başarısız oldu.", retry: "Yeniden dene" },
  en: { title: "Quality Gate", case: "Case", score: "Score", instruction: "Choose the line with the higher good-product rate.", line: "Line", produced: "Produced", good: "Good", defective: "Defective", rate: "Good-product rate", correct: "Line with the higher good-product rate", wrong: "Line with the higher good-product rate", locked: "This quality round is complete.", saving: "Saving result…", failed: "Save failed.", retry: "Try again" },
} as const;

type DraftPayload = { gameId?: unknown; attempts?: unknown };
type Tally = Record<QualityLineId, { good: number; defective: number }>;
const emptyTally = (): Tally => ({ A: { good: 0, defective: 0 }, B: { good: 0, defective: 0 } });

function restore(draft?: ModuleDraft | null) {
  const payload = draft?.payload as DraftPayload | undefined;
  const attempts: QualityAttempt[] = [];
  if (payload?.gameId === QUALITY_GATE_GAME_ID && Array.isArray(payload.attempts)) {
    for (const raw of payload.attempts) {
      const item = qualityCases[attempts.length];
      const value = raw as QualityAttempt;
      if (!item || !value || value.caseId !== item.id || (value.selectedLine !== "A" && value.selectedLine !== "B")) break;
      attempts.push({ caseId: value.caseId, selectedLine: value.selectedLine });
    }
  }
  return attempts;
}

function formatRate(line: ProductionLine, locale: "tr" | "en") {
  return new Intl.NumberFormat(locale === "tr" ? "tr-TR" : "en-US", { maximumFractionDigits: 1 }).format(yieldRate(line)) + "%";
}

export function Week11QualityGate({ onSubmit, onDraft, existingSubmission, existingDraft, forceSubmit }: LearningModuleProps) {
  const { locale } = useI18n();
  const text = copy[locale];
  const reduced = useReducedMotion();
  const restored = useMemo(() => restore(existingDraft), [existingDraft]);
  const [attempts, setAttempts] = useState(restored);
  const [review, setReview] = useState<QualityAttempt | null>(null);
  const [resultReady, setResultReady] = useState(false);
  const [counts, setCounts] = useState<Tally>(emptyTally);
  const [submitting, setSubmitting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [finalSubmission, setFinalSubmission] = useState<ModuleSubmission | null>(null);
  const attemptsRef = useRef(restored);
  const submittedRef = useRef(false);
  const completedProductsRef = useRef(new Set<string>());
  const restoredCompleteRef = useRef(restored.length === qualityCases.length);
  const index = review ? Math.max(0, attempts.length - 1) : Math.min(attempts.length, qualityCases.length - 1);
  const current = qualityCases[index]!;
  const score = scoreQualityAttempts(attempts);
  const correct = correctQualityLine(index);
  const reviewPoints = review ? scoreQualityAttempt(review, index) : 0;

  const submissionFor = useCallback((next: QualityAttempt[], reason: "draft" | "completed" | "teacher-ended"): ModuleSubmission => ({ stage: 1, score: scoreQualityAttempts(next), payload: { gameId: QUALITY_GATE_GAME_ID, attempts: next, answeredCount: next.length, stageCount: qualityCases.length, completionReason: reason } }), []);
  const send = useCallback(async (submission: ModuleSubmission) => {
    setSubmitting(true);
    setFailed(false);
    try { if (await onSubmit(submission) === false) setFailed(true); }
    catch { setFailed(true); }
    finally { setSubmitting(false); }
  }, [onSubmit]);
  const finalize = useCallback((next: QualityAttempt[], reason: "completed" | "teacher-ended") => {
    if (submittedRef.current || existingSubmission) return;
    submittedRef.current = true;
    const submission = submissionFor(next, reason);
    setFinalSubmission(submission);
    void send(submission);
  }, [existingSubmission, send, submissionFor]);
  const recordProductCompletion = useCallback((lineId: QualityLineId, productIndex: number, isGood: boolean) => {
    const key = `${lineId}-${productIndex}`;
    if (completedProductsRef.current.has(key)) return;
    completedProductsRef.current.add(key);
    setCounts(previous => ({ ...previous, [lineId]: { ...previous[lineId], [isGood ? "good" : "defective"]: previous[lineId][isGood ? "good" : "defective"] + 1 } }));
  }, []);
  const completedA = useCallback((productIndex: number, isGood: boolean) => recordProductCompletion("A", productIndex, isGood), [recordProductCompletion]);
  const completedB = useCallback((productIndex: number, isGood: boolean) => recordProductCompletion("B", productIndex, isGood), [recordProductCompletion]);
  const select = (line: QualityLineId) => {
    if (review || submitting || forceSubmit) return;
    completedProductsRef.current.clear();
    setCounts(reduced ? {
      A: { good: current.lineA.good, defective: current.lineA.total - current.lineA.good },
      B: { good: current.lineB.good, defective: current.lineB.total - current.lineB.good },
    } : emptyTally());
    const attempt = { caseId: current.id, selectedLine: line };
    const next = [...attemptsRef.current, attempt];
    attemptsRef.current = next;
    setAttempts(next);
    setReview(attempt);
    setResultReady(Boolean(reduced));
    void onDraft?.(submissionFor(next, "draft"));
  };

  useEffect(() => {
    if (!review || reduced) return;
    const productTotal = current.lineA.total + current.lineB.total;
    if (completedProductsRef.current.size < productTotal) return;
    const timer = window.setTimeout(() => setResultReady(true), 120);
    return () => window.clearTimeout(timer);
  }, [counts, current, reduced, review]);
  useEffect(() => {
    if (!review || !resultReady || existingSubmission || forceSubmit) return;
    const timer = window.setTimeout(() => {
      if (attemptsRef.current.length >= qualityCases.length) { finalize(attemptsRef.current, "completed"); return; }
      setReview(null);
      setResultReady(false);
      setCounts(emptyTally());
      completedProductsRef.current.clear();
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [existingSubmission, finalize, forceSubmit, review, resultReady]);
  useEffect(() => { if (forceSubmit && !existingSubmission) finalize(attemptsRef.current, "teacher-ended"); }, [existingSubmission, finalize, forceSubmit]);
  useEffect(() => {
    if (!restoredCompleteRef.current || existingSubmission) return;
    restoredCompleteRef.current = false;
    finalize(restored, "completed");
  }, [existingSubmission, finalize, restored]);

  if (existingSubmission) return <section className={`${styles.shell} ${styles.centered}`}><LockKeyhole size={44}/><h2>{text.locked}</h2></section>;
  return <section className={`${styles.shell} ${styles.qualityShell}`} data-week11-game="quality-gate">
    <header className={styles.header}><b>{text.title}</b><span>{text.case} <strong>{index + 1}/5</strong></span><span>{text.score} <strong>{score}</strong></span></header>
    <div className={styles.progress}>{qualityCases.map((item, i) => <i key={item.id} className={i < attempts.length ? styles.done : i === index ? styles.active : ""}/>)}</div>
    <div className={styles.brief}><div><em>🛡️</em><span><small>{text.case} {index + 1}</small><h1>{current.title[locale]}</h1></span></div><p>{text.instruction}</p></div>
    <div className={styles.gateArena}>
      {(["A", "B"] as const).map(lineId => {
        const line = lineId === "A" ? current.lineA : current.lineB;
        const isSelected = review?.selectedLine === lineId;
        const isCorrect = Boolean(review) && correct === lineId;
        const completed = counts[lineId];
        const onProductComplete = lineId === "A" ? completedA : completedB;
        return <button type="button" key={lineId} disabled={Boolean(review) || submitting || Boolean(forceSubmit)} onClick={() => select(lineId)} className={`${styles.lineCard} ${isSelected ? styles.selected : ""} ${isCorrect ? styles.correct : ""} ${review && isSelected && !isCorrect ? styles.wrong : ""}`}>
          <div className={styles.lineHead}><strong><i className={styles.lineMarker}>{lineId}</i>{text.line}</strong><span>{text.produced} <b>{line.total}</b></span></div>
          <WeekElevenQualityLineVisual lineId={lineId} total={line.total} good={line.good} active={Boolean(review)} resultReady={resultReady} reducedMotion={Boolean(reduced)} goodLabel={text.good} rejectLabel={text.defective} onProductComplete={reduced ? undefined : onProductComplete} className={styles.qualitySvg}/>
          <div className={styles.lineStats}><span className={styles.goodStat}><i aria-hidden="true">✓</i>{text.good} <b>{review ? `${completed.good}/${line.good}` : line.good}</b></span><span className={styles.defectiveStat}><i aria-hidden="true">×</i>{text.defective} <b>{review ? `${completed.defective}/${line.total - line.good}` : line.total - line.good}</b></span></div>
          {review && resultReady && <motion.div className={`${styles.rate} ${isCorrect ? styles.best : ""}`} initial={{scale:.92,opacity:0}} animate={{scale:1,opacity:1}}>{formatRate(line, locale)}</motion.div>}
        </button>;
      })}
    </div>
    {review && resultReady && <motion.div className={`${styles.result} ${reviewPoints ? styles.success : ""}`} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}><span>{reviewPoints ? <Check/> : "×"}</span><div><strong>{reviewPoints ? text.correct : `${text.wrong}: ${correct}`} · +{reviewPoints}/20</strong><p>{current.learning[locale]}</p></div>{attempts.length === qualityCases.length && <span className={styles.saving}>{submitting ? text.saving : failed ? text.failed : ""}</span>}</motion.div>}
    {failed && finalSubmission && <button className={styles.primary} onClick={() => void send(finalSubmission)}><RotateCcw size={17}/>{text.retry}</button>}
  </section>;
}
