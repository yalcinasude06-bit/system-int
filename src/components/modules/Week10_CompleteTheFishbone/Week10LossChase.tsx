"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Archive, Check, FileText, Folder, FolderOpen, RotateCcw, Sparkles } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nContext";
import { requireSupabase } from "@/lib/supabase";
import type { Week10StudentContract } from "@/lib/session";
import type { LearningModuleProps, ModuleSubmission } from "@/types";
import { qualityById } from "./week10ReplacementContent";
import { Week10V3Intro } from "./Week10V3Intro";
import styles from "./week10Replacement.module.css";

type LossRow = { categoryId: string; count: number; unitLoss: number; lossTotal: number };
type OpenReply = { questionId: string; folderId: string; openedFolderIds: string[]; rows: LossRow[] };
type LossAnswer = { questionId: string; openedFolderIds: string[]; categoryIds: string[] };
type LossPayload = {
  gameId?: string; selectedQuestionIds?: string[]; answers?: LossAnswer[]; currentIndex?: number;
  openedFolderIdsByQuestion?: Record<string, string[]>; pendingSelectedCategoryIds?: string[]; completionReason?: string;
};
type FolderId = "A" | "B" | "C" | "D";

const gameId = "week-10-loss-chase-v4";
const folderIds: FolderId[] = ["A", "B", "C", "D"];
const folderNames: Record<string, Record<FolderId, { tr: string; en: string }>> = {
  MFG: { A: { tr: "Üretim", en: "Operations" }, B: { tr: "Kalite", en: "Quality" }, C: { tr: "Depo", en: "Warehouse" }, D: { tr: "Sevkiyat", en: "Shipping" } },
  LOG: { A: { tr: "Kabul", en: "Receiving" }, B: { tr: "Depo", en: "Warehouse" }, C: { tr: "Paketleme", en: "Packing" }, D: { tr: "Teslimat", en: "Delivery" } },
  SVC: { A: { tr: "Başvuru", en: "Intake" }, B: { tr: "Kalite", en: "Quality" }, C: { tr: "Operasyon", en: "Operations" }, D: { tr: "Kapanış", en: "Closure" } },
  SYS: { A: { tr: "Uygulama", en: "Application" }, B: { tr: "Sistem", en: "System" }, C: { tr: "Destek", en: "Support" }, D: { tr: "Veri", en: "Data" } },
  ADM: { A: { tr: "Talep", en: "Requests" }, B: { tr: "Onay", en: "Approvals" }, C: { tr: "Finans", en: "Finance" }, D: { tr: "Kayıt", en: "Records" } },
};
const copy = {
  tr: { title: "KAYIP PEŞİNDE", intro: ["Dört klasörden üç farklı dosyayı incele.", "Açılan kayıtlardaki olay ve kayıp bilgilerini karşılaştır.", "Verilen hedefe göre iki öncelikli problem seç ve kararını onayla."] as [string,string,string], goalCount: "En çok olay yaşanan iki problemi bul.", goalLoss: "En yüksek maddi kayba yol açan iki problemi bul.", openHint: "Üç farklı dosyayı aç; açılan dosyayı yeniden okuyabilirsin.", rights: "dosya hakkı", opened: "açıldı", unopened: "Dosyayı aç", document: "İncelenen kayıt", problem: "Problem türü", incidents: "Olay", unitLoss: "Olay başı kayıp", totalLoss: "Kayıp toplamı", choose: "Öncelikli iki problem", chooseHint: "En fazla iki farklı seçim yap.", confirm: "Kararını onayla", next: "Sonraki vaka", finish: "Turu tamamla", selected: "seçildi", saved: "Yanıt kaydediliyor…", failed: "Yanıt kaydedilemedi. İlerlemeden önce tekrar dene.", openFailed: "Dosya açılamadı. Bağlantını kontrol edip yeniden dene.", retry: "Tekrar dene", noDocument: "Bir dosya seçerek içeriğini burada incele.", needThree: "Karar vermeden önce üç farklı dosya aç.", hidden: "Sonuçlar öğretmen turu bitirince açılır.", ended: "Öğretmen turu bitirdi", score: "Puan", replay: "10 saniyelik anlatımı izle", result: "Seçimin" },
  en: { title: "FOLLOW THE LOSS", intro: ["Inspect three different folders out of four.", "Compare incident and loss records in the files you open.", "Choose two priorities for the stated goal and confirm."] as [string,string,string], goalCount: "Find the two problems with the most incidents.", goalLoss: "Find the two problems causing the greatest financial loss.", openHint: "Open three different files; you can reread an opened file.", rights: "file opens left", opened: "opened", unopened: "Open file", document: "Opened record", problem: "Problem type", incidents: "Events", unitLoss: "Loss per event", totalLoss: "Total loss", choose: "Two priority problems", chooseHint: "Choose up to two different problems.", confirm: "Confirm choices", next: "Next case", finish: "Complete round", selected: "selected", saved: "Saving answer…", failed: "Could not save. Try again before moving on.", openFailed: "Could not open the file. Check your connection and retry.", retry: "Retry", noDocument: "Choose a file to inspect its contents here.", needThree: "Open three different files before deciding.", hidden: "Results open when your teacher ends the round.", ended: "Your teacher ended the round", score: "Score", replay: "Replay the 10-second guide", result: "Your choice" },
} as const;

