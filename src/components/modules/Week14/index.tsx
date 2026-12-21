"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { LockKeyhole } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nContext";
import type { LearningModuleProps, ModuleDraft, ModuleSubmission } from "@/types";
import { PartGlyph, ProductScene } from "./Visuals";
import { casesFor, gameIdFor, isCorrect, scoreWeek14, validSelection, type Week14Attempt, type Week14Kind } from "./engine";
import styles from "./week14.module.css";

type Phase = "select" | "animating" | "review";
type Flight = { id:string; fromX:number; fromY:number; toX:number; toY:number; moved:boolean };
const copy={
  tr:{assembly:"Parça Birleştirici",value:"Değer Cerrahı",step:"Aşama",points:"Puan",join:"Birleşebilen iki parçayı birleştir.",remove:"İşlevi koru, gereksiz maliyeti çıkar.",target:"Çıkar",pickFirst:"Önce bir parçaya, sonra diğerine dokun veya sürükle.",pickValue:"Parçaya, ardından Çıkar alanına dokun veya sürükle.",selected:"Seçildi",result:"Doğru çözüm",wrong:"Bu seçim işlevi bozuyor",parts:"Parça",assemblySteps:"Montaj adımı",cost:"Maliyet",function:"İşlev korundu",saveFailed:"Kayıt başarısız. Tekrar dene.",retry:"Tekrar kaydet",saving:"Kaydediliyor…",locked:"Bu modül tamamlandı."},
  en:{assembly:"Part Integrator",value:"Value Surgeon",step:"Stage",points:"Points",join:"Join two parts that can be combined.",remove:"Preserve function; remove needless cost.",target:"Remove",pickFirst:"Tap one part, then another, or drag it.",pickValue:"Tap a part, then Remove, or drag it.",selected:"Selected",result:"Correct solution",wrong:"This choice breaks a function",parts:"Parts",assemblySteps:"Assembly steps",cost:"Cost",function:"Function preserved",saveFailed:"Save failed. Try again.",retry:"Retry save",saving:"Saving…",locked:"This module is complete."}
} as const;

function restore(kind:Week14Kind,draft?:ModuleDraft|null){
  const payload=draft?.payload as Record<string,unknown>|undefined, attempts:Week14Attempt[]=[];
  if(payload?.gameId===gameIdFor(kind)&&Array.isArray(payload.attempts)) for(const raw of payload.attempts){
    const item=raw as Week14Attempt,index=attempts.length;
    if(index>=5||item?.caseId!==casesFor(kind)[index].id||!validSelection(kind,index,item.selection))break;
    attempts.push({caseId:item.caseId,selection:[...item.selection]});
  }
  const reviewIndex=Number.isInteger(payload?.reviewIndex)?Number(payload!.reviewIndex):-1;
  const reviewing=reviewIndex===attempts.length-1&&reviewIndex>=0;
  const index=reviewing?reviewIndex:Math.min(attempts.length,4);
  const selected=typeof payload?.selected==="string"&&casesFor(kind)[index].parts.some(part=>part.id===payload.selected)?payload.selected:null;
  return {attempts,index,selected:reviewing?null:selected,phase:reviewing?"review" as Phase:"select" as Phase,reveal:reviewing};
}

