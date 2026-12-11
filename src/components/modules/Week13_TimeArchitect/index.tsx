"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { LockKeyhole } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nContext";
import type { LearningModuleProps, ModuleDraft, ModuleSubmission } from "@/types";
import { ConstructionArt } from "../Week13Visuals";
import styles from "../week13Games.module.css";
import { TIME_GAME_ID, timeCases, timeTaskNames } from "./timeContent";
import { evaluateTimePlan, scoreTimeAttempts, simulateTimePlan } from "./timeEngine";

type Attempt={caseId:string;start:number[];correct:boolean};
type Phase="plan"|"running"|"review";
type Drag={task:number;pointer:number;offset:number;rect:DOMRect;candidate:number};
const copy={
  tr:{title:"Zaman Mimarı",case:"Proje",run:"İnşa Et",next:"Devam",save:"Sonucu Kaydet",saving:"Kaydediliyor…",failed:"Kayıt başarısız oldu.",retry:"Yeniden dene",locked:"Bu planlama turu tamamlandı.",day:"Gün",ready:"Hazır",duration:"gün",deadline:"Süre",after:"sonrası",fromDay:"günden itibaren",instruction:"Çubukları kaydır · Uygun işleri örtüştür.",crew:"tek ekip",start:"başlangıç",reason:{success:"Zamanında tamamlandı!",release:"Ekip veya malzeme henüz hazır değil.",dependency:"Önceki iş henüz tamamlanmadı.",crew:"Aynı ekip iki işe birden yetişemedi.",deadline:"Teslim süresi aşıldı.",range:"Plan aralığı geçersiz."}},
  en:{title:"Time Architect",case:"Project",run:"Build",next:"Continue",save:"Save result",saving:"Saving…",failed:"Save failed.",retry:"Try again",locked:"This planning round is complete.",day:"Day",ready:"Ready",duration:"days",deadline:"Duration",after:"after",fromDay:"from day",instruction:"Slide bars · Overlap eligible tasks.",crew:"one crew",start:"start",reason:{success:"Completed on time!",release:"Crew or material is not ready yet.",dependency:"A prerequisite has not finished yet.",crew:"One crew cannot work on both tasks.",deadline:"The deadline was missed.",range:"Invalid planning range."}},
} as const;
const colors=["#b6d4ed","#b3dec9","#ecc7ae","#c5c3e8","#c1dfae"];
function validStart(value:unknown,caseIndex:number):value is number[]{
  const item=timeCases[caseIndex];
  return Array.isArray(value)&&value.length===item.durations.length&&value.every((day,task)=>Number.isInteger(day)&&day>=0&&day<=item.days-item.durations[task]);
}
function restore(draft?:ModuleDraft|null){
  const p=draft?.payload as Record<string,unknown>|undefined,attempts:Attempt[]=[];
  if(p?.gameId===TIME_GAME_ID&&Array.isArray(p.attempts))for(const raw of p.attempts){
    const value=raw as Attempt,index=attempts.length;
    if(index>=timeCases.length||value?.caseId!==timeCases[index].id||!validStart(value.start,index))break;
    attempts.push({caseId:value.caseId,start:value.start,correct:evaluateTimePlan(timeCases[index],value.start).ok});
  }
  const reviewIndex=Number.isInteger(p?.reviewIndex)?Number(p!.reviewIndex):-1,reviewing=reviewIndex>=0&&reviewIndex===attempts.length-1;
  const index=reviewing?reviewIndex:Math.min(attempts.length,timeCases.length-1);
  const start=reviewing?attempts[index].start:validStart(p?.start,index)?p!.start:timeCases[index].initial.slice();
  return {attempts,index,start,phase:reviewing?"review" as Phase:"plan" as Phase};
}
export function Week13TimeArchitect({onSubmit,onDraft,existingSubmission,existingDraft,forceSubmit}:LearningModuleProps){
  const {locale}=useI18n(),text=copy[locale],initial=useMemo(()=>restore(existingDraft),[existingDraft]);
  const [attempts,setAttempts]=useState(initial.attempts),[index,setIndex]=useState(initial.index),[start,setStart]=useState<number[]>(initial.start),[phase,setPhase]=useState<Phase>(initial.phase),[time,setTime]=useState(initial.phase==="review"?timeCases[initial.index].days:0),[saving,setSaving]=useState(false),[saveError,setSaveError]=useState(false);
  const attemptsRef=useRef(initial.attempts),phaseRef=useRef<Phase>(initial.phase),submittedRef=useRef(false),teacherEndRequestedRef=useRef(false),rafRef=useRef(0),reviewTimerRef=useRef<ReturnType<typeof setTimeout>|null>(null),dragRef=useRef<Drag|null>(null),lockedRef=useRef(false);
  const current=timeCases[index],review=phase==="review"?attempts[index]:null,plan=review?evaluateTimePlan(current,review.start):null,actual=simulateTimePlan(current,start);
  const payload=useCallback((next:Attempt[],reason:"draft"|"completed"|"teacher-ended",nextStart:number[],reviewIndex=-1):ModuleSubmission=>({stage:1,score:scoreTimeAttempts(next),payload:{gameId:TIME_GAME_ID,attempts:next,start:nextStart,reviewIndex,answeredCount:next.length,stageCount:5,completionReason:reason}}),[]);
  const draft=useCallback((next:Attempt[],nextStart:number[],reviewIndex=-1)=>{void onDraft?.(payload(next,"draft",nextStart,reviewIndex))},[onDraft,payload]);
  const finish=useCallback(async(next:Attempt[],reason:"completed"|"teacher-ended")=>{
    if(submittedRef.current||existingSubmission)return;
    submittedRef.current=true;setSaving(true);setSaveError(false);
    try{const saved=await onSubmit(payload(next,reason,[]));if(saved===false)throw new Error("save failed");}
    catch{submittedRef.current=false;setSaveError(true)}
    finally{setSaving(false)}
  },[existingSubmission,onSubmit,payload]);
  useEffect(()=>()=>{cancelAnimationFrame(rafRef.current);if(reviewTimerRef.current)clearTimeout(reviewTimerRef.current)},[]);
  useEffect(()=>{if(forceSubmit&&!existingSubmission&&!teacherEndRequestedRef.current){teacherEndRequestedRef.current=true;cancelAnimationFrame(rafRef.current);if(reviewTimerRef.current)clearTimeout(reviewTimerRef.current);phaseRef.current="review";void finish(attemptsRef.current,"teacher-ended")}},[forceSubmit,existingSubmission,finish]);
  useEffect(()=>{if(initial.attempts.length===5&&initial.phase!=="review"&&!existingSubmission&&!forceSubmit){const timer=window.setTimeout(()=>void finish(initial.attempts,"completed"),0);return()=>window.clearTimeout(timer)}},[initial,existingSubmission,forceSubmit,finish]);
  function shift(task:number,day:number){
    if(phaseRef.current!=="plan"||forceSubmit)return;
    const next=[...start];next[task]=Math.max(0,Math.min(current.days-current.durations[task],day));setStart(next);draft(attemptsRef.current,next);
  }
  function pointerDown(event:ReactPointerEvent<HTMLButtonElement>,task:number){
    if(phaseRef.current!=="plan"||forceSubmit)return;
    const row=event.currentTarget.parentElement;if(!row)return;
    event.preventDefault();event.currentTarget.setPointerCapture(event.pointerId);
    const rect=row.getBoundingClientRect(),bar=event.currentTarget.getBoundingClientRect();
    dragRef.current={task,pointer:event.pointerId,offset:event.clientX-bar.left,rect,candidate:start[task]};
  }
  function pointerMove(event:ReactPointerEvent<HTMLButtonElement>){
    const drag=dragRef.current;if(!drag||drag.pointer!==event.pointerId)return;
    const day=Math.round((event.clientX-drag.rect.left-drag.offset)/drag.rect.width*current.days);
    const candidate=Math.max(0,Math.min(current.days-current.durations[drag.task],day));
    if(candidate!==drag.candidate){drag.candidate=candidate;event.currentTarget.style.left=`${candidate/current.days*100}%`;}
  }
  function pointerUp(event:ReactPointerEvent<HTMLButtonElement>){
    const drag=dragRef.current;if(!drag||drag.pointer!==event.pointerId)return;
    if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId);
    dragRef.current=null;event.currentTarget.style.left=`${drag.candidate/current.days*100}%`;shift(drag.task,drag.candidate);
  }
  function pointerCancel(event:ReactPointerEvent<HTMLButtonElement>){
    const drag=dragRef.current;if(!drag||drag.pointer!==event.pointerId)return;
    if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId);
    dragRef.current=null;event.currentTarget.style.left=`${start[drag.task]/current.days*100}%`;
  }
  function run(){
    if(phaseRef.current!=="plan"||lockedRef.current||forceSubmit||!validStart(start,index))return;
    lockedRef.current=true;phaseRef.current="running";setPhase("running");setTime(0);
    const taskIndex=index,snapshot=[...start],nextPlan=evaluateTimePlan(timeCases[taskIndex],snapshot),attempt:Attempt={caseId:current.id,start:snapshot,correct:nextPlan.ok};
    const next=[...attemptsRef.current,attempt];attemptsRef.current=next;setAttempts(next);draft(next,snapshot,taskIndex);
    const duration=window.matchMedia("(prefers-reduced-motion: reduce)").matches?120:4000,started=performance.now();
    const tick=(now:number)=>{const fraction=Math.min(1,(now-started)/duration);setTime(fraction*timeCases[taskIndex].days);if(fraction<1)rafRef.current=requestAnimationFrame(tick);else{phaseRef.current="review";setPhase("review");lockedRef.current=false;}};
    rafRef.current=requestAnimationFrame(tick);
  }
  function advance(){
    if(phaseRef.current!=="review"||saving)return;
    if(index===4){void finish(attemptsRef.current,"completed");return;}
    const nextIndex=index+1,nextStart=timeCases[nextIndex].initial.slice();phaseRef.current="plan";setPhase("plan");setIndex(nextIndex);setStart(nextStart);setTime(0);draft(attemptsRef.current,nextStart);
  }
  const advanceRef=useRef(advance);
  useEffect(()=>{advanceRef.current=advance});
  useEffect(()=>{
    if(phase!=="review"||forceSubmit||existingSubmission)return;
    reviewTimerRef.current=setTimeout(()=>{reviewTimerRef.current=null;advanceRef.current()},3000);
    return()=>{if(reviewTimerRef.current)clearTimeout(reviewTimerRef.current);reviewTimerRef.current=null};
  },[phase,index,forceSubmit,existingSubmission]);
  const reason=plan?.ok?"success":plan?.reasons[0] as keyof typeof text.reason|undefined;
  const failedTask=plan?.late.findIndex(Boolean)??-1;
  const resultReason=failedTask>=0?`${timeTaskNames[failedTask][locale]}: ${text.reason[reason??"deadline"]}`:text.reason[reason??"deadline"];
  const taskHint=(task:number)=>{
    const dependencies=current.deps[task].map(dep=>timeTaskNames[dep][locale]);
    const after=dependencies.length?(locale==="tr"?`${dependencies.join(", ")} ${text.after}`:`${text.after} ${dependencies.join(", ")}`):"";
    const release=current.release[task]?(locale==="tr"?`${current.release[task]+1}. ${text.fromDay}`:`${text.fromDay} ${current.release[task]+1}`):"";
    return [after,release].filter(Boolean).join(" · ");
  };
  if(existingSubmission)return <section className={`${styles.shell} ${styles.centered}`}><LockKeyhole size={38}/><h2>{text.locked}</h2></section>;
  return <section className={`${styles.shell} ${styles.timeShell}`} data-week13-game="time-architect">
    <header className={styles.header}><b>{text.title}</b><span>{text.case} <strong>{index+1}/5</strong></span><span>★ <strong>{scoreTimeAttempts(attempts)}</strong></span></header>
    <div className={styles.progress} aria-label={`${text.case} ${index+1}/5`}>{timeCases.map((_,i)=><i key={i} className={i<index||i===index&&phase==="review"?(attempts[i]?.correct?styles.done:styles.incorrect):i===index?styles.active:""}/>)}</div>
    <div className={styles.brief}><h1>{current.name[locale]}</h1><span>⏱ {text.deadline}: {current.days} {locale==="tr"?text.duration:"days"}</span></div>
    <div className={styles.stageGrid}>
      <div className={`${styles.stage} ${styles.timeStage}`}><span className={styles.timeBadge}>{phase==="plan"?text.ready:`${text.day} ${Math.min(current.days,Math.floor(time))}/${current.days}`}</span><ConstructionArt caseData={current} actualStart={actual.start} time={phase==="plan"?0:time} running={phase==="running"} locale={locale}/></div>
      <div className={styles.controls}>
        <div className={styles.plan} style={{"--days":current.days} as CSSProperties}>
          <div className={styles.planRow}><span/><div className={styles.timeline}>{Array.from({length:current.days},(_,day)=><span key={day} className={styles.axisCell}>{day+1}</span>)}</div></div>
          {current.order.map(task=><div key={task} className={styles.planRow}><span className={styles.taskName}>{timeTaskNames[task][locale]}<small>{taskHint(task)}</small></span><div className={styles.timeline} data-task={task}>
            {Array.from({length:current.days},(_,day)=><button key={day} type="button" className={`${styles.dayCell} ${day<current.release[task]?styles.unavailable:""}`} aria-label={`${timeTaskNames[task][locale]}: ${text.start} ${day+1}`} disabled={phase!=="plan"||Boolean(forceSubmit)} onClick={()=>shift(task,day)}/>)}
            <button type="button" data-taskbar={task} className={`${styles.bar} ${phase==="review"&&plan?.late[task]?styles.late:""}`} aria-label={`${timeTaskNames[task][locale]}: ${text.start} ${start[task]+1}`} style={{left:`${start[task]/current.days*100}%`,width:`${current.durations[task]/current.days*100}%`,background:colors[task]}} disabled={phase!=="plan"||Boolean(forceSubmit)} onPointerDown={event=>pointerDown(event,task)} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerCancel} onKeyDown={event=>{if(event.key==="ArrowRight"||event.key==="ArrowLeft"){event.preventDefault();shift(task,start[task]+(event.key==="ArrowRight"?1:-1));}}}>{current.durations[task]} {locale==="en"&&current.durations[task]===1?"day":text.duration}</button>
          </div></div>)}
          {phase!=="plan"&&<div className={styles.cursorTrack} aria-hidden="true"><i className={styles.cursor} style={{left:`${Math.min(100,time/current.days*100)}%`}}/></div>}
        </div>
        {current.crew&&<p className={styles.crewNote}>{timeTaskNames[current.crew[0]][locale]} / {timeTaskNames[current.crew[1]][locale]}: {text.crew}</p>}
        <p className={styles.hint}>{text.instruction}</p>
        {saveError&&<div className={styles.saveError} role="alert">{text.failed}</div>}
        <div className={styles.actions}>{phase==="plan"?<button type="button" className={styles.primary} disabled={Boolean(forceSubmit)||saving} onClick={run}>{text.run}</button>:phase==="running"?<button type="button" className={styles.primary} disabled>{text.run}…</button>:<div className={`${styles.result} ${plan?.ok?"":styles.fail}`} role="status"><b>{plan?.ok?"✓":"×"}</b><strong>{resultReason}</strong><span>+{plan?.ok?20:0}</span></div>}{saveError&&<button type="button" className={styles.primary} disabled={saving} onClick={()=>void finish(attemptsRef.current,forceSubmit?"teacher-ended":"completed")}>{saving?text.saving:text.retry}</button>}</div>
      </div>
    </div>
  </section>;
}
