"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nContext";
import type { LearningModuleProps, ModuleSubmission } from "@/types";
import type { Week10StudentContract } from "@/lib/session";
import { huntById, type HuntObject } from "./week10HuntDominoContent";
import type { HuntAnswer } from "./week10ReplacementEngine";
import { deterministicOrder } from "./week10Engine";
import { Week10V3Intro } from "./Week10V3Intro";
import styles from "./week10Replacement.module.css";

type Payload = { gameId?: string; selectedQuestionIds?: string[]; answers?: HuntAnswer[]; currentIndex?: number };
const gameId = "week-10-error-hunt-v3";
const copy = {
  tr: {
    title: "HATA AVI", normal: "NORMAL SİSTEM", faulty: "SORUNLU SİSTEM",
    prompt: "İki sistemi karşılaştır. Sorunla ilişkili üç noktayı görsellerin üzerinde seç.",
    selected: "nokta seçildi", selectedOne: "Seçili nokta", normalState: "Normal sistem", faultyState: "Sorunlu sistem",
    send: "Bu vakayı kaydet", next: "Sonraki vaka", finish: "Turu bitir", saving: "Cevap kaydediliyor…",
    failed: "Kaydedilemedi; yeniden dene.", retry: "Yeniden dene", hidden: "Sonuçlar öğretmen turu bitirince açılır.",
    ended: "Öğretmen turu bitirdi", score: "Puan", intro: ["Normal ve sorunlu sistem görsellerini karşılaştır.", "Sorunla bağlantılı üç noktaya dokun.", "Seçimlerini kaydet ve sonraki vakaya geç."] as [string,string,string],
    replay: "10 saniyelik anlatımı izle", hotspot: (n: number, label: string) => `Nokta ${n}: ${label}`,
  },
  en: {
    title: "ERROR HUNT", normal: "NORMAL SYSTEM", faulty: "FAULTY SYSTEM",
    prompt: "Compare both systems. Tap three points in the images that relate to the problem.",
    selected: "points selected", selectedOne: "Selected point", normalState: "Normal system", faultyState: "Faulty system",
    send: "Save this case", next: "Next case", finish: "Finish round", saving: "Saving answer…",
    failed: "Could not save; try again.", retry: "Retry", hidden: "Results open when your teacher ends the round.",
    ended: "Your teacher ended the round", score: "Score", intro: ["Compare the normal and faulty system images.", "Tap three points related to the problem.", "Save your choices and move on."] as [string,string,string],
    replay: "Replay the 10-second guide", hotspot: (n: number, label: string) => `Point ${n}: ${label}`,
  },
} as const;

const centers = [
  { x: "16.67%", y: "37.5%" }, { x: "50%", y: "37.5%" }, { x: "83.33%", y: "37.5%" },
  { x: "16.67%", y: "75%" }, { x: "50%", y: "75%" }, { x: "83.33%", y: "75%" },
];