export function Week14Game({kind,onSubmit,onDraft,existingDraft,existingSubmission,forceSubmit}:LearningModuleProps&{kind:Week14Kind}){
  const {locale}=useI18n(),text=copy[locale],cases=casesFor(kind),initial=useMemo(()=>restore(kind,existingDraft),[kind,existingDraft]);
  const [attempts,setAttempts]=useState(initial.attempts),[index,setIndex]=useState(initial.index),[selected,setSelected]=useState<string|null>(initial.selected),[phase,setPhase]=useState<Phase>(initial.phase),[reveal,setReveal]=useState(initial.reveal),[flight,setFlight]=useState<Flight|null>(null),[drag,setDrag]=useState<{id:string;x:number;y:number}|null>(null),[saving,setSaving]=useState(false),[saveError,setSaveError]=useState(false);
  const attemptsRef=useRef(initial.attempts),phaseRef=useRef<Phase>(initial.phase),submittedRef=useRef(false),teacherEndRef=useRef(false),selectedRef=useRef(initial.selected),timersRef=useRef<ReturnType<typeof setTimeout>[]>([]),rafRef=useRef(0),pointerRef=useRef<{id:string;x:number;y:number;dragged:boolean}|null>(null),suppressClickRef=useRef(false);
  const item=cases[index],review=phase==="review"?attempts[index]:null,correct=review?isCorrect(kind,index,review.selection):false;
  const schedule=useCallback((fn:()=>void,ms:number)=>{const timer=setTimeout(fn,ms);timersRef.current.push(timer);return timer},[]);
  const clearTimers=useCallback(()=>{timersRef.current.forEach(clearTimeout);timersRef.current=[];cancelAnimationFrame(rafRef.current)},[]);
  const payload=useCallback((next:Week14Attempt[],completionReason:"draft"|"completed"|"teacher-ended",nextSelected:string|null,reviewIndex=-1):ModuleSubmission=>({stage:1,score:scoreWeek14(kind,next),payload:{gameId:gameIdFor(kind),attempts:next,selected:nextSelected,reviewIndex,answeredCount:next.length,stageCount:5,completionReason}}),[kind]);
  const saveDraft=useCallback((next:Week14Attempt[],nextSelected:string|null,reviewIndex=-1)=>{void onDraft?.(payload(next,"draft",nextSelected,reviewIndex))},[onDraft,payload]);
  const finish=useCallback(async(next:Week14Attempt[],reason:"completed"|"teacher-ended")=>{
    if(submittedRef.current||existingSubmission)return;
    submittedRef.current=true;setSaving(true);setSaveError(false);
    try{const result=await onSubmit(payload(next,reason,null));if(result===false)throw new Error("save failed")}
    catch{submittedRef.current=false;setSaveError(true)}finally{setSaving(false)}
  },[existingSubmission,onSubmit,payload]);
  useEffect(()=>()=>clearTimers(),[clearTimers]);
  useEffect(()=>{if(forceSubmit&&!existingSubmission&&!teacherEndRef.current){teacherEndRef.current=true;clearTimers();phaseRef.current="review";setDrag(null);setFlight(null);void finish(attemptsRef.current,"teacher-ended")}},[forceSubmit,existingSubmission,clearTimers,finish]);
  useEffect(()=>{if(initial.attempts.length===5&&initial.phase!=="review"&&!existingSubmission&&!forceSubmit){const timer=setTimeout(()=>void finish(initial.attempts,"completed"),0);return()=>clearTimeout(timer)}},[initial,existingSubmission,forceSubmit,finish]);
  const advance=useCallback(()=>{
    if(phaseRef.current!=="review"||forceSubmit||existingSubmission)return;
    if(index===4){void finish(attemptsRef.current,"completed");return}
    const next=index+1;phaseRef.current="select";setPhase("select");setIndex(next);setSelected(null);selectedRef.current=null;setReveal(false);setFlight(null);saveDraft(attemptsRef.current,null);
  },[index,forceSubmit,existingSubmission,finish,saveDraft]);
  const advanceRef=useRef(advance);useEffect(()=>{advanceRef.current=advance});
  useEffect(()=>{if(phase!=="review"||forceSubmit||existingSubmission)return;const timer=setTimeout(()=>advanceRef.current(),2000);return()=>clearTimeout(timer)},[phase,index,forceSubmit,existingSubmission]);
  const startFlight=useCallback((sourceId:string,targetId:string|null)=>{
    const source=document.querySelector(`[data-week14-source="${sourceId}"]`),target=targetId?document.querySelector(`[data-week14-source="${targetId}"]`):document.querySelector("[data-week14-remove]");
    if(!source||!target)return;
    const a=source.getBoundingClientRect(),b=target.getBoundingClientRect();
    setFlight({id:sourceId,fromX:a.left+a.width/2,fromY:a.top+a.height/2,toX:b.left+b.width/2,toY:b.top+b.height/2,moved:false});
    rafRef.current=requestAnimationFrame(()=>{
      rafRef.current=requestAnimationFrame(()=>setFlight(old=>old?{...old,moved:true}:null));
    });
  },[]);
  function decide(selection:string[]){
    if(phaseRef.current!=="select"||forceSubmit||existingSubmission||!validSelection(kind,index,selection))return;
    phaseRef.current="animating";setPhase("animating");setSelected(null);selectedRef.current=null;setDrag(null);
    const attempt={caseId:item.id,selection:[...selection]},next=[...attemptsRef.current,attempt];attemptsRef.current=next;setAttempts(next);saveDraft(next,null,index);
    const hit=isCorrect(kind,index,selection),reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    startFlight(selection[0],kind==="assembly"?selection[1]:null);
    if(!hit)schedule(()=>{setReveal(true);startFlight(item.answer[0],kind==="assembly"?item.answer[1]:null)},reduced?160:720);
    else schedule(()=>setReveal(true),reduced?160:750);
    schedule(()=>{setFlight(null);phaseRef.current="review";setPhase("review")},reduced?330:hit?1250:1700);
  }
  function choose(id:string){
    if(phaseRef.current!=="select"||forceSubmit)return;
    if(kind==="value"){selectedRef.current=id;setSelected(id);saveDraft(attemptsRef.current,id);return}
    if(!selectedRef.current||selectedRef.current===id){const next=selectedRef.current===id?null:id;selectedRef.current=next;setSelected(next);saveDraft(attemptsRef.current,next);return}
    decide([selectedRef.current,id]);
  }
  function pointerDown(event:PointerEvent<HTMLElement>,id:string){if(phaseRef.current!=="select"||forceSubmit)return;pointerRef.current={id,x:event.clientX,y:event.clientY,dragged:false};event.currentTarget.setPointerCapture(event.pointerId)}
  function pointerMove(event:PointerEvent<HTMLElement>){const pointer=pointerRef.current;if(!pointer)return;if(Math.hypot(event.clientX-pointer.x,event.clientY-pointer.y)>7)pointer.dragged=true;if(pointer.dragged)setDrag({id:pointer.id,x:event.clientX,y:event.clientY})}
  function pointerUp(event:PointerEvent<HTMLElement>){const pointer=pointerRef.current;pointerRef.current=null;setDrag(null);if(!pointer?.dragged)return;suppressClickRef.current=true;setTimeout(()=>{suppressClickRef.current=false},0);const target=document.elementFromPoint(event.clientX,event.clientY)?.closest<HTMLElement>(kind==="assembly"?"[data-week14-part]":"[data-week14-remove]");if(kind==="assembly"){const targetId=target?.dataset.week14Part;if(targetId&&targetId!==pointer.id)decide([pointer.id,targetId])}else if(target)decide([pointer.id])}
  function clickPart(id:string){if(suppressClickRef.current){suppressClickRef.current=false;return}choose(id)}
  if(existingSubmission)return <section className={`${styles.shell} ${styles.centered}`}><LockKeyhole size={36}/><h2>{text.locked}</h2></section>;
  return <section className={styles.shell} data-week14-game={kind}>
    <header className={styles.header}><strong>{text[kind]}</strong><span>{text.step} {index+1}/5</span><span>★ {scoreWeek14(kind,attempts)}</span></header>
    <div className={styles.progress} aria-label={`${text.step} ${index+1}/5`}>{cases.map((_,i)=><i key={i} className={i<index||i===index&&phase==="review"?(attempts[i]&&isCorrect(kind,i,attempts[i].selection)?styles.done:styles.missed):i===index?styles.active:""}/>)}</div>
    <div className={styles.brief}><h1>{item.name[locale]}</h1><p>{kind==="assembly"?text.join:item.brief[locale]}</p></div>
    <div className={`${styles.workspace} ${kind==="value"?styles.valueWorkspace:styles.assemblyWorkspace}`} data-phase={phase} data-reveal={reveal} data-correct={attempts[index]?isCorrect(kind,index,attempts[index].selection):false}>
      <div className={styles.scene}><ProductScene product={item.product} completed={reveal} failed={phase==="animating"&&attempts[index]&&!isCorrect(kind,index,attempts[index].selection)&&!reveal}/>
        {item.parts.map((part,partIndex)=><button key={part.id} type="button" data-week14-source={part.id} data-week14-part={part.id} className={`${styles.hotspot} ${selected===part.id?styles.hotspotSelected:""} ${reveal&&item.answer.includes(part.id)?styles.hotspotAnswer:""}`} style={{left:`${part.x}%`,top:`${part.y}%`}} aria-label={part.label[locale]} aria-pressed={selected===part.id} disabled={phase!=="select"} onClick={()=>clickPart(part.id)} onPointerDown={event=>pointerDown(event,part.id)} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={()=>{pointerRef.current=null;setDrag(null)}}>{partIndex+1}</button>)}
      </div>
      {kind==="value"&&<button type="button" data-week14-remove className={`${styles.removeZone} ${selected?styles.removeReady:""}`} disabled={phase!=="select"||!selected} onClick={()=>selected&&decide([selected])}><span className={styles.removeIcon}>−</span><strong>{text.target}</strong></button>}
      <div className={styles.partGrid}>{item.parts.map((part,partIndex)=><button key={part.id} type="button" data-week14-part={part.id} className={`${styles.partCard} ${selected===part.id?styles.partSelected:""} ${reveal&&item.answer.includes(part.id)?styles.partAnswer:""}`} disabled={phase!=="select"} onClick={()=>clickPart(part.id)} onPointerDown={event=>pointerDown(event,part.id)} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={()=>{pointerRef.current=null;setDrag(null)}}><PartGlyph product={item.product} id={part.id}/><span>{partIndex+1}. {part.label[locale]}</span></button>)}</div>
    </div>
    {phase==="select"&&<p className={styles.hint}>{kind==="assembly"?text.pickFirst:text.pickValue}</p>}
    {phase==="review"&&<div className={`${styles.result} ${correct?styles.resultGood:styles.resultWrong}`} role="status"><strong>{correct?"✓ ":"! "}{correct?item.reason[locale]:`${text.wrong}. ${item.wrong[locale]}`}</strong>{!correct&&<span>{text.result}: {item.answer.map(id=>item.parts.find(part=>part.id===id)?.label[locale]).join(" + ")}</span>}<div className={styles.metrics}>{kind==="assembly"?<><span>{text.parts}: {item.before} → <b>{item.after}</b></span><span>{text.assemblySteps}: {item.stepsBefore} → <b>{item.stepsAfter}</b></span></>:<><span>{text.cost}: {item.costBefore} → <b>{item.costAfter}</b></span><span>✓ {text.function}</span></>}<span>+{correct?20:0}</span></div></div>}
    {saveError&&<div className={styles.saveError} role="alert">{text.saveFailed}<button type="button" disabled={saving} onClick={()=>void finish(attemptsRef.current,forceSubmit?"teacher-ended":"completed")}>{saving?text.saving:text.retry}</button></div>}
    {drag&&<div className={styles.dragGhost} style={{left:drag.x,top:drag.y}}><PartGlyph product={item.product} id={drag.id}/></div>}
    {flight&&<div className={styles.flight} style={{left:flight.fromX,top:flight.fromY,transform:flight.moved?`translate(${flight.toX-flight.fromX}px,${flight.toY-flight.fromY}px)`:"translate(0,0)"}}><PartGlyph product={item.product} id={flight.id}/></div>}
  </section>;
}
