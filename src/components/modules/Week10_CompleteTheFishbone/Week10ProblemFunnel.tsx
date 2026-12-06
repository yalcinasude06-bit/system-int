"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nContext";
import type { LearningModuleProps, ModuleSubmission } from "@/types";
import type { Week10StudentContract } from "@/lib/session";
import { huntById } from "./week10HuntDominoContent";
import type { HuntAnswer } from "./week10ReplacementEngine";
import { deterministicOrder } from "./week10Engine";
import { Week10V3Intro } from "./Week10V3Intro";
import styles from "./week10Replacement.module.css";

type Payload = { gameId?: string; selectedQuestionIds?: string[]; answers?: HuntAnswer[]; currentIndex?: number };
const gameId = "week-10-error-hunt-v3";
const copy = {
 tr: { title:"HATA AVI", issue:"Sorunlu görünüm", normal:"Normal görünüm", goal:"Sorunu açıklayabilecek 3 farkı bul.", pick:"Seç", picked:"seçim", send:"Bu vakayı kaydet", next:"Sonraki vaka", finish:"Turu bitir", saving:"Cevap kaydediliyor…", failed:"Kaydedilemedi; yeniden dene.", retry:"Yeniden dene", hidden:"Sonuçlar öğretmen turu bitirince açılır.", ended:"Öğretmen turu bitirdi", score:"Puan", intro:["Normal ve sorunlu sahneyi karşılaştır.","Üç anlamlı nesneye dokun.","Seçimlerini kaydet."] as [string,string,string], replay:"10 saniyelik anlatımı izle" },
 en: { title:"ERROR HUNT", issue:"Faulty view", normal:"Normal view", goal:"Find 3 differences that could explain the problem.", pick:"Select", picked:"selected", send:"Save this case", next:"Next case", finish:"Finish round", saving:"Saving answer…", failed:"Could not save; try again.", retry:"Retry", hidden:"Results open when your teacher ends the round.", ended:"Your teacher ended the round", score:"Score", intro:["Compare the normal and faulty scene.","Tap three meaningful objects.","Save your choices."] as [string,string,string], replay:"Replay the 10-second guide" },
} as const;

