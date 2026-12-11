"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LockKeyhole } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nContext";
import type { LearningModuleProps, ModuleDraft, ModuleSubmission } from "@/types";
import { PartArt, VehicleArt } from "../Week13Visuals";
import styles from "../week13Games.module.css";
import { DESIGN_GAME_ID, designParts, designTasks, type DesignChoice } from "./designContent";
import { scoreDesignAttempts, validateDesign, type DesignAttempt } from "./designEngine";

type Phase = "select" | "running" | "review";
type Reason = "wheel" | "power" | "range" | "weight" | "shock" | "wet" | "success";
const empty: DesignChoice = [-1,-1,-1];
const copy = {
  tr:{title:"Tasarla ve Test Et",task:"Görev",test:"Test Et",next:"Devam",save:"Sonucu Kaydet",saving:"Kaydediliyor…",retry:"Yeniden dene",failed:"Kayıt başarısız oldu.",locked:"Bu tasarım turu tamamlandı.",groups:["Tekerlek","Motor","Kasa"],reason:{wheel:"Tekerlek zemine uygun değil.",power:"Motor zemini aşamadı.",range:"Enerji yolda bitti.",weight:"Kasa fazla ağır.",shock:"Yük hasar gördü.",wet:"Yük ıslandı.",success:"Teslimat başarılı!"}},
  en:{title:"Design and Test",task:"Task",test:"Test",next:"Continue",save:"Save result",saving:"Saving…",retry:"Try again",failed:"Save failed.",locked:"This design round is complete.",groups:["Wheels","Motor","Cargo bed"],reason:{wheel:"Wheels do not suit the ground.",power:"The motor could not cross the terrain.",range:"Energy ran out on the way.",weight:"The cargo bed is too heavy.",shock:"The load was damaged.",wet:"The load got wet.",success:"Delivery successful!"}},
} as const;

function validChoice(value: unknown, partial = false): value is DesignChoice {
  return Array.isArray(value) && value.length === 3 && value.every(v => Number.isInteger(v) && (partial ? v >= -1 : v >= 0) && v <= 2);
}
function reasonFor(index:number,choice:DesignChoice):Reason {
  const task=designTasks[index];
  if (!task.wheels.includes(choice[0] as never)) return "wheel";
  if ((index===1||index===3) && choice[1]!==2) return "power";
  if ((index===0||index===2) && choice[1]!==0) return "range";
  if (index===4 && choice[1]!==1) return choice[1]===2?"range":"power";
  if (!task.bodies.includes(choice[2] as never)) return index===0||index===3?"weight":index===4?"wet":"shock";
  return "success";
}
function endFor(reason:Reason) { return reason==="success"||reason==="weight"||reason==="shock"||reason==="wet"?1:reason==="wheel"?.34:reason==="power"?.45:.66; }
function restore(draft?:ModuleDraft|null) {
  const p=draft?.payload as Record<string,unknown>|undefined;
  const attempts:DesignAttempt[]=[];
  if(p?.gameId===DESIGN_GAME_ID && Array.isArray(p.attempts)) for(const raw of p.attempts) {
    const v=raw as DesignAttempt,index=attempts.length;
    if(index>=designTasks.length||v?.taskId!==designTasks[index].id||!validChoice(v.choice)) break;
    attempts.push({taskId:v.taskId,choice:v.choice,correct:validateDesign(index,v.choice)});
  }
  const reviewIndex=Number.isInteger(p?.reviewIndex)?Number(p!.reviewIndex):-1;
  const reviewing=reviewIndex===attempts.length-1 && reviewIndex>=0;
  const index=reviewing?reviewIndex:Math.min(attempts.length,designTasks.length-1);
  const choice=reviewing?attempts[index].choice:validChoice(p?.choice,true)?p!.choice:empty;
  return {attempts,index,choice,phase:reviewing?"review" as Phase:"select" as Phase};
}