function SystemScene({ faulty, objects, selectedIds, labels, locale, onSelect, disabled }: {
  faulty: boolean; objects: HuntObject[]; selectedIds: string[]; labels: (typeof copy)[keyof typeof copy]; locale: "tr" | "en";
  onSelect: (id: string) => void; disabled: boolean;
}) {
  const title = faulty ? labels.faulty : labels.normal;
  return <figure className={`w10-hunt-scene ${faulty ? "faulty" : "normal"}`} aria-label={title}>
    <figcaption>{title}</figcaption>
    <div className="w10-hunt-scene-art">
      <svg viewBox="0 0 300 220" role="img" aria-label={title} preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id={faulty ? "w10-fault-bg" : "w10-normal-bg"} x2="0" y2="1">
            <stop offset="0" stopColor={faulty ? "#fff5ed" : "#eff8f2"}/><stop offset="1" stopColor="#ffffff"/>
          </linearGradient>
        </defs>
        <rect x="3" y="3" width="294" height="214" rx="16" fill={`url(#${faulty ? "w10-fault-bg" : "w10-normal-bg"})`} stroke={faulty ? "#e4c9b6" : "#c7ddd0"} strokeWidth="2"/>
        <path d="M50 82H150H250M50 164H150H250M50 82V164M150 82V164M250 82V164" stroke={faulty ? "#c9b5a7" : "#a9cbb6"} strokeWidth="5" strokeLinecap="round" strokeDasharray="4 6"/>
        {[50,150,250].map((x, col) => [82,164].map((y, row) => {
          const i = row * 3 + col;
          const accent = faulty && i < 3;
          const base = faulty && i === 3 ? "#fffdf9" : faulty && i === 4 ? "#f6eee4" : "#ffffff";
          return <g key={i} transform={`translate(${x} ${y})`}>
            <rect x="-31" y="-24" width="62" height="48" rx="10" fill={base} stroke={accent ? "#cc664d" : "#729b83"} strokeWidth={accent ? "3" : "2"}/>
            {i === 0 && <g>
              <rect x="-16" y="-11" width="23" height="22" rx="3" fill="#dcebe1" stroke="#5a806a" strokeWidth="2"/>
              <path d="M-12 -4h15M-12 1h15M-12 6h9" stroke="#668773" strokeWidth="2"/>
              <circle cx="16" cy="-10" r="3" fill={accent ? "#cf583f" : "#57a176"}/><circle cx="22" cy="-10" r="3" fill={accent ? "#cf583f" : "#57a176"}/>
              <path d="M13 13h17" stroke="#749783" strokeWidth="3"/>
            </g>}
            {i === 1 && <g>
              <circle r="15" fill="#f4f8f4" stroke="#6e927a" strokeWidth="3"/><path d="M0 0L10 -8" stroke={accent ? "#cf583f" : "#378663"} strokeWidth="3" strokeLinecap="round"/><circle r="3" fill="#365f4b"/>
              <path d="M-18 17h36" stroke="#a8beb0" strokeWidth="2"/>
            </g>}
            {i === 2 && <g>
              <rect x="-15" y="-17" width="28" height="35" rx="3" fill="#f8fbf8" stroke="#648b72" strokeWidth="2"/>
              <path d="M-9 -8h16M-9 -1h16M-9 6h10" stroke="#8cae95" strokeWidth="2"/>
              <circle cx="15" cy="11" r="7" fill={accent ? "#fde4d7" : "#e2f2e6"} stroke={accent ? "#c4583e" : "#4d9567"} strokeWidth="2"/>
              <path d={accent ? "M15 7v5m0 3v.5" : "M12 11l2 2 4-5"} stroke={accent ? "#b74e37" : "#367b54"} strokeWidth="2" strokeLinecap="round"/>
            </g>}
            {i === 3 && <g>
              <circle r="16" fill="#fff" stroke="#72927c" strokeWidth="3"/><path d="M0 0V-10M0 0L9 5" stroke="#375c48" strokeWidth="2.5" strokeLinecap="round"/>
              <text x="0" y="27" textAnchor="middle" fontSize="6" fill="#5b7461">{faulty ? "10:18" : "10:15"}</text>
            </g>}
            {i === 4 && <g>
              <rect x="-18" y="-13" width="36" height="26" rx="2" fill="#eef4ef" stroke={faulty ? "#d9aa79" : "#486958"} strokeWidth="4"/>
              <path d="M-10 -5h20M-10 1h16M-10 7h12" stroke="#7fa08a" strokeWidth="2"/>
            </g>}
            {i === 5 && <g>
              <path d="M-19 -16v33M19 -16v33M-19 -5h38M-19 6h38M-19 17h38" stroke="#63866f" strokeWidth="2"/>
              <rect x="-15" y="-13" width="9" height="6" rx="1" fill="#86b69a"/><rect x="-3" y="-13" width="9" height="6" rx="1" fill="#b8d3bf"/>
              <rect x="7" y="-2" width="9" height="6" rx="1" fill="#86b69a"/><rect x="-15" y="8" width="9" height="6" rx="1" fill="#b8d3bf"/>
              {faulty && <rect x="-3" y="8" width="9" height="6" rx="1" fill="#e3b38b"/>}
            </g>}
          </g>;
        }))}
      </svg>
      <div className="w10-hunt-hotspots">
        {objects.map((object, index) => <button key={object.id} type="button" disabled={disabled} aria-label={labels.hotspot(index + 1, object.label[locale])} aria-pressed={selectedIds.includes(object.id)} className={selectedIds.includes(object.id) ? "chosen" : ""} style={{ left: centers[index]?.x, top: centers[index]?.y }} onClick={() => onSelect(object.id)}>{selectedIds.includes(object.id) ? selectedIds.indexOf(object.id) + 1 : index + 1}</button>)}
      </div>
    </div>
  </figure>;
}

