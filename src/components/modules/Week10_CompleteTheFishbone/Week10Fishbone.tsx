"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { DragEvent } from "react";
import { useReducedMotion } from "framer-motion";
import { Check, RotateCcw, Sparkles, Undo2 } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nContext";
import type { LearningModuleProps, ModuleSubmission } from "@/types";
import type { Week10StudentContract } from "@/lib/session";
import { fishboneGroups, fishbonePools, type FishboneScenario } from "./week10Content";
import { setFishbonePlacement, validFishbonePlacements, type FishboneAnswer, type FishbonePlacement } from "./week10Engine";
import styles from "./week10Games.module.css";

type DraftPayload = {
  gameId?: unknown;
  selectedQuestionIds?: unknown;
  answers?: unknown;
  currentIndex?: unknown;
  currentPlacements?: unknown;
};

const gameId = "week-10-fishbone-complete-v1";
const copy = {
  tr: { title: "HAFTA 10 · MODÜL 1", event: "OLAY", problem: "SONUÇ / PROBLEM", instruction: "Neden kartını seç, ardından uygun kılçık dalına dokun. Kartı başka dala taşıyabilir veya kaldırabilirsin.", select: "Seç", assigned: "Yerleşen neden", remove: "Kartı kaldır", next: "Bu senaryoyu kaydet ve devam et", finish: "Beş senaryoyu bitir", progress: "Senaryo", saved: "İlerlemen kaydediliyor…", retry: "Tekrar kaydet", saveError: "Kaydetme başarısız. İlerlemen güvenle kaydedilmeden devam etme.", complete: "Beş senaryo tamamlandı", partial: "Öğretmenin turu bitirdi", result: "Tur puanı", locked: "Bu tur tamamlandı. Sonuçlar öğretmen tarafından açılır.", reveal: "Öğretmen sonuçları açtı", correct: "Doğru grup", yourAnswer: "Senin cevabın", keyMissing: "Sonuç anahtarı henüz yüklenmedi." },
  en: { title: "WEEK 10 · MODULE 1", event: "EVENT", problem: "OUTCOME / PROBLEM", instruction: "Choose a cause card, then tap the matching fishbone branch. You can move a card to another branch or remove it.", select: "Choose", assigned: "Placed causes", remove: "Remove card", next: "Save this scenario and continue", finish: "Finish all five scenarios", progress: "Scenario", saved: "Saving your progress…", retry: "Save again", saveError: "Saving failed. Do not continue until your progress is safely saved.", complete: "All five scenarios are complete", partial: "Your teacher ended the round", result: "Round score", locked: "This round is complete. The teacher will reveal results.", reveal: "The teacher revealed results", correct: "Correct group", yourAnswer: "Your answer", keyMissing: "The result key has not loaded yet." },
} as const;

function findScenario(id: string) {
  return fishbonePools.flatMap((pool) => pool.scenarios).find((scenario) => scenario.id === id) ?? null;
}

function restore(payload: DraftPayload | undefined, contract: Week10StudentContract) {
  if (payload?.gameId !== gameId || !Array.isArray(payload.selectedQuestionIds) || payload.selectedQuestionIds.join("|") !== contract.questionIds.join("|")) return { answers: [] as FishboneAnswer[], index: 0, placements: {} as FishbonePlacement };
  const answers: FishboneAnswer[] = [];
  if (Array.isArray(payload.answers)) for (const value of payload.answers) {
    if (!value || typeof value !== "object") break;
    const candidate = value as { questionId?: unknown; placements?: unknown };
    const scenario = typeof candidate.questionId === "string" ? findScenario(candidate.questionId) : null;
    if (!scenario || !contract.questionIds.includes(scenario.id)) break;
    answers.push({ questionId: scenario.id, placements: validFishbonePlacements(scenario, candidate.placements, fishboneGroups.map((group) => group.id)) });
  }
  const index = Math.max(0, Math.min(4, Number.isInteger(payload.currentIndex) ? Number(payload.currentIndex) : answers.length));
  const scenario = findScenario(contract.questionIds[index] ?? "");
  const placements = scenario ? validFishbonePlacements(scenario, payload.currentPlacements, fishboneGroups.map((group) => group.id)) : {};
  return { answers, index, placements };
}