function poolKey(questionId: string) { return questionId.split("-")[1] ?? "MFG"; }
function goalFor(questionId: string) { const n = Number(questionId.slice(-2)); return n % 2 === 1 ? "loss" : "count"; }
function validFolderId(value: string): value is FolderId { return folderIds.includes(value as FolderId); }
function restore(payload: LossPayload | undefined, contract: Week10StudentContract) {
  if (payload?.gameId !== gameId || payload.selectedQuestionIds?.join("|") !== contract.questionIds.join("|")) return { answers: [] as LossAnswer[], index: 0, opened: {} as Record<string,string[]>, selected: [] as string[] };
  const answers = (payload.answers ?? []).filter((answer) => contract.questionIds.includes(answer.questionId)).map((answer) => ({
    questionId: answer.questionId,
    openedFolderIds: Array.isArray(answer.openedFolderIds) ? [...new Set(answer.openedFolderIds.filter(validFolderId))].slice(0,3) : [],
    categoryIds: Array.isArray(answer.categoryIds) ? [...new Set(answer.categoryIds.filter((id) => qualityById.get(answer.questionId.replace("DE-","QO-"))?.categories.some((category) => category.id.replace("QO-","DE-") === id)))].slice(0,2) : [],
  }));
  const opened: Record<string,string[]> = {};
  for (const [qid, values] of Object.entries(payload.openedFolderIdsByQuestion ?? {})) if (contract.questionIds.includes(qid) && Array.isArray(values)) opened[qid] = [...new Set(values.filter(validFolderId))].slice(0,3);
  for (const answer of answers) opened[answer.questionId] ??= answer.openedFolderIds;
  const index = Math.max(0, Math.min(4, payload.currentIndex ?? answers.length));
  return { answers, index, opened, selected: (payload.pendingSelectedCategoryIds ?? []).slice(0,2) };
}

