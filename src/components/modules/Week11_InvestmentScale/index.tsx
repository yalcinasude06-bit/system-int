"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Banknote, CalendarDays, Check, LockKeyhole, RotateCcw, TrendingUp } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nContext";
import type { LearningModuleProps, ModuleDraft, ModuleSubmission } from "@/types";
import styles from "../week11Games.module.css";
import { WeekElevenInvestmentScaleVisual } from "../Week11_Visuals";
import { INVESTMENT_SCALE_GAME_ID, investmentCases } from "./investmentScaleContent";
import { paybackYear, scoreInvestmentAttempt, scoreInvestmentAttempts, type InvestmentAttempt } from "./investmentScaleEngine";

const copy = {
  tr: { title: "Yatırım Terazisi", case: "Yatırım", score: "Puan", instruction: "Toplam faydanın maliyeti ilk kez aştığı tam yılı seç.", cost: "Maliyet", benefit: "Yıllık fayda", year: "Yıl", confirm: "Yılı Onayla", accumulated: "Birikmiş fayda", scale: "Maliyet ve birikmiş faydayı karşılaştıran terazi", correct: "Doğru yatırım yılı", wrong: "Doğru yıl", locked: "Bu yatırım turu tamamlandı.", saving: "Sonuç kaydediliyor…", failed: "Kayıt başarısız oldu.", retry: "Yeniden dene" },
  en: { title: "Investment Scale", case: "Investment", score: "Score", instruction: "Choose the first full year in which total benefit exceeds the cost.", cost: "Cost", benefit: "Annual benefit", year: "Year", confirm: "Confirm Year", accumulated: "Accumulated benefit", scale: "Scale comparing cost and accumulated benefit", correct: "Correct investment year", wrong: "Correct year", locked: "This investment round is complete.", saving: "Saving result…", failed: "Save failed.", retry: "Try again" },
} as const;

type DraftPayload = { gameId?: unknown; attempts?: unknown; currentYear?: unknown };

function restore(draft?: ModuleDraft | null) {
  const payload = draft?.payload as DraftPayload | undefined;
  const attempts: InvestmentAttempt[] = [];
  if (payload?.gameId === INVESTMENT_SCALE_GAME_ID && Array.isArray(payload.attempts)) {
    for (const raw of payload.attempts) {
      const item = investmentCases[attempts.length];
      const value = raw as InvestmentAttempt;
      if (!item || !value || value.caseId !== item.id || !Number.isInteger(value.selectedYear) || value.selectedYear < 1 || value.selectedYear > item.maxYear) break;
      attempts.push({ caseId: value.caseId, selectedYear: value.selectedYear });
    }
  }
  const item = investmentCases[Math.min(attempts.length, investmentCases.length - 1)]!;
  const currentYear = Number(payload?.currentYear);
  return { attempts, currentYear: Number.isInteger(currentYear) && currentYear >= 1 && currentYear <= item.maxYear ? currentYear : 1 };
}

function money(value: number, locale: "tr" | "en") {
  return new Intl.NumberFormat(locale === "tr" ? "tr-TR" : "en-US", { maximumFractionDigits: 0 }).format(value) + (locale === "tr" ? " TL" : "");
}