function payloadFor(contract: Week10StudentContract, answers: FishboneAnswer[], index: number, placements: FishbonePlacement, completionReason: "draft" | "completed" | "teacher-ended") {
  const rows = [...answers];
  const questionId = contract.questionIds[index];
  if (questionId && Object.keys(placements).length) {
    const at = rows.findIndex((row) => row.questionId === questionId);
    const current = { questionId, placements: { ...placements } };
    if (at >= 0) rows[at] = current; else rows.push(current);
  }
  return { payload: { gameId, selectedQuestionIds: contract.questionIds, answers: rows, currentIndex: index, currentPlacements: placements, completionReason }, score: 0, stage: index + 1 } satisfies ModuleSubmission;
}

function FishboneDiagram({ locale, scenario, placements, selectedCauseId, disabled, onPlace, onRemove, onSelectCause, onDragStart, onDragEnd }: {
  locale: "tr" | "en";
  scenario: FishboneScenario;
  placements: FishbonePlacement;
  selectedCauseId: string | null;
  disabled: boolean;
  onPlace: (causeId: string, groupId: string) => void;
  onRemove: (causeId: string) => void;
  onSelectCause: (causeId: string) => void;
  onDragStart: (event: DragEvent<HTMLLIElement>, causeId: string) => void;
  onDragEnd: () => void;
}) {
  const reduce = useReducedMotion();
  const topCount = Math.ceil(fishboneGroups.length / 2);
  const branchPoints = fishboneGroups.map((_, index) => {
    const isTop = index < topCount;
    const position = isTop ? index : index - topCount;
    const countOnSide = isTop ? topCount : fishboneGroups.length - topCount;
    return { x: 170 + ((position + 1) * 430) / (countOnSide + 1), y: isTop ? 70 : 330 };
  });
  const text = copy[locale];
  const branchName = locale === "tr" ? "dalına dokunarak yerleştir" : "tap this branch to place";
  const emptyLabel = locale === "tr" ? "Neden bekliyor" : "Waiting for a cause";
  return <div className={styles.fishboneBoard} role="group" aria-label={`${scenario.problem[locale]} · ${locale === "tr" ? "Balık kılçığı neden diyagramı" : "Fishbone cause diagram"}`}>
    <svg className={styles.fishboneDiagram} viewBox="0 0 760 400" aria-hidden="true" focusable="false">
      <path d="M92 200H635" className={styles.spine} />
      {branchPoints.map((point) => <path key={`${point.x}-${point.y}`} d={`M${point.x} 200L${point.x + 72} ${point.y}`} className={styles.branchBone} />)}
      <path d="M635 166Q710 166 724 200Q710 234 635 234Z" className={styles.fishHead} />
      <circle cx="680" cy="188" r="4" className={styles.fishEye} />
      <path d="M85 180Q54 200 85 220" className={styles.fishTail} />
      {!reduce && selectedCauseId && <circle cx="92" cy="200" r="10" className={styles.selectedPulse} />}
    </svg>
    <div className={styles.fishboneBranches} style={{ gridTemplateColumns: `repeat(${topCount}, minmax(0, 1fr))` }}>
      {fishboneGroups.map((group, index) => {
        const isTop = index < topCount;
        const gridColumn = isTop ? index + 1 : index - topCount + 1;
        const assigned = scenario.causes.filter((cause) => placements[cause.id] === group.id);
        return <section key={group.id} data-branch-id={group.id} className={`${styles.fishboneBranchCard} ${selectedCauseId ? styles.branchReady : ""}`} style={{ gridColumn, gridRow: isTop ? 1 : 2 }} onDragOver={(event) => { if (!disabled) event.preventDefault(); }} onDrop={(event) => { event.preventDefault(); const causeId = event.dataTransfer.getData("text/plain") || undefined; if (causeId) onPlace(causeId, group.id); }} aria-label={`${group.name[locale]}, ${assigned.length} ${text.assigned}`}>
          <button type="button" data-branch-target className={styles.branchTarget} disabled={disabled || !selectedCauseId} onClick={() => selectedCauseId && onPlace(selectedCauseId, group.id)} aria-label={`${group.name[locale]} · ${assigned.length} ${text.assigned}${selectedCauseId ? ` · ${text.select}` : ""}`}>
            <span>{group.name[locale]}</span><b>{assigned.length}</b>
          </button>
          {assigned.length > 0 ? <ul className={styles.branchCauses}>
            {assigned.map((cause) => <li key={cause.id} data-placed-cause={cause.id} className={`${styles.branchCause} ${selectedCauseId === cause.id ? styles.selectedCard : ""}`} draggable={!disabled} onDragStart={(event) => onDragStart(event, cause.id)} onDragEnd={onDragEnd}>
              <button type="button" className={styles.branchCauseText} disabled={disabled} onClick={() => onSelectCause(cause.id)} aria-pressed={selectedCauseId === cause.id}>{cause.text[locale]}</button>
              <button type="button" className={styles.branchRemove} aria-label={`${text.remove}: ${cause.text[locale]}`} disabled={disabled} onClick={() => onRemove(cause.id)}><Undo2 size={16} /></button>
            </li>)}
          </ul> : <p className={styles.emptyBranch}>{selectedCauseId ? branchName : emptyLabel}</p>}
        </section>;
      })}
    </div>
  </div>;
}

