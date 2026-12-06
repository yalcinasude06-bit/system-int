"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import Image from "next/image";
import { useI18n } from "@/lib/i18n/I18nContext";
import type { LearningModuleProps, ModuleSubmission } from "@/types";
import type { Week10StudentContract } from "@/lib/session";
import { huntById, type HuntObject } from "./week10HuntDominoContent";
import type { HuntAnswer } from "./week10ReplacementEngine";
import { Week10V3Intro } from "./Week10V3Intro";
import styles from "./week10Replacement.module.css";

type Payload = { gameId?: string; selectedQuestionIds?: string[]; answers?: HuntAnswer[]; currentIndex?: number };
const gameId = "week-10-error-hunt-v3";
const copy = {
  tr: {
    title: "HATA AVI", normal: "Normal", faulty: "Sorunlu",
    prompt: "İki görseli karşılaştır; sorunlu sistemde sorunla ilişkili üç noktaya dokun.",
    selected: "nokta seçildi", selectedOne: "Seçili nokta", normalState: "Normal sistem", faultyState: "Sorunlu sistem",
    send: "Bu vakayı kaydet", next: "Sonraki vaka", finish: "Turu bitir", saving: "Cevap kaydediliyor…",
    failed: "Kaydedilemedi; yeniden dene.", retry: "Yeniden dene", hidden: "Sonuçlar öğretmen turu bitirince açılır.",
    ended: "Öğretmen turu bitirdi", score: "Puan", intro: ["Normal ve sorunlu sistem görsellerini karşılaştır.", "Sorunla bağlantılı üç noktaya dokun.", "Seçimlerini kaydet ve sonraki vakaya geç."] as [string,string,string],
    replay: "10 saniyelik anlatımı izle", hotspot: (n: number, label: string) => `Nokta ${n}: ${label}`,
  },
  en: {
    title: "ERROR HUNT", normal: "Normal", faulty: "Faulty",
    prompt: "Compare both images; tap three problem-related points on the faulty system.",
    selected: "points selected", selectedOne: "Selected point", normalState: "Normal system", faultyState: "Faulty system",
    send: "Save this case", next: "Next case", finish: "Finish round", saving: "Saving answer…",
    failed: "Could not save; try again.", retry: "Retry", hidden: "Results open when your teacher ends the round.",
    ended: "Your teacher ended the round", score: "Score", intro: ["Compare the normal and faulty system images.", "Tap three points related to the problem.", "Save your choices and move on."] as [string,string,string],
    replay: "Replay the 10-second guide", hotspot: (n: number, label: string) => `Point ${n}: ${label}`,
  },
} as const;

const centers = [
  { x: "17%", y: "25%" }, { x: "50%", y: "27%" }, { x: "82%", y: "29%" },
  { x: "14%", y: "73%" }, { x: "58%", y: "70%" }, { x: "84%", y: "82%" },
];

function SystemScene({ faulty, objects, selectedIds, labels, locale, onSelect, disabled }: {
  faulty: boolean; objects: HuntObject[]; selectedIds: string[]; labels: (typeof copy)[keyof typeof copy]; locale: "tr" | "en";
  onSelect: (id: string) => void; disabled: boolean;
}) {
  const title = faulty ? labels.faulty : labels.normal;
  const alt = faulty
    ? (locale === "tr" ? "Fanı durmuş, sıcaklık göstergesi yüksek bölgede ve üretim ekranında uyarı bulunan üretim hattı." : "Production line with a stopped fan, a high temperature reading, and an alert on the production display.")
    : (locale === "tr" ? "Fanı çalışan, sıcaklığı normal ve üretim ekranı olağan görünen üretim hattı." : "Production line with a running fan, normal temperature, and a clear production display.");
  return <figure className={`w10-hunt-scene ${faulty ? "faulty" : "normal"}`} aria-label={title}>
    <figcaption>{title}</figcaption>
    <div className="w10-hunt-scene-art">
      <Image fill src={faulty ? "/week10/hata-avi/production-line-faulty.jpg" : "/week10/hata-avi/production-line-normal.jpg"} sizes="(max-width: 650px) 50vw, 460px" alt={alt} className="w10-hunt-image" />
      {!faulty && <div className="w10-hunt-hotspots" aria-hidden="true">{objects.filter((object) => selectedIds.includes(object.id)).map((object) => { const index = objects.findIndex((item) => item.id === object.id); return <span key={object.id} className="ghost" style={{ left: centers[index]?.x, top: centers[index]?.y }}>{index + 1}</span>; })}</div>}
      {faulty && <div className="w10-hunt-hotspots">{objects.map((object, index) => <button key={object.id} type="button" disabled={disabled} aria-label={labels.hotspot(index + 1, object.label[locale])} aria-pressed={selectedIds.includes(object.id)} className={selectedIds.includes(object.id) ? "chosen" : ""} style={{ left: centers[index]?.x, top: centers[index]?.y }} onClick={() => onSelect(object.id)}>{selectedIds.includes(object.id) ? selectedIds.indexOf(object.id) + 1 : index + 1}</button>)}</div>}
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
  const visibleObjects = scenario.objects;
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