export function Week11InvestmentScale({ onSubmit, onDraft, existingSubmission, existingDraft, forceSubmit }: LearningModuleProps) {
  const { locale } = useI18n();
  const text = copy[locale];
  const reduced = useReducedMotion();
  const restored = useMemo(() => restore(existingDraft), [existingDraft]);
  const [attempts, setAttempts] = useState(restored.attempts);
  const [year, setYear] = useState(restored.currentYear);
  const [review, setReview] = useState<InvestmentAttempt | null>(null);
  const [revealYear, setRevealYear] = useState(0);
  const [resultReady, setResultReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [finalSubmission, setFinalSubmission] = useState<ModuleSubmission | null>(null);
  const attemptsRef = useRef(restored.attempts);
  const yearRef = useRef(restored.currentYear);
  const submittedRef = useRef(false);
  const restoredCompleteRef = useRef(restored.attempts.length === investmentCases.length);
  const index = review ? Math.max(0, attempts.length - 1) : Math.min(attempts.length, investmentCases.length - 1);
  const current = investmentCases[index]!;
  const score = scoreInvestmentAttempts(attempts);
  const answer = paybackYear(current.cost, current.annualBenefit);
  const reviewPoints = review ? scoreInvestmentAttempt(review, index) : 0;
  const accumulated = (review ? revealYear : 0) * current.annualBenefit;

  const submissionFor = useCallback((next: InvestmentAttempt[], reason: "draft" | "completed" | "teacher-ended", currentYear: number): ModuleSubmission => ({ stage: 1, score: scoreInvestmentAttempts(next), payload: { gameId: INVESTMENT_SCALE_GAME_ID, attempts: next, currentYear, answeredCount: next.length, stageCount: investmentCases.length, completionReason: reason } }), []);
  const send = useCallback(async (submission: ModuleSubmission) => {
    setSubmitting(true);
    setFailed(false);
    try { if (await onSubmit(submission) === false) setFailed(true); }
    catch { setFailed(true); }
    finally { setSubmitting(false); }
  }, [onSubmit]);
  const finalize = useCallback((next: InvestmentAttempt[], reason: "completed" | "teacher-ended") => {
    if (submittedRef.current || existingSubmission) return;
    submittedRef.current = true;
    const submission = submissionFor(next, reason, 1);
    setFinalSubmission(submission);
    void send(submission);
  }, [existingSubmission, send, submissionFor]);
  const chooseYear = (value: number) => {
    if (review || submitting || forceSubmit) return;
    yearRef.current = value;
    setYear(value);
    void onDraft?.(submissionFor(attemptsRef.current, "draft", value));
  };
  const confirm = () => {
    if (review || submitting || forceSubmit) return;
    const attempt = { caseId: current.id, selectedYear: yearRef.current };
    const next = [...attemptsRef.current, attempt];
    attemptsRef.current = next;
    setAttempts(next);
    setReview(attempt);
    setRevealYear(reduced ? answer : 0);
    setResultReady(false);
    void onDraft?.(submissionFor(next, "draft", 1));
  };

  useEffect(() => {
    if (!review || reduced) return;
    const timer = window.setInterval(() => setRevealYear(value => {
      if (value >= answer) { window.clearInterval(timer); return value; }
      return value + 1;
    }), Math.max(80, 1000 / answer));
    return () => window.clearInterval(timer);
  }, [answer, reduced, review]);
  useEffect(() => {
    if (!review || revealYear < answer) return;
    const timer = window.setTimeout(() => setResultReady(true), reduced ? 0 : 500);
    return () => window.clearTimeout(timer);
  }, [answer, reduced, review, revealYear]);
  useEffect(() => {
    if (!review || !resultReady || existingSubmission || forceSubmit) return;
    const timer = window.setTimeout(() => {
      if (attemptsRef.current.length >= investmentCases.length) { finalize(attemptsRef.current, "completed"); return; }
      yearRef.current = 1;
      setYear(1);
      setReview(null);
      setRevealYear(0);
      setResultReady(false);
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [existingSubmission, finalize, forceSubmit, review, resultReady]);
  useEffect(() => { if (forceSubmit && !existingSubmission) finalize(attemptsRef.current, "teacher-ended"); }, [existingSubmission, finalize, forceSubmit]);
  useEffect(() => {
    if (!restoredCompleteRef.current || existingSubmission) return;
    restoredCompleteRef.current = false;
    finalize(restored.attempts, "completed");
  }, [existingSubmission, finalize, restored.attempts]);

  if (existingSubmission) return <section className={`${styles.shell} ${styles.centered}`}><LockKeyhole size={44}/><h2>{text.locked}</h2></section>;
  const tilt = review ? Math.max(-8, Math.min(8, (accumulated - current.cost) / current.cost * 8)) : 0;
  const selectedYearLabel = locale === "tr" ? `${year}. yıl` : `Year ${year}`;

  return <section className={styles.shell} data-week11-game="investment-scale">
    <header className={styles.header}><b>{text.title}</b><span>{text.case} <strong>{index + 1}/5</strong></span><span>{text.score} <strong>{score}</strong></span></header>
    <div className={styles.progress}>{investmentCases.map((item, i) => <i key={item.id} className={i < attempts.length ? styles.done : i === index ? styles.active : ""}/>)}</div>
    <div className={styles.brief}><div><em>{current.icon}</em><span><small>{text.case} {index + 1}</small><h1>{current.title[locale]}</h1></span></div><p>{text.instruction}</p></div>
    <div className={styles.scaleStage}>
      <div className={styles.scaleDataCards} aria-label={`${text.cost} / ${text.benefit}`}>
        <article className={styles.costCard}><Banknote aria-hidden="true"/><span><small>{text.cost}</small><strong>{money(current.cost, locale)}</strong></span></article>
        <article className={styles.benefitCard}><TrendingUp aria-hidden="true"/><span><small>{text.benefit}</small><strong>{money(current.annualBenefit, locale)}</strong></span></article>
      </div>
      <WeekElevenInvestmentScaleVisual tilt={tilt} coinCount={review ? revealYear : 0} scaleLabel={text.scale} reducedMotion={Boolean(reduced)} className={styles.scaleSvg}/>
    </div>
    {!review && <div className={styles.chooser}>
      <div className={styles.sliderBlock}><label htmlFor="week11-investment-year"><strong>{selectedYearLabel}</strong></label><input id="week11-investment-year" aria-label={text.year} type="range" min="1" max={current.maxYear} step="1" value={year} onChange={event => chooseYear(Number(event.target.value))}/><div className={styles.ticks}><span>1</span><span>{current.maxYear}</span></div></div>
      <button className={styles.primary} onClick={confirm} disabled={Boolean(forceSubmit) || submitting}><CalendarDays size={18}/>{text.confirm}</button>
    </div>}
    {review && <div className={styles.scaleOutcome} aria-live="polite">
      <motion.span initial={{opacity:0,y:7}} animate={{opacity:1,y:0}}><small>{text.cost}</small></motion.span>
      <motion.strong initial={{opacity:0,y:7}} animate={{opacity:1,y:0}} transition={{delay:reduced ? 0 : .3}}>{locale === "tr" ? `${review.selectedYear}. yıl` : `Year ${review.selectedYear}`}</motion.strong>
      <motion.span initial={{opacity:0,y:7}} animate={{opacity:1,y:0}} transition={{delay:reduced ? 0 : .6}}><small>{text.accumulated}</small><b>{money(accumulated, locale)}</b></motion.span>
    </div>}
    {review && resultReady && <motion.div className={`${styles.result} ${reviewPoints ? styles.success : ""}`} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}><span>{reviewPoints ? <Check/> : "×"}</span><div><strong>{reviewPoints ? text.correct : `${text.wrong}: ${answer}`} · +{reviewPoints}/20</strong><p>{current.learning[locale]}</p></div>{attempts.length === investmentCases.length && <span className={styles.saving}>{submitting ? text.saving : failed ? text.failed : ""}</span>}</motion.div>}
    {failed && finalSubmission && <button className={styles.primary} onClick={() => void send(finalSubmission)}><RotateCcw size={17}/>{text.retry}</button>}
  </section>;
}