export function Week10Fishbone({ contract, existingDraft, existingSubmission, forceSubmit, onDraft, onSubmit }: LearningModuleProps & { contract: Week10StudentContract }) {
  const { locale } = useI18n();
  const text = copy[locale];
  const restored = useMemo(() => restore((existingDraft?.payload ?? existingSubmission?.payload) as DraftPayload | undefined, contract), [existingDraft?.payload, existingSubmission?.payload, contract]);
  const [answers, setAnswers] = useState(restored.answers);
  const [index, setIndex] = useState(restored.index);
  const [placements, setPlacements] = useState<FishbonePlacement>(restored.placements);
  const [selectedCauseId, setSelectedCauseId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const refs = useRef({ answers: restored.answers, index: restored.index, placements: restored.placements });
  const submitRef = useRef(false);
  const dragCause = useRef<string | null>(null);
  const questionIds = contract.questionIds.slice(0, 5);
  const scenario = findScenario(questionIds[index] ?? "") ?? findScenario(questionIds[0] ?? "");
  const locked = Boolean(existingSubmission);

  const save = useCallback(async (nextAnswers: FishboneAnswer[], nextIndex: number, nextPlacements: FishbonePlacement, reason: "draft" | "completed" | "teacher-ended" = "draft") => {
    const submission = payloadFor(contract, nextAnswers, nextIndex, nextPlacements, reason);
    refs.current = { answers: nextAnswers, index: nextIndex, placements: nextPlacements };
    setAnswers(nextAnswers); setIndex(nextIndex); setPlacements(nextPlacements);
    if (!onDraft) throw new Error("Draft saving unavailable");
    await onDraft(submission);
    return submission;
  }, [contract, onDraft]);

  const place = async (causeId: string, groupId: string) => {
    if (!scenario || locked || forceSubmit || busy) return;
    setBusy(true); setFailed(false);
    const next = setFishbonePlacement(refs.current.placements, causeId, groupId);
    try { await save(refs.current.answers, refs.current.index, next); setSelectedCauseId(null); }
    catch { setFailed(true); }
    finally { setBusy(false); }
  };

  const remove = async (causeId: string) => {
    if (!scenario || locked || forceSubmit || busy) return;
    setBusy(true); setFailed(false);
    const next = setFishbonePlacement(refs.current.placements, causeId, null);
    try { await save(refs.current.answers, refs.current.index, next); }
    catch { setFailed(true); }
    finally { setBusy(false); }
  };

  const advance = async () => {
    if (!scenario || locked || busy || Object.keys(refs.current.placements).length !== scenario.causes.length) return;
    setBusy(true); setFailed(false);
    try {
      const nextAnswer = { questionId: scenario.id, placements: { ...refs.current.placements } };
      const nextAnswers = [...refs.current.answers.filter((answer) => answer.questionId !== scenario.id), nextAnswer];
      const nextIndex = refs.current.index + 1;
      if (nextIndex >= questionIds.length) {
        const submission = await save(nextAnswers, refs.current.index, refs.current.placements, "completed");
        submitRef.current = true; setSubmitted(true);
        const accepted = await onSubmit(submission);
        if (accepted === false) { submitRef.current = false; setSubmitted(false); setFailed(true); }
      } else {
        await save(nextAnswers, nextIndex, {});
        setSelectedCauseId(null);
      }
    } catch { setFailed(true); }
    finally { setBusy(false); }
  };

  useEffect(() => {
    if (!forceSubmit || existingSubmission || submitRef.current) return;
    submitRef.current = true; setSubmitted(true);
    const state = refs.current;
    const submission = payloadFor(contract, state.answers, state.index, state.placements, "teacher-ended");
    void Promise.resolve(onSubmit(submission)).then((accepted) => { if (accepted === false) { submitRef.current = false; setSubmitted(false); } }).catch(() => { submitRef.current = false; setSubmitted(false); });
  }, [contract, existingSubmission, forceSubmit, onSubmit]);

  const placementsForResult = (existingSubmission?.payload as DraftPayload | undefined)?.answers;
  if (locked || submitted) {
    const resultAnswers = Array.isArray(placementsForResult) ? placementsForResult as FishboneAnswer[] : answers;
    const revealed = Boolean(forceSubmit && contract.correctGroups);
    return <section className={`${styles.shell} ${styles.resultShell}`} data-week10-game="fishbone">
      <Sparkles size={34} aria-hidden="true" /><h2>{revealed ? text.reveal : submitted ? text.saved : text.locked}</h2>
      {revealed && existingSubmission && <><strong>{text.result}: {existingSubmission.score}/100</strong><div className={styles.resultList}>{resultAnswers.map((answer) => <article key={answer.questionId}><b>{findScenario(answer.questionId)?.title[locale] ?? answer.questionId}</b>{Object.entries(answer.placements).map(([causeId, groupId]) => { const group = fishboneGroups.find((item) => item.id === contract.correctGroups?.[`${answer.questionId}:${causeId}`]); return <p key={causeId} className={groupId === group?.id ? styles.correctAnswer : styles.wrongAnswer}><span>{text.yourAnswer}: {fishboneGroups.find((item) => item.id === groupId)?.name[locale]}</span><span>{text.correct}: {group?.name[locale] ?? "—"}</span></p>; })}</article>)}</div></>}
    </section>;
  }
  if (!scenario) return <section className={styles.shell} role="alert">{text.keyMissing}</section>;

  const assignedCount = Object.keys(placements).length;

  return <section className={styles.shell} data-week10-game="fishbone">
    <header className={styles.header}><b>{text.title}</b><span>{text.progress} <strong>{index + 1}/{questionIds.length}</strong></span></header>
    <div className={styles.progress}>{questionIds.map((id, item) => <i key={id} className={item < index ? styles.done : item === index ? styles.active : ""} />)}</div>
    <div className={styles.brief}><span>{text.event}</span><h1>{scenario.event[locale]}</h1><p><b>{text.problem}</b> · {scenario.problem[locale]}</p></div>
    <p className={styles.instruction}>{text.instruction}</p>
    <FishboneDiagram locale={locale} scenario={scenario} placements={placements} selectedCauseId={selectedCauseId} disabled={Boolean(busy || locked || forceSubmit)} onPlace={(causeId, groupId) => void place(causeId, groupId)} onRemove={(causeId) => void remove(causeId)} onSelectCause={(causeId) => setSelectedCauseId((current) => current === causeId ? null : causeId)} onDragStart={(event, causeId) => { dragCause.current = causeId; event.dataTransfer.setData("text/plain", causeId); }} onDragEnd={() => { dragCause.current = null; }} />
    <div className={styles.causePool} data-cause-pool>
      <h2>{locale === "tr" ? "Yerleştirilecek nedenler" : "Causes to place"}</h2>
      <div className={styles.causeList} aria-label={locale === "tr" ? "Yerleştirilecek neden kartları" : "Cause cards to place"}>
      {scenario.causes.filter((cause) => !placements[cause.id]).map((cause) => <div key={cause.id} data-cause-card={cause.id} className={`${styles.causeCard} ${selectedCauseId === cause.id ? styles.selectedCard : ""}`} draggable={!busy && !locked && !forceSubmit} onDragStart={(event) => { dragCause.current = cause.id; event.dataTransfer.setData("text/plain", cause.id); }} onDragEnd={() => { dragCause.current = null; }}>
        <button type="button" data-cause-id={cause.id} disabled={busy || locked || forceSubmit} onClick={() => setSelectedCauseId((current) => current === cause.id ? null : cause.id)} aria-pressed={selectedCauseId === cause.id}>
          <span>{cause.text[locale]}</span><small>{text.select}</small>
        </button>
      </div>)}
      </div>
    </div>
    <div className={styles.footer}><span>{assignedCount}/{scenario.causes.length} {locale === "tr" ? "neden yerleştirildi" : "causes placed"}</span><button type="button" disabled={busy || assignedCount !== scenario.causes.length || failed} onClick={() => void advance()}>{index === 4 ? text.finish : text.next} <Check size={17} /></button></div>
    {failed && <div className={styles.saveError} role="alert"><span>{text.saveError}</span><button type="button" disabled={busy} onClick={() => void save(refs.current.answers, refs.current.index, refs.current.placements).then(() => setFailed(false)).catch(() => setFailed(true))}><RotateCcw size={16} />{text.retry}</button></div>}
    {busy && <span className={styles.saving} role="status">{text.saved}</span>}
  </section>;
}
