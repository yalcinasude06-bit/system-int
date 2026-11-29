"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Leaf, LoaderCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nContext";
import type { LearningModuleProps } from "@/types";
import type { Week9StudentContract } from "@/lib/session";
import content from "./week9V2Content.json";

type Props = LearningModuleProps & { moduleId: 1 | 2; seedKey: string; contract: Week9StudentContract };
type Answer = { questionId: string; choice: string };
type ForestOption = { id: string; text: string; textEn?: string };
type V2Question = { id: string; stage: number; title: string; reason: string; event?: string; options?: ForestOption[]; goal?: string; tag?: string; criterion?: string };

const copy = {
  tr: {
    titleForest: "Etki Zinciri", titleCriteria: "Kriter Eleği", event: "OLAY", objective: "KARAR AMACI",
    direct: "Bu olayın ilk doğrudan etkisi", answer: "Bir yanıt seç", accept: "KABUL", reject: "ELE",
    reason: "Bu kararı düşünürken verilen amacı ve ölçütü karşılaştır.", pool: "Senaryo havuzu", task: "Görev",
    progressForest: "halka", progressCriteria: "kart", noTime: "Süre sınırı yok · Her doğru yanıt puanlanır",
    waiting: "Yanıtın kaydedildi", waitText: "Öğretmen turu bitirene kadar sonuçlar gizli kalır.",
    saveError: "Yanıt kaydedilemedi. Bağlantını kontrol edip yeniden dene.", retry: "Yeniden dene",
    drag: "Kartı hedefe sürükle veya seçmek için dokun.", swipe: "Sağa kaydır: Kabul · Sola kaydır: Ele",
    response: "Yanıt kaydediliyor…", choiceAccept: "Kabul et", choiceReject: "Ele", done: "Tüm kartlar yanıtlandı.",
    module: "HAFTA 9 · MODÜL", points: "puan / doğru yanıt", nextStage: "Sonraki halka →", nextCard: "Sonraki kart →",
  },
  en: {
    titleForest: "Impact Chain", titleCriteria: "Criterion Filter", event: "EVENT", objective: "DECISION GOAL",
    direct: "The first direct effect of this event", answer: "Choose an answer", accept: "ACCEPT", reject: "REJECT",
    reason: "Compare the stated goal with the criterion as you make this decision.", pool: "Scenario pool", task: "Task",
    progressForest: "stage", progressCriteria: "card", noTime: "No time limit · Each correct answer earns points",
    waiting: "Your response is saved", waitText: "Results stay hidden until the teacher ends the round.",
    saveError: "Your answer could not be saved. Check your connection and retry.", retry: "Retry",
    drag: "Drag a card to the target, or tap it to select.", swipe: "Swipe right: Accept · Swipe left: Reject",
    response: "Saving response…", choiceAccept: "Accept", choiceReject: "Reject", done: "All cards have been answered.",
    module: "WEEK 9 · MODULE", points: "points per correct answer", nextStage: "Next stage →", nextCard: "Next card →",
  },
} as const;