export function Week13DesignAndTest({onSubmit,onDraft,existingSubmission,existingDraft,forceSubmit}:LearningModuleProps) {
  const {locale}=useI18n(),text=copy[locale];
  const initial=useMemo(()=>restore(existingDraft),[existingDraft]);
  const [attempts,setAttempts]=useState(initial.attempts),[index,setIndex]=useState(initial.index),[choice,setChoice]=useState<DesignChoice>(initial.choice),[phase,setPhase]=useState<Phase>(initial.phase),[progress,setProgress]=useState(initial.phase==="review"?endFor(reasonFor(initial.index,initial.choice)):0),[saving,setSaving]=useState(false),[saveError,setSaveError]=useState(false);
  const attemptsRef=useRef(initial.attempts),phaseRef=useRef<Phase>(initial.phase),submittedRef=useRef(false),teacherEndRequestedRef=useRef(false),rafRef=useRef(0),reviewTimerRef=useRef<ReturnType<typeof setTimeout>|null>(null),lockedRef=useRef(false);
  const task=designTasks[index],review=phase==="review"?attempts[index]:null,reason=review?reasonFor(index,review.choice):null;
  const payload=useCallback((next:DesignAttempt[],completionReason:"draft"|"completed"|"teacher-ended",nextChoice:DesignChoice,reviewIndex=-1):ModuleSubmission=>({stage:1,score:scoreDesignAttempts(next),payload:{gameId:DESIGN_GAME_ID,attempts:next,choice:nextChoice,reviewIndex,answeredCount:next.length,stageCount:5,completionReason}}),[]);
  const draft=useCallback((next:DesignAttempt[],nextChoice:DesignChoice,reviewIndex=-1)=>{void onDraft?.(payload(next,"draft",nextChoice,reviewIndex))},[onDraft,payload]);
  const finish=useCallback(async(next:DesignAttempt[],completionReason:"completed"|"teacher-ended")=>{
    if(submittedRef.current||existingSubmission)return;
    submittedRef.current=true;setSaving(true);setSaveError(false);
    try { const result=await onSubmit(payload(next,completionReason,empty)); if(result===false) throw new Error("save failed"); }
    catch { submittedRef.current=false;setSaveError(true); }
    finally {setSaving(false);}
  },[existingSubmission,onSubmit,payload]);
  useEffect(()=>()=>{cancelAnimationFrame(rafRef.current);if(reviewTimerRef.current)clearTimeout(reviewTimerRef.current)},[]);
  useEffect(()=>{if(forceSubmit&&!existingSubmission&&!teacherEndRequestedRef.current){teacherEndRequestedRef.current=true;cancelAnimationFrame(rafRef.current);if(reviewTimerRef.current)clearTimeout(reviewTimerRef.current);phaseRef.current="review";void finish(attemptsRef.current,"teacher-ended")}},[forceSubmit,existingSubmission,finish]);
  useEffect(()=>{if(initial.attempts.length===5 && initial.phase!=="review" && !existingSubmission && !forceSubmit){const timer=window.setTimeout(()=>void finish(initial.attempts,"completed"),0);return()=>window.clearTimeout(timer)}},[initial,existingSubmission,forceSubmit,finish]);
  function choose(group:number,value:number) {
    if(phaseRef.current!=="select"||forceSubmit)return;
    const next=[...choice] as DesignChoice;next[group]=value;setChoice(next);draft(attemptsRef.current,next);
  }
  function test() {
    if(phaseRef.current!=="select"||lockedRef.current||forceSubmit||!validChoice(choice))return;
    lockedRef.current=true;phaseRef.current="running";setPhase("running");
    const snapshot=[...choice] as DesignChoice,taskIndex=index,reason=reasonFor(taskIndex,snapshot),end=endFor(reason);
    const attempt:DesignAttempt={taskId:designTasks[taskIndex].id,choice:snapshot,correct:validateDesign(taskIndex,snapshot)};
    const next=[...attemptsRef.current,attempt];attemptsRef.current=next;setAttempts(next);draft(next,snapshot,taskIndex);
    const duration=window.matchMedia("(prefers-reduced-motion: reduce)").matches?120:2800,started=performance.now();
    const tick=(now:number)=>{const fraction=Math.min(1,(now-started)/duration);setProgress(end*(1-Math.pow(1-fraction,2)));if(fraction<1)rafRef.current=requestAnimationFrame(tick);else{phaseRef.current="review";setPhase("review");lockedRef.current=false;}};
    rafRef.current=requestAnimationFrame(tick);
  }
  function advance() {
    if(phaseRef.current!=="review"||saving)return;
    if(index===4){void finish(attemptsRef.current,"completed");return;}
    const next=index+1;phaseRef.current="select";setPhase("select");setIndex(next);setChoice(empty);setProgress(0);draft(attemptsRef.current,empty);
  }
  const advanceRef=useRef(advance);
  useEffect(()=>{advanceRef.current=advance});
  useEffect(()=>{
    if(phase!=="review"||forceSubmit||existingSubmission)return;
    reviewTimerRef.current=setTimeout(()=>{reviewTimerRef.current=null;advanceRef.current()},3000);
    return()=>{if(reviewTimerRef.current)clearTimeout(reviewTimerRef.current);reviewTimerRef.current=null};
  },[phase,index,forceSubmit,existingSubmission]);
  if(existingSubmission)return <section className={`${styles.shell} ${styles.centered}`}><LockKeyhole size={38}/><h2>{text.locked}</h2></section>;
  return <section className={styles.shell} data-week13-game="design-and-test">
    <header className={styles.header}><b>{text.title}</b><span>{text.task} <strong>{index+1}/5</strong></span><span>★ <strong>{scoreDesignAttempts(attempts)}</strong></span></header>
    <div className={styles.progress} aria-label={`${text.task} ${index+1}/5`}>{designTasks.map((_,i)=><i key={i} className={i<index||i===index&&phase==="review"?(attempts[i]?.correct?styles.done:styles.incorrect):i===index?styles.active:""}/>)}</div>
    <div className={styles.brief}><h1>{task.goal[locale]}</h1></div>
    <div className={styles.stageGrid}>
      <div className={styles.stage}><VehicleArt taskIndex={index} choice={choice} progress={progress} moving={phase==="running"} failed={phase==="review"&&!review?.correct} locale={locale}/></div>
      <div className={styles.controls}>{(["wheels","motors","bodies"] as const).map((key,group)=><div className={styles.choiceGroup} key={key}><span className={styles.groupLabel}>{text.groups[group]}</span><div className={styles.options}>{designParts[key].map((part,option)=><button key={option} type="button" aria-pressed={choice[group]===option} aria-label={`${text.groups[group]}: ${part[locale]}`} className={`${styles.option} ${choice[group]===option?styles.selected:""}`} onClick={()=>choose(group,option)} disabled={phase!=="select"||Boolean(forceSubmit)}><PartArt group={group} option={option}/><strong>{part[locale]}</strong>{choice[group]===option&&<span className={styles.check}>✓</span>}</button>)}</div></div>)}
        {saveError&&<div className={styles.saveError} role="alert">{text.failed}</div>}
        <div className={styles.actions}>{phase==="select"?<button type="button" className={styles.primary} disabled={!validChoice(choice)||Boolean(forceSubmit)||saving} onClick={test}>{text.test}</button>:phase==="running"?<button type="button" className={styles.primary} disabled>{text.test}…</button>:<div className={`${styles.result} ${review?.correct?"":styles.fail}`} role="status"><b>{review?.correct?"✓":"×"}</b><strong>{text.reason[reason!]}</strong><span>+{review?.correct?20:0}</span></div>}{saveError&&<button type="button" className={styles.primary} disabled={saving} onClick={()=>void finish(attemptsRef.current,forceSubmit?"teacher-ended":"completed")}>{saving?text.saving:text.retry}</button>}</div>
      </div>
    </div>
  </section>;
}