export function Week10LossChase({ contract, sessionPin, studentId, existingDraft, existingSubmission, forceSubmit, onDraft, onSubmit }: LearningModuleProps & { contract: Week10StudentContract; sessionPin: string; studentId: string }) {
  const { locale } = useI18n(); const t = copy[locale];
  const restored = useMemo(() => restore((existingDraft?.payload ?? existingSubmission?.payload) as LossPayload | undefined, contract), [existingDraft?.payload, existingSubmission?.payload, contract]);
  const [index, setIndex] = useState(restored.index); const [openedByQuestion, setOpenedByQuestion] = useState(restored.opened); const [selected, setSelected] = useState(restored.selected);
  const [documents, setDocuments] = useState<Record<string,OpenReply>>({}); const [activeFolder, setActiveFolder] = useState<FolderId | null>(null);
  const [busy, setBusy] = useState(false); const [opening, setOpening] = useState(false); const [failed, setFailed] = useState(false); const [openFailed, setOpenFailed] = useState(false); const [sent, setSent] = useState(false); const [intro, setIntro] = useState(false); const [replay, setReplay] = useState(false);
  const state = useRef({ answers: restored.answers, index: restored.index, opened: restored.opened, selected: restored.selected }); const once = useRef(false);
  const questionIds = useMemo(() => contract.questionIds.slice(0,5), [contract.questionIds]); const questionId = questionIds[index] ?? ""; const scenario = qualityById.get(questionId.replace("DE-","QO-")); const goal = goalFor(questionId); const locked = Boolean(existingSubmission);
  const openedIds = openedByQuestion[questionId] ?? []; const docKey = activeFolder ? `${questionId}:${activeFolder}` : ""; const currentDocument = docKey ? documents[docKey] : undefined;
  const categoryRows = scenario?.categories.map((category) => ({ id: category.id.replace("QO-","DE-"), label: category.label })) ?? [];
  const make = useCallback((a: LossAnswer[], i: number, opened: Record<string,string[]>, pending: string[], reason = "draft"): ModuleSubmission => ({ payload: { gameId, selectedQuestionIds: questionIds, answers: a, currentIndex: i, openedFolderIdsByQuestion: opened, pendingSelectedCategoryIds: pending, completionReason: reason }, score: 0, stage: i + 1 }), [questionIds]);
  const persist = async (a: LossAnswer[], i: number, files: Record<string,string[]>, pending: string[]) => {
    if (!onDraft) throw new Error("Draft storage unavailable");
    await onDraft(make(a,i,files,pending)); state.current = { answers:a,index:i,opened:files,selected:pending };
    setIndex(i); setOpenedByQuestion(files); setSelected(pending);
  };
  const openFile = async (folderId: FolderId) => {
    if (!questionId || opening || busy || forceSubmit || locked) return;
    const fileKey = `${questionId}:${folderId}`;
    if (documents[fileKey]) { setActiveFolder(folderId); return; }
    setOpening(true); setOpenFailed(false);
    try {
      const { data, error } = await requireSupabase().rpc("week10_open_loss_chase_file_v4", { target_pin: sessionPin, target_student_id: studentId, target_question_id: questionId, target_folder_id: folderId });
      if (error) throw error;
      const reply = data as OpenReply | null;
      if (!reply || reply.questionId !== questionId || reply.folderId !== folderId || !Array.isArray(reply.rows)) throw new Error("Invalid file response");
      const next = { ...openedByQuestion, [questionId]: reply.openedFolderIds.filter(validFolderId).slice(0,3) };
      setOpenedByQuestion(next); state.current.opened = next;
      setDocuments((current) => ({ ...current, [fileKey]: reply })); setActiveFolder(folderId);
    } catch { setOpenFailed(true); }
    finally { setOpening(false); }
  };
  useEffect(() => {
    let active = true;
    const prior = restored.opened[questionId] ?? [];
    if (!questionId || !prior.length || locked) return () => { active = false; };
    void (async () => {
      for (const folder of prior) {
        if (!validFolderId(folder)) continue;
        try {
          const { data, error } = await requireSupabase().rpc("week10_open_loss_chase_file_v4", { target_pin: sessionPin, target_student_id: studentId, target_question_id: questionId, target_folder_id: folder });
          if (error) throw error;
          const reply = data as OpenReply | null;
          if (active && reply?.questionId === questionId && reply.folderId === folder) { setDocuments((current) => ({...current,[`${questionId}:${folder}`]:reply})); setActiveFolder((current) => current ?? folder); }
        } catch { if (active) setOpenFailed(true); }
      }
    })();
    return () => { active = false; };
  }, [questionId, restored.opened, sessionPin, studentId, locked]);
  const toggleCategory = async (categoryId: string) => {
    if (busy || opening || locked || forceSubmit || openedIds.length < 3) return;
    const next = selected.includes(categoryId) ? selected.filter((id) => id !== categoryId) : selected.length < 2 ? [...selected,categoryId] : selected;
    setBusy(true); setFailed(false);
    try { await persist(state.current.answers,state.current.index,state.current.opened,next); }
    catch { setFailed(true); }
    finally { setBusy(false); }
  };
  const confirm = async () => {
    if (!questionId || openedIds.length !== 3 || selected.length !== 2 || busy || opening || locked || forceSubmit) return;
    setBusy(true); setFailed(false);
    const answer: LossAnswer = { questionId, openedFolderIds:[...openedIds], categoryIds:[...selected] };
    const nextAnswers = [...state.current.answers.filter((item) => item.questionId !== questionId),answer];
    const nextIndex = index + 1;
    try {
      if (nextIndex < 5) { await persist(nextAnswers,nextIndex,state.current.opened,[]); setActiveFolder(null); }
      else {
        state.current = { ...state.current, answers:nextAnswers,selected };
        setSent(true); once.current = true;
        if (await onSubmit(make(nextAnswers,index,state.current.opened,selected,"completed")) === false) { once.current = false; setSent(false); setFailed(true); }
      }
    } catch { setFailed(true); }
    finally { setBusy(false); }
  };
  useEffect(() => {
    if (!forceSubmit || existingSubmission || once.current) return;
    once.current = true; setSent(true);
    void Promise.resolve(onSubmit(make(state.current.answers,state.current.index,state.current.opened,state.current.selected,"teacher-ended"))).then((ok) => { if (ok === false) { once.current = false; setSent(false); } }).catch(() => { once.current = false; setSent(false); });
  }, [forceSubmit,existingSubmission,onSubmit,make]);
  if (intro || replay) return <Week10V3Intro locale={locale} title={`${t.title} · ${locale === "tr" ? "Nasıl oynanır?" : "How to play"}`} lines={t.intro} mode="loss-chase" onDone={() => { setIntro(false); setReplay(false); }} />;
  if (locked || sent) return <section className={styles.shell} data-week10-game="loss-chase"><Sparkles /><h2>{forceSubmit ? t.ended : t.hidden}</h2>{existingSubmission && forceSubmit && <><strong>{t.score}: {existingSubmission.score}/100</strong>{((existingSubmission.payload as LossPayload).answers ?? []).map((answer) => { const item = qualityById.get(answer.questionId.replace("DE-","QO-")); return item ? <p key={answer.questionId}><b>{item.title[locale]}:</b> {t.result} {answer.categoryIds.map((id) => item.categories.find((category) => category.id.replace("QO-","DE-") === id)?.label[locale]).filter(Boolean).join(" + ")}</p> : null; })}</>}</section>;
  if (!scenario) return <section className={styles.shell} role="alert">{t.failed}</section>;
  const folders = folderNames[poolKey(questionId)];
  const totalLeft = Math.max(0,3-openedIds.length);
  return <section className={`${styles.shell} w10-loss`} data-week10-game="loss-chase" data-question-id={questionId}>
    <header className={styles.header}><span className={styles.brand}><Archive size={18}/>{t.title} · {index+1}/5</span><b>{openedIds.length}/3</b></header>
    <div className={styles.progress}>{questionIds.map((id,i)=><i key={id} className={i<index?styles.done:i===index?styles.active:""}/>)}</div>
    <div className="w10-loss-brief"><small>{scenario.title[locale]}</small><strong>{goal === "count" ? t.goalCount : t.goalLoss}</strong></div>
    <div className="w10-loss-workspace">
      <section className="w10-loss-folder-section" aria-label={t.openHint}>
        <div className="w10-loss-folder-grid">{folderIds.map((folder) => {
          const opened = openedIds.includes(folder); const disabled = opening || busy || forceSubmit || (!opened && totalLeft === 0);
          return <button key={folder} type="button" className={`w10-loss-folder ${opened ? "opened" : ""}`} aria-pressed={activeFolder===folder} disabled={disabled} onClick={() => void openFile(folder)}>
            {opened ? <FolderOpen size={21}/> : <Folder size={21}/>}<span><b>{folders[folder][locale]}</b><small>{opened ? t.opened : t.unopened}</small></span>{opened && <Check size={15} className="w10-loss-folder-check"/>}
          </button>;
        })}</div>
        <small className="w10-loss-rights"><span className="w10-loss-rights-pips" aria-hidden="true">{folderIds.slice(0,3).map((id) => <i key={id} className={openedIds.includes(id) ? "used" : ""} />)}</span>{totalLeft} {t.rights}</small>
      </section>
      <section className="w10-loss-document" data-folder={currentDocument?.folderId ?? "none"} aria-live="polite" aria-label={t.document}>
        {currentDocument ? <>
          <header><FileText size={16}/><b>{folders[currentDocument.folderId as FolderId][locale]}</b></header>
          <div className="w10-loss-table-head"><span>{t.problem}</span><span>{t.incidents}</span><span>{t.unitLoss}</span></div>
          <div className="w10-loss-rows">{currentDocument.rows.map((row) => {
            const category = categoryRows.find((item) => item.id === row.categoryId);
            return <div className="w10-loss-row" key={row.categoryId}><b>{category?.label[locale] ?? row.categoryId}</b><span>{row.count}</span><span>{row.unitLoss} TL</span></div>;
          })}</div>
          <small>{goal === "loss" ? (locale === "tr" ? "Kayıp toplamı = olay × olay başı kayıp" : "Total loss = incidents × loss per event") : (locale === "tr" ? "Bu hedefte olay sayısını karşılaştır." : "Compare incident counts for this goal.")}</small>
        </> : <div className="w10-loss-document-empty"><FileText size={24}/><span>{t.noDocument}</span></div>}
      </section>
    </div>
    <div className="w10-loss-decisions"><div><b>{t.choose}</b><small>{t.chooseHint}</small></div><div className="w10-loss-category-grid">{categoryRows.map((category) => { const active=selected.includes(category.id); return <button key={category.id} type="button" aria-pressed={active} disabled={opening||busy||locked||forceSubmit||openedIds.length<3} className={active?"selected":""} onClick={()=>void toggleCategory(category.id)}><span>{active?"✓":"＋"}</span>{category.label[locale]}</button>; })}</div></div>
    <div className={styles.footer}><span>{selected.length}/2 {t.selected}</span><button type="button" disabled={openedIds.length!==3||selected.length!==2||opening||busy||failed||forceSubmit} onClick={()=>void confirm()}>{index===4?t.finish:t.next}<Check size={17}/></button></div>
    <button type="button" className="w10-v3-replay" onClick={()=>setReplay(true)}>{t.replay}</button>
    {opening&&<p className={styles.status} role="status">{t.saved}</p>}{busy&&<p className={styles.status} role="status">{t.saved}</p>}{openFailed&&<p className={styles.error} role="alert">{t.openFailed}<button type="button" onClick={()=>activeFolder&&void openFile(activeFolder)}><RotateCcw size={15}/>{t.retry}</button></p>}{failed&&<p className={styles.error} role="alert">{t.failed}<button type="button" onClick={()=>void persist(state.current.answers,state.current.index,state.current.opened,state.current.selected).then(()=>setFailed(false)).catch(()=>setFailed(true))}><RotateCcw size={15}/>{t.retry}</button></p>}
  </section>;
}
