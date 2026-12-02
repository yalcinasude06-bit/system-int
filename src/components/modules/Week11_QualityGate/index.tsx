"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, LockKeyhole, RotateCcw } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nContext";
import type { LearningModuleProps, ModuleDraft, ModuleSubmission } from "@/types";
import styles from "../week11Games.module.css";
import { QUALITY_GATE_GAME_ID, qualityCases, type ProductionLine } from "./qualityGateContent";
import { correctQualityLine, scoreQualityAttempt, scoreQualityAttempts, yieldRate, type QualityAttempt, type QualityLineId } from "./qualityGateEngine";

const copy={
  tr:{title:"Kalite Kapısı",case:"Vaka",score:"Puan",instruction:"Sağlam ürün oranı daha yüksek olan hattı seç.",line:"Hattı",produced:"Üretildi",good:"Sağlam",defective:"Hatalı",rate:"Sağlam ürün oranı",correct:"Doğru hat",wrong:"Daha verimli hat",locked:"Bu kalite turu tamamlandı.",saving:"Sonuç kaydediliyor…",failed:"Kayıt başarısız oldu.",retry:"Yeniden dene"},
  en:{title:"Quality Gate",case:"Case",score:"Score",instruction:"Choose the line with the higher good-product rate.",line:"Line",produced:"Produced",good:"Good",defective:"Defective",rate:"Good-product rate",correct:"Correct line",wrong:"More efficient line",locked:"This quality round is complete.",saving:"Saving result…",failed:"Save failed.",retry:"Try again"},
} as const;
type DraftPayload={gameId?:unknown;attempts?:unknown};
function restore(draft?:ModuleDraft|null){const payload=draft?.payload as DraftPayload|undefined;const attempts:QualityAttempt[]=[];if(payload?.gameId===QUALITY_GATE_GAME_ID&&Array.isArray(payload.attempts))for(const raw of payload.attempts){const item=qualityCases[attempts.length];const value=raw as QualityAttempt;if(!item||!value||value.caseId!==item.id||(value.selectedLine!=="A"&&value.selectedLine!=="B"))break;attempts.push({caseId:value.caseId,selectedLine:value.selectedLine});}return attempts;}
function formatRate(line:ProductionLine,locale:"tr"|"en"){return new Intl.NumberFormat(locale==="tr"?"tr-TR":"en-US",{maximumFractionDigits:1}).format(yieldRate(line))+"%";}