function restore(payload: Payload | undefined, contract: Week10StudentContract) {
  if (payload?.gameId !== gameId || payload.selectedQuestionIds?.join("|") !== contract.questionIds.join("|")) return { answers: [] as HuntAnswer[], index: 0 };
  const answers = (payload.answers ?? []).filter((answer) => huntById.has(answer.questionId) && contract.questionIds.includes(answer.questionId)).map((answer) => ({ questionId: answer.questionId, selectedObjectIds: answer.selectedObjectIds.filter((id) => huntById.get(answer.questionId)?.objects.some((object) => object.id === id)).slice(0, 3) }));
  return { answers, index: Math.max(0, Math.min(4, payload.currentIndex ?? answers.length)) };
}

export function Week10ProblemFunnel({ contract, existingDraft, existingSubmission, forceSubmit, onDraft, onSubmit }: LearningModuleProps & { contract: Week10StudentContract }) {
  const { locale } = useI18n(); const t = copy[locale];
  const restored = useMemo(() => restore((existingDraft?.payload ?? existingSubmission?.payload) as Payload | undefined, contract), [existingDraft?.payload, existingSubmission?.payload, contract]);
  const [answers, setAnswers] = useState(restored.answers); const [index, setIndex] = useState(restored.index);
  const [selected, setSelected] = useState(restored.answers.find((a) => a.questionId === contract.questionIds[restored.index])?.selectedObjectIds ?? []);
  const [busy, setBusy] = useState(false); const [failed, setFailed] = useState(false); const [sent, setSent] = useState(false); const [intro, setIntro] = useState(false); const [replay, setReplay] = useState(false);
  const state = useRef({ answers: restored.answers, index: restored.index, selected }); const once = useRef(false);
  const ids = useMemo(() => contract.questionIds.slice(0, 5), [contract.questionIds]); const scenario = huntById.get(ids[index] ?? ""); const frozen = Boolean(existingSubmission);
  useEffect(() => { state.current = { answers, index, selected }; }, [answers, index, selected]);
  const make = useCallback((a: HuntAnswer[], i: number, reason = "draft"): ModuleSubmission => ({ payload: { gameId, selectedQuestionIds: ids, answers: a, currentIndex: i, completionReason: reason }, score: 0, stage: i + 1 }), [ids]);
  const save = async (a: HuntAnswer[], i: number, chosen: string[]) => { if (!onDraft) throw Error("Draft unavailable"); await onDraft(make(a, i)); setAnswers(a); setIndex(i); setSelected(chosen); state.current = { answers: a, index: i, selected: chosen }; };
  const toggle = async (id: string) => {
    if (busy || frozen || forceSubmit) return;
    const current = state.current.selected; const next = current.includes(id) ? current.filter((x) => x !== id) : current.length >= 3 ? current : [...current, id];
    setBusy(true); setFailed(false); try { await save(state.current.answers, state.current.index, next); } catch { setFailed(true); } finally { setBusy(false); }
  };
  const confirm = async () => {
    if (!scenario || selected.length !== 3 || busy || frozen || forceSubmit) return;
    setBusy(true); setFailed(false);
    try {
      const answer = { questionId: scenario.id, selectedObjectIds: [...selected] }; const next = [...state.current.answers.filter((a) => a.questionId !== scenario.id), answer];
      if (index < 4) { await onDraft?.(make(next, index + 1)); state.current = { answers: next, index: index + 1, selected: [] }; setAnswers(next); setIndex(index + 1); setSelected([]); }
      else { const final = make(next, index + 1, "completed"); once.current = true; setSent(true); if (await onSubmit(final) === false) { once.current = false; setSent(false); setFailed(true); } }
    } catch { setFailed(true); } finally { setBusy(false); }
  };
  useEffect(() => { if (!forceSubmit || existingSubmission || once.current) return; once.current = true; setSent(true); void Promise.resolve(onSubmit(make(state.current.answers, state.current.index, "teacher-ended"))).then((ok) => { if (ok === false) { once.current = false; setSent(false); } }).catch(() => { once.current = false; setSent(false); }); }, [forceSubmit, existingSubmission, onSubmit, make]);
  if (intro || replay) return <Week10V3Intro locale={locale} title={t.title} lines={t.intro} mode="hunt" onDone={() => { setIntro(false); setReplay(false); }} />;
  if (frozen || sent) return <section className={styles.shell} data-week10-game="error-hunt"><h2>{forceSubmit ? t.ended : t.hidden}</h2>{existingSubmission && forceSubmit && <><strong>{t.score}: {existingSubmission.score}/100</strong><p>{t.prompt}</p></>}</section>;
  if (!scenario) return <section className={styles.shell} role="alert">{t.failed}</section>;
  const visibleObjects = deterministicOrder(scenario.objects, `${contract.runNumber}:${scenario.id}`);
  const focused = scenario.objects.find((object) => selected.includes(object.id));
  return <section className={`${styles.shell} w10-hunt`} data-week10-game="error-hunt">
    <header className={styles.header}><span className={styles.brand}>🕵️ {t.title}</span><b>{index + 1}/5</b></header>
    <div className={styles.progress}>{ids.map((id, i) => <i key={id} className={i < index ? styles.done : i === index ? styles.active : ""} />)}</div>
    <div className={styles.hero}><small>{scenario.title[locale]}</small><h1>{scenario.problem[locale]}</h1><p>{t.prompt}</p></div>
    <div className="w10-hunt-scenes">
      <SystemScene faulty={false} objects={visibleObjects} selectedIds={selected} labels={t} locale={locale} onSelect={(id) => void toggle(id)} disabled={busy || forceSubmit || frozen} />
      <SystemScene faulty objects={visibleObjects} selectedIds={selected} labels={t} locale={locale} onSelect={(id) => void toggle(id)} disabled={busy || forceSubmit || frozen} />
    </div>
    {focused && <div className="w10-hunt-focus" aria-live="polite"><b>{t.selectedOne}: {focused.label[locale]}</b><div><span><small>{t.normalState}</small>{focused.normalState[locale]}</span><span><small>{t.faultyState}</small>{focused.faultyState[locale]}</span></div></div>}
    <div className={styles.footer}><span>{selected.length}/3 {t.selected}</span><button type="button" disabled={selected.length !== 3 || busy || failed || forceSubmit} onClick={() => void confirm()}>{index === 4 ? t.finish : t.next}<Check size={18} /></button></div>
    <button type="button" className="w10-v3-replay" onClick={() => setReplay(true)}>{t.replay}</button>
    {busy && <p role="status" className={styles.status}>{t.saving}</p>}{failed && <div className={styles.error} role="alert">{t.failed}<button type="button" onClick={() => void save(state.current.answers, state.current.index, state.current.selected).then(() => setFailed(false)).catch(() => setFailed(true))}><RotateCcw size={15} />{t.retry}</button></div>}
  </section>;
}