export function Week9V2Game({ moduleId, seedKey, contract, onSubmit, onDraft, existingDraft, existingSubmission, forceSubmit }: Props) {
  const { locale } = useI18n();
  const lang = locale === "en" ? "en" : "tr";
  const t = copy[lang];
  const forest = moduleId === 1;
  const gameId = forest ? "week-9-forest-impact-v2" : "week-9-criterion-filter-v2";
  const questionIds = contract.questionIds;
  const questions = useMemo<V2Question[]>(() => {
    if (forest) {
      return questionIds.map((id, index) => {
        const variant = content.forest.stages.flatMap((stage) => stage.variants).find((item) => item.id === id);
        const optionIds = contract.optionIds[index] || [];
        const optionMap = new Map<string, ForestOption>((variant?.options || []).map((option) => [option.id, { id: option.id, text: option.text, textEn: option.textEn }]));
        return { id, stage: index + 1, title: lang === "en" ? content.forest.stages[index]?.nameEn || "" : content.forest.stages[index]?.name || "", event: lang === "en" ? variant?.eventEn || "" : variant?.event || "", reason: lang === "en" ? variant?.reasonEn || "" : variant?.reason || "", options: optionIds.map((optionId) => optionMap.get(optionId)).filter((option): option is ForestOption => Boolean(option)).map((option) => ({ ...option, text: lang === "en" ? option.textEn || option.text : option.text })) };
      });
    }
    const pool = content.criteria.pools[contract.poolId as keyof typeof content.criteria.pools];
    return questionIds.map((id, index) => {
      const card = pool?.cards.find((item) => item.id === id);
      return { id, stage: index + 1, title: lang === "en" ? pool?.nameEn || "" : pool?.name || "", goal: lang === "en" ? pool?.goalEn || "" : pool?.goal || "", tag: lang === "en" ? pool?.tagEn || "" : pool?.tag || "", criterion: lang === "en" ? card?.criterionEn || card?.criterion || "" : card?.criterion || "", reason: lang === "en" ? card?.reasonEn || card?.reason || "" : card?.reason || "" };
    });
  }, [contract.optionIds, contract.poolId, forest, lang, questionIds]);
  const savedAnswers = existingDraft?.payload?.gameId === gameId && Array.isArray(existingDraft.payload.answers)
    ? existingDraft.payload.answers as Answer[] : [];
  const [answers, setAnswers] = useState<Answer[]>(savedAnswers);
  const [showReason, setShowReason] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [retryItems, setRetryItems] = useState<Answer[] | null>(null);
  const draftRequest = useRef<Promise<unknown> | null>(null);
  const locked = useRef(false);
  const finishOnce = useRef(false);
  const suppressClick = useRef(false);
  const drag = useRef<{ x: number; y: number; lastX: number; lastY: number; choice: string } | null>(null);
  const activeQuestion = questions[Math.min(showReason ? Math.max(answers.length - 1, 0) : answers.length, questions.length - 1)];

  const payloadFor = useCallback((items: Answer[]) => ({
    gameId,
    contentVersion: "v2",
    selectedQuestionIds: questionIds,
    ...(moduleId === 2 ? { poolId: contract.poolId } : {}),
    answers: items,
    seedKey,
  }), [contract.poolId, gameId, moduleId, questionIds, seedKey]);

  const saveAnswer = useCallback(async (items: Answer[]) => {
    if (!onDraft) throw new Error("Draft saving unavailable");
    const request = Promise.resolve(onDraft({ payload: payloadFor(items), score: 0, stage: items.length }));
    draftRequest.current = request;
    try {
      await request;
    } finally {
      if (draftRequest.current === request) draftRequest.current = null;
    }
  }, [onDraft, payloadFor]);

  const finalize = useCallback(async (items: Answer[]) => {
    if (finishOnce.current || existingSubmission) return;
    finishOnce.current = true;
    setBusy(true);
    try {
      if (draftRequest.current) await draftRequest.current;
      const submitted = await onSubmit({ payload: payloadFor(items), score: 0, stage: items.length });
      if (submitted === false) throw new Error("Week 9 submission was not accepted");
      setError("");
      setRetryItems(null);
    } catch {
      finishOnce.current = false;
      setRetryItems(items);
      setError(t.saveError);
    } finally {
      setBusy(false);
    }
  }, [existingSubmission, onSubmit, payloadFor, t.saveError]);

  useEffect(() => {
    if (forceSubmit || showReason || answers.length !== questionIds.length || existingSubmission) return;
    const timer = window.setTimeout(() => void finalize(answers), 0);
    return () => window.clearTimeout(timer);
  }, [answers, existingSubmission, finalize, forceSubmit, questionIds.length, showReason]);
  useEffect(() => () => { locked.current = false; }, []);

  const answer = async (choice: string) => {
    if (!activeQuestion || busy || forceSubmit || showReason || locked.current || answers.length >= questionIds.length) return;
    locked.current = true;
    const next = [...answers, { questionId: activeQuestion.id, choice }];
    setBusy(true);
    setError("");
    try {
      await saveAnswer(next);
      setAnswers(next);
      setShowReason(true);
      setRetryItems(null);
    } catch {
      setError(t.saveError);
      setRetryItems(next);
    } finally {
      locked.current = false;
      setBusy(false);
    }
  };

  const continueGame = () => {
    setShowReason(false);
    if (answers.length >= questionIds.length) void finalize(answers);
  };

  useEffect(() => {
    if (existingSubmission || !activeQuestion || showReason || forest) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") { event.preventDefault(); void answer("accept"); }
      if (event.key === "ArrowLeft") { event.preventDefault(); void answer("reject"); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (existingSubmission) return <section className="w9-shell w9-v2-shell" aria-live="polite"><div className="w9-done"><Check size={30} /><h1>{t.waiting}</h1><p>{t.waitText}</p></div></section>;
  if (forceSubmit) return <section className="w9-shell w9-v2-shell" aria-live="polite"><div className="w9-done"><LoaderCircle size={30} /><h1>{lang === "tr" ? "Tur kapatıldı" : "Round ended"}</h1><p>{lang === "tr" ? "Kaydedilmiş yanıtlar puanlanıyor. Sonuçlar birazdan açılacak." : "Saved responses are being scored. Results will appear shortly."}</p></div></section>;

  const forestQuestion = forest ? activeQuestion as V2Question | undefined : undefined;
  const criterionQuestion = !forest ? activeQuestion as V2Question | undefined : undefined;
  const currentIndex = Math.min(answers.length + (showReason ? 0 : 1), questionIds.length);

  return <main className={`w9-shell w9-v2-shell ${forest ? "w9-v2-forest" : "w9-v2-criteria"}`}>
    <header className="w9-header"><span className="w9-mark"><Leaf size={21} /></span><div><span className="w9-kicker">{t.module} {moduleId}</span><h1>{forest ? t.titleForest : t.titleCriteria}</h1></div><span className="w9-progress">{currentIndex} / {questionIds.length}</span></header>
    {forest && forestQuestion ? <>
      <section className="w9-v2-event"><span>{t.event} · {forestQuestion.stage}. {forestQuestion.title}</span><p>{forestQuestion.event}</p></section>
      <section className="w9-v2-target" aria-label={t.direct}>{t.direct}</section>
      <p className="w9-v2-instruction">{t.drag}</p>
      <div className="w9-v2-options" onPointerMove={(event) => { if (drag.current) {
        drag.current.lastX = event.clientX; drag.current.lastY = event.clientY;
        const option = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-drag-choice]")].find((item) => item.dataset.dragChoice === drag.current?.choice);
        if (option) option.style.transform = `translate(${event.clientX - drag.current.x}px,${event.clientY - drag.current.y}px) rotate(${Math.max(-8, Math.min(8, (event.clientX - drag.current.x) / 18))}deg)`;
        const target = document.querySelector(".w9-v2-target")?.getBoundingClientRect();
        document.querySelector(".w9-v2-target")?.classList.toggle("is-active", Boolean(target && event.clientX >= target.left && event.clientX <= target.right && event.clientY >= target.top && event.clientY <= target.bottom));
      } }} onPointerUp={(event) => {
        if (!drag.current) return;
        const delta = Math.hypot(event.clientX - drag.current.x, event.clientY - drag.current.y);
        const option = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-drag-choice]")].find((item) => item.dataset.dragChoice === drag.current?.choice);
        if (option) option.style.transform = "";
        document.querySelector(".w9-v2-target")?.classList.remove("is-active");
        if (delta > 12) {
          suppressClick.current = true;
          window.setTimeout(() => { suppressClick.current = false; }, 450);
          const target = document.querySelector(".w9-v2-target")?.getBoundingClientRect();
          if (target && event.clientX >= target.left && event.clientX <= target.right && event.clientY >= target.top && event.clientY <= target.bottom) {
            const selected = drag.current?.choice;
            if (selected) void answer(selected);
          }
        }
        drag.current = null;
      }} onPointerCancel={() => { drag.current = null; }}>
        {(forestQuestion.options || []).map((option) => <button key={option.id} type="button" className="w9-v2-option" disabled={busy || showReason || forceSubmit} data-drag-choice={option.id}
          onPointerDown={(event) => { if (event.button !== 0) return; drag.current = { x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, choice: option.id }; (event.currentTarget as HTMLButtonElement).setPointerCapture(event.pointerId); }}
          onClick={() => { if (!suppressClick.current) void answer(option.id); }} aria-label={`${t.answer}: ${option.text}`}><span aria-hidden="true">↕</span>{option.text}</button>)}
      </div>
      {showReason && <aside className="w9-v2-reason" role="status"><b>{t.reason}</b><p>{forestQuestion.reason}</p><button type="button" onClick={continueGame}>{answers.length >= questionIds.length ? t.done : t.nextStage}</button></aside>}
    </> : criterionQuestion ? <>
      <section className="w9-v2-goal"><span>{t.objective} · {contract.poolId} · {contract.poolId ? (lang === "en" ? content.criteria.pools[contract.poolId as keyof typeof content.criteria.pools]?.nameEn : content.criteria.pools[contract.poolId as keyof typeof content.criteria.pools]?.name) : ""}</span><p>{criterionQuestion.goal}</p></section>
      <section className={`w9-v2-swipe-card ${showReason ? "is-answered" : ""}`} onPointerDown={(event) => { if (showReason || busy) return; drag.current = { x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, choice: "" }; }} onPointerMove={(event) => { if (drag.current) { drag.current.lastX = event.clientX; drag.current.lastY = event.clientY; const dx = event.clientX - drag.current.x; if (Math.abs(dx) > 4) { event.currentTarget.style.transform = `translateX(${dx}px) rotate(${Math.max(-9, Math.min(9, dx / 22))}deg)`; event.currentTarget.classList.toggle("swipe-accept", dx > 0); event.currentTarget.classList.toggle("swipe-reject", dx < 0); } } }} onPointerUp={(event) => {
        if (!drag.current) return; const dx = event.clientX - drag.current.x; const dy = event.clientY - drag.current.y; drag.current = null;
        const card = event.currentTarget;
        if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy)) {
          const choice = dx > 0 ? "accept" : "reject";
          locked.current = true;
          card.classList.add(choice === "accept" ? "fling-right" : "fling-left");
          window.setTimeout(() => { card.style.transform = ""; card.classList.remove("fling-right", "fling-left", "swipe-accept", "swipe-reject"); locked.current = false; void answer(choice); }, 220);
        } else { card.style.transform = ""; card.classList.remove("swipe-accept", "swipe-reject"); }
      }} onPointerCancel={() => { drag.current = null; }} aria-label={`${t.answer}: ${criterionQuestion.criterion}`}>
        <span>{criterionQuestion.tag}</span><h2>{criterionQuestion.criterion}</h2><small>{t.swipe}</small>
      </section>
      <div className="w9-v2-actions"><button type="button" className="reject" onClick={() => void answer("reject")} disabled={busy || showReason || forceSubmit}><ChevronLeft aria-hidden="true" />{t.reject}</button><button type="button" className="accept" onClick={() => void answer("accept")} disabled={busy || showReason || forceSubmit}>{t.accept}<ChevronRight aria-hidden="true" /></button></div>
      {showReason && <aside className="w9-v2-reason" role="status"><b>{t.reason}</b><p>{criterionQuestion.reason}</p><button type="button" onClick={continueGame}>{answers.length >= questionIds.length ? t.done : t.nextCard}</button></aside>}
    </> : <div className="w9-v2-loading"><LoaderCircle aria-hidden="true" />{t.response}</div>}
    <div className="w9-v2-progress" aria-label={`${answers.length} / ${questionIds.length}`}><span style={{ width: `${Math.round((answers.length / questionIds.length) * 100)}%` }} /></div>
    <footer className="w9-footer"><span>{answers.length} / {questionIds.length} {forest ? t.progressForest : t.progressCriteria} · {moduleId === 1 ? "20" : "10"} {t.points}</span><span>{t.noTime}</span></footer>
    {busy && <div className="w9-saving" role="status"><LoaderCircle size={18} />{t.response}</div>}
    {error && <div className="w9-save-error" role="alert">{error} {retryItems && <button type="button" onClick={async () => { try { await saveAnswer(retryItems); setAnswers(retryItems); setShowReason(true); setError(""); setRetryItems(null); } catch { setError(t.saveError); } }} disabled={busy}>{t.retry}</button>}</div>}
  </main>;
}