export function Week11QualityGate({onSubmit,onDraft,existingSubmission,existingDraft,forceSubmit}:LearningModuleProps){
  const {locale}=useI18n();const text=copy[locale];const reduced=useReducedMotion();const restored=useMemo(()=>restore(existingDraft),[existingDraft]);
  const [attempts,setAttempts]=useState(restored);const [review,setReview]=useState<QualityAttempt|null>(null);const [submitting,setSubmitting]=useState(false);const [failed,setFailed]=useState(false);const [finalSubmission,setFinalSubmission]=useState<ModuleSubmission|null>(null);const attemptsRef=useRef(restored);const submittedRef=useRef(false);
  const index=review?Math.max(0,attempts.length-1):Math.min(attempts.length,qualityCases.length-1);const current=qualityCases[index]!;const score=scoreQualityAttempts(attempts);const correct=correctQualityLine(index);const reviewPoints=review?scoreQualityAttempt(review,index):0;
  const submissionFor=useCallback((next:QualityAttempt[],reason:"draft"|"completed"|"teacher-ended"):ModuleSubmission=>({stage:1,score:scoreQualityAttempts(next),payload:{gameId:QUALITY_GATE_GAME_ID,attempts:next,answeredCount:next.length,stageCount:qualityCases.length,completionReason:reason}}),[]);
  const send=useCallback(async(submission:ModuleSubmission)=>{setSubmitting(true);setFailed(false);try{if(await onSubmit(submission)===false)setFailed(true);}catch{setFailed(true);}finally{setSubmitting(false);}},[onSubmit]);
  const finalize=useCallback((next:QualityAttempt[],reason:"completed"|"teacher-ended")=>{if(submittedRef.current||existingSubmission)return;submittedRef.current=true;const submission=submissionFor(next,reason);setFinalSubmission(submission);void send(submission);},[existingSubmission,send,submissionFor]);
  const select=(line:QualityLineId)=>{if(review||submitting||forceSubmit)return;const attempt={caseId:current.id,selectedLine:line};const next=[...attemptsRef.current,attempt];attemptsRef.current=next;setAttempts(next);setReview(attempt);void onDraft?.(submissionFor(next,"draft"));};
  useEffect(()=>{if(!review||existingSubmission||forceSubmit)return;const timer=window.setTimeout(()=>{if(attemptsRef.current.length>=qualityCases.length){finalize(attemptsRef.current,"completed");return;}setReview(null);},3000);return()=>window.clearTimeout(timer);},[existingSubmission,finalize,forceSubmit,review]);
  useEffect(()=>{if(forceSubmit&&!existingSubmission)finalize(attemptsRef.current,"teacher-ended");},[existingSubmission,finalize,forceSubmit]);
  useEffect(()=>{if(restored.length===qualityCases.length&&!existingSubmission)finalize(restored,"completed");},[existingSubmission,finalize,restored]);
  if(existingSubmission)return <section className={`${styles.shell} ${styles.centered}`}><LockKeyhole size={44}/><h2>{text.locked}</h2></section>;
  return <section className={styles.shell} data-week11-game="quality-gate">
    <header className={styles.header}><b>{text.title}</b><span>{text.case} <strong>{index+1}/5</strong></span><span>{text.score} <strong>{score}</strong></span></header>
    <div className={styles.progress}>{qualityCases.map((item,i)=><i key={item.id} className={i<attempts.length?styles.done:i===index?styles.active:""}/>)}</div>
    <div className={styles.brief}><div><em>🛡️</em><span><small>{text.case} {index+1}</small><h1>{current.title[locale]}</h1></span></div><p>{text.instruction}</p></div>
    <div className={styles.gateArena}>{(["A","B"] as const).map(lineId=>{const line=lineId==="A"?current.lineA:current.lineB;const isSelected=review?.selectedLine===lineId;const isCorrect=Boolean(review)&&correct===lineId;return <button type="button" key={lineId} disabled={Boolean(review)||submitting||Boolean(forceSubmit)} onClick={()=>select(lineId)} className={`${styles.lineCard} ${isSelected?styles.selected:""} ${isCorrect?styles.correct:""} ${review&&isSelected&&!isCorrect?styles.wrong:""}`}><div className={styles.lineHead}><strong>{lineId} {text.line}</strong><span>{line.total} {text.produced.toLocaleLowerCase()}</span></div><div className={styles.belt}><span className={styles.gate}>QC</span>{Array.from({length:line.total},(_,productIndex)=>{const state=review?(productIndex<line.good?styles.good:styles.bad):"";return <motion.i key={productIndex} className={`${styles.product} ${state}`} initial={false} animate={review&&!reduced?{x:[-24,0],y:productIndex>=line.good?[0,10]:[0,-4],rotate:productIndex>=line.good?[0,8]:[0,0]}:{}} transition={{delay:productIndex*.035,duration:.45}}>▣</motion.i>;})}</div><div className={styles.lineStats}><span>{text.good}: <b>{line.good}</b></span><span>{text.defective}: <b>{line.total-line.good}</b></span></div>{review&&<motion.div className={`${styles.rate} ${isCorrect?styles.best:""}`} initial={{scale:.7,opacity:0}} animate={{scale:1,opacity:1}} transition={{delay:reduced?0:.55}}>{formatRate(line,locale)}</motion.div>}</button>;})}<p className={styles.gateHint}>{review?`${text.rate}: A ${formatRate(current.lineA,locale)} · B ${formatRate(current.lineB,locale)}`:text.instruction}</p></div>
    {review&&<motion.div className={`${styles.result} ${reviewPoints?styles.success:""}`} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}><span>{reviewPoints?<Check/>:"×"}</span><div><strong>{reviewPoints?text.correct:`${text.wrong}: ${correct}`} · +{reviewPoints}/20</strong><p>{current.learning[locale]}</p></div>{attempts.length===qualityCases.length&&<span className={styles.saving}>{submitting?text.saving:failed?text.failed:""}</span>}</motion.div>}
    {failed&&finalSubmission&&<button className={styles.primary} onClick={()=>void send(finalSubmission)}><RotateCcw size={17}/>{text.retry}</button>}
  </section>;
}