function restore(payload: Payload | undefined, contract: Week10StudentContract) {
 if (payload?.gameId !== gameId || payload.selectedQuestionIds?.join("|") !== contract.questionIds.join("|")) return { answers: [] as HuntAnswer[], index: 0 };
 const answers = (payload.answers ?? []).filter((answer) => huntById.has(answer.questionId) && contract.questionIds.includes(answer.questionId)).map((answer) => ({ questionId: answer.questionId, selectedObjectIds: answer.selectedObjectIds.filter((id) => huntById.get(answer.questionId)?.objects.some((object) => object.id === id)).slice(0,3) }));
 return { answers, index: Math.max(0,Math.min(4,payload.currentIndex ?? answers.length)) };
}
export function Week10ProblemFunnel({ contract, existingDraft, existingSubmission, forceSubmit, onDraft, onSubmit }: LearningModuleProps & { contract: Week10StudentContract }) {
 const { locale } = useI18n(); const t = copy[locale];
 const restored = useMemo(() => restore((existingDraft?.payload ?? existingSubmission?.payload) as Payload|undefined,contract),[existingDraft?.payload,existingSubmission?.payload,contract]);
 const [answers,setAnswers]=useState(restored.answers); const [index,setIndex]=useState(restored.index); const [selected,setSelected]=useState<string[]>(restored.answers.find(a=>a.questionId===contract.questionIds[restored.index])?.selectedObjectIds??[]); const [busy,setBusy]=useState(false); const [failed,setFailed]=useState(false); const [sent,setSent]=useState(false); const [view,setView]=useState<"normal"|"faulty">("normal"); const [intro,setIntro]=useState(false); const [replay,setReplay]=useState(false);
 const state=useRef({answers:restored.answers,index:restored.index,selected}); const once=useRef(false); const ids=useMemo(()=>contract.questionIds.slice(0,5),[contract.questionIds]); const scenario=huntById.get(ids[index]??""); const frozen=Boolean(existingSubmission);
 useEffect(()=>{state.current={answers,index,selected}},[answers,index,selected]);
 const make=useCallback((a:HuntAnswer[],i:number,reason="draft"):ModuleSubmission=>({payload:{gameId,selectedQuestionIds:ids,answers:a,currentIndex:i,completionReason:reason},score:0,stage:i+1}),[ids]);
 const save=async(a:HuntAnswer[],i:number,s:string[])=>{if(!onDraft)throw Error("Draft unavailable"); await onDraft(make(a,i)); setAnswers(a);setIndex(i);setSelected(s);state.current={answers:a,index:i,selected:s};};
 const toggle=async(id:string)=>{if(busy||frozen||forceSubmit||view!=="faulty")return;const current=state.current.selected;const next=current.includes(id)?current.filter(x=>x!==id):current.length>=3?current:[...current,id];setBusy(true);setFailed(false);try{await save(state.current.answers,state.current.index,next)}catch{setFailed(true)}finally{setBusy(false)}};
 const confirm=async()=>{if(!scenario||selected.length!==3||busy||frozen||forceSubmit)return;setBusy(true);setFailed(false);try{const answer={questionId:scenario.id,selectedObjectIds:[...selected]};const next=[...state.current.answers.filter(a=>a.questionId!==scenario.id),answer];if(index<4){await onDraft?.(make(next,index+1));state.current={answers:next,index:index+1,selected:[]};setAnswers(next);setIndex(index+1);setSelected([]);setView("normal");}else{const final=make(next,index+1,"completed");once.current=true;setSent(true);if(await onSubmit(final)===false){once.current=false;setSent(false);setFailed(true);}}}catch{setFailed(true)}finally{setBusy(false)}};
 useEffect(()=>{if(!forceSubmit||existingSubmission||once.current)return;once.current=true;setSent(true);void Promise.resolve(onSubmit(make(state.current.answers,state.current.index,"teacher-ended"))).then(ok=>{if(ok===false){once.current=false;setSent(false)}}).catch(()=>{once.current=false;setSent(false)})},[forceSubmit,existingSubmission,onSubmit,make]);
 if(intro||replay)return <Week10V3Intro locale={locale} title={t.title} lines={t.intro} mode="hunt" onDone={()=>{setIntro(false);setReplay(false)}}/>;
 if(frozen||sent)return <section className={styles.shell} data-week10-game="error-hunt"><h2>{forceSubmit?t.ended:t.hidden}</h2>{existingSubmission&&forceSubmit&&<><strong>{t.score}: {existingSubmission.score}/100</strong><p>{t.goal}</p></>}</section>;
 if(!scenario)return <section className={styles.shell} role="alert">{t.failed}</section>;
 const visibleObjects=deterministicOrder(scenario.objects,`${contract.runNumber}:${scenario.id}`);
 return <section className={`${styles.shell} w10-hunt`} data-week10-game="error-hunt">
  <header className={styles.header}><span className={styles.brand}>🕵️ {t.title}</span><b>{index+1}/5</b></header><div className={styles.progress}>{ids.map((id,i)=><i key={id} className={i<index?styles.done:i===index?styles.active:""}/>)}</div>
  <div className={styles.hero}><small>{scenario.title[locale]}</small><h1>{scenario.problem[locale]}</h1><p>{t.goal}</p></div>
  <div className="w10-hunt-switch" role="tablist"><button type="button" role="tab" aria-selected={view==="normal"} onClick={()=>setView("normal")}>{t.normal}</button><button type="button" role="tab" aria-selected={view==="faulty"} onClick={()=>setView("faulty")}>{t.issue}</button></div>
  <div className="w10-hunt-grid">{visibleObjects.map((object,i)=><button type="button" key={object.id} className={selected.includes(object.id)?"selected":""} disabled={view!=="faulty"||busy||forceSubmit||frozen} aria-pressed={selected.includes(object.id)} onClick={()=>void toggle(object.id)}><span className="w10-hunt-object-icon" aria-hidden="true">{["⚙️","📟","📋","🕒","▤","▦"][i]}</span><b>{object.label[locale]}</b><small>{view==="normal"?object.normalState[locale]:object.faultyState[locale]}</small><i>{selected.includes(object.id)?selected.indexOf(object.id)+1:""}</i></button>)}</div>
  <div className={styles.footer}><span>{selected.length}/3 {t.picked}</span><button type="button" disabled={selected.length!==3||busy||failed||forceSubmit} onClick={()=>void confirm()}>{index===4?t.finish:index<4?t.next:t.send}<Check size={18}/></button></div>
  <button type="button" className="w10-v3-replay" onClick={()=>setReplay(true)}>{t.replay}</button>{busy&&<p role="status" className={styles.status}>{t.saving}</p>}{failed&&<div className={styles.error} role="alert">{t.failed}<button type="button" onClick={()=>void save(state.current.answers,state.current.index,state.current.selected).then(()=>setFailed(false)).catch(()=>setFailed(true))}><RotateCcw size={15}/>{t.retry}</button></div>}
 </section>;
}
