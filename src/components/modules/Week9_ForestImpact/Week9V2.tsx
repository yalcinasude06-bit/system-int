"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import Image from "next/image";
import { Check, ChevronLeft, ChevronRight, Leaf, LoaderCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nContext";
import type { LearningModuleProps } from "@/types";
import { recordWeek9Performance, type Week9StudentContract } from "@/lib/session";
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
    drag: "Çantayı aç, ölçütü oku ve mavi ya da kırmızı hedefe sürükle.", swipe: "Sağa kaydır: Kabul · Sola kaydır: Ele",
    response: "Yanıt kaydediliyor…", choiceAccept: "Kabul et", choiceReject: "Ele", done: "Tüm kartlar yanıtlandı.",
    saved: "Yanıt kaydedildi", swipeAccept: "Kabul", swipeReject: "Ele",
    criteriaAccept: "KABUL ET", criteriaReject: "ELE", criteriaBoard: "KARAR TABLOSU",
    caseOpen: "Çantayı aç", caseDrag: "Çantayı sürükle", caseNumber: "Çanta",
    criteriaSummary: "Karar özeti", criteriaSummaryPrivacy: "Yanıtların kaydedildi. Doğru cevaplar ve puanlar öğretmen turu bitirene kadar gizlidir.",
    criteriaSlot: "Boş yer", criteriaDropAccept: "Kabul et alanına bırak", criteriaDropReject: "Ele alanına bırak",
    selectThis: "Bu cevabı seç", closePanel: "Açıklama panelini kapat", hotspot: "Etki noktası",
    sceneAlts: ["Orman sağlık taraması: ağaç örtüsü, saha ekoloğu ve zararlı izi", "Kesim planı: parseller, işaretli ağaçlar ve saha aracı", "Orman yenileme alanı: fidan sıraları, dere ve dikim ekibi", "Orman kenarındaki kereste tesisi ve tomruk alanı", "Dağ vadisindeki yerleşim, kereste tesisi ve taşıma yolu"],
    hotspotLabels: [["Ağaç örtüsü", "Saha gözlemi", "Zararlı izi"], ["Etkilenen parsel", "İşaretli ağaçlar", "Planlama aracı"], ["Fidan sıraları", "Dere ve toprak", "Orman açıklığı"], ["Orman sınırı", "Kereste tesisi", "Tomruk alanı"], ["Kereste atölyesi", "Yerleşim", "Taşıma yolu"]],
    module: "HAFTA 9 · MODÜL", points: "puan / doğru yanıt", nextStage: "Sonraki halka →", nextCard: "Sonraki kart →",
  },
  en: {
    titleForest: "Impact Chain", titleCriteria: "Criterion Filter", event: "EVENT", objective: "DECISION GOAL",
    direct: "The first direct effect of this event", answer: "Choose an answer", accept: "ACCEPT", reject: "REJECT",
    reason: "Compare the stated goal with the criterion as you make this decision.", pool: "Scenario pool", task: "Task",
    progressForest: "stage", progressCriteria: "card", noTime: "No time limit · Each correct answer earns points",
    waiting: "Your response is saved", waitText: "Results stay hidden until the teacher ends the round.",
    saveError: "Your answer could not be saved. Check your connection and retry.", retry: "Retry",
    drag: "Open the case, read the criterion, then drag it to blue or red.", swipe: "Swipe right: Accept · Swipe left: Reject",
    response: "Saving response…", choiceAccept: "Accept", choiceReject: "Reject", done: "All cards have been answered.",
    saved: "Answer saved", swipeAccept: "Accept", swipeReject: "Reject",
    criteriaAccept: "ACCEPT", criteriaReject: "REJECT", criteriaBoard: "DECISION BOARD",
    caseOpen: "Open the case", caseDrag: "Drag the case", caseNumber: "Case",
    criteriaSummary: "Decision summary", criteriaSummaryPrivacy: "Your responses are saved. Correct answers and scores remain hidden until the teacher ends the round.",
    criteriaSlot: "Empty slot", criteriaDropAccept: "Drop in Accept area", criteriaDropReject: "Drop in Reject area",
    selectThis: "Choose this answer", closePanel: "Close description panel", hotspot: "Impact point",
    sceneAlts: ["Forest health survey with canopy, field ecologist and pest damage", "Harvest plan with forest plots, marked trees and field vehicle", "Forest regeneration clearing with seedlings, stream and planting crew", "Timber mill at the forest edge with a log yard", "Valley settlement, timber mill and transport road"],
    hotspotLabels: [["Canopy", "Field survey", "Pest damage"], ["Affected plot", "Marked trees", "Planning vehicle"], ["Seedling beds", "Stream and soil", "Forest clearing"], ["Forest edge", "Timber mill", "Log yard"], ["Sawmill", "Village", "Transport road"]],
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
  const [answerSaved, setAnswerSaved] = useState(false);
  const [selectedHotspotState, setSelectedHotspotState] = useState<{ questionId: string; index: number } | null>(null);
  const [openCriteriaCaseQuestionId, setOpenCriteriaCaseQuestionId] = useState<string | null>(null);
  const [criteriaDropState, setCriteriaDropState] = useState<{ questionId: string; choice: "accept" | "reject" | null } | null>(null);
  const [criteriaDragState, setCriteriaDragState] = useState<{ questionId: string; x: number; y: number } | null>(null);
  const [transitioning, setTransitioning] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [retryItems, setRetryItems] = useState<Answer[] | null>(null);
  const [retryMode, setRetryMode] = useState<"answer" | "finish" | null>(null);
  const locked = useRef(false);
  const finishOnce = useRef(false);
  const criteriaDrag = useRef<{ pointerId: number; x: number; y: number; lastX: number; lastY: number; dragging: boolean } | null>(null);
  const suppressCaseClick = useRef(false);
  const feedbackTimer = useRef<number | null>(null);
  const feedbackDeadline = useRef<number | null>(null);
  const transitionTimer = useRef<number | null>(null);
  const transitionDeadline = useRef<number | null>(null);
  const failedAnswerStartedAt = useRef<number | null>(null);
  const feedbackMetricStart = useRef<number | null>(null);
  const nextCardMetric = useRef<{ startedAt: number; previousQuestionId: string; nextQuestionId: string } | null>(null);
  const sceneStartedAt = useRef<number | null>(null);
  const sceneMetricQuestion = useRef<string | null>(null);
  const hotspotMetricStart = useRef<number | null>(null);
  const hotspotPointerStart = useRef<number | null>(null);
  const activeQuestion = questions[Math.min(answerSaved || transitioning ? Math.max(answers.length - 1, 0) : answers.length, questions.length - 1)];
  const activeQuestionId = activeQuestion?.id;
  const activeQuestionStage = activeQuestion?.stage;
  const criteriaCaseOpen = !forest && openCriteriaCaseQuestionId === activeQuestionId;
  const criteriaDropZone = criteriaDropState?.questionId === activeQuestionId ? criteriaDropState.choice : null;
  const criteriaDragOffset = criteriaDragState?.questionId === activeQuestionId ? criteriaDragState : null;
  const selectedHotspot = selectedHotspotState?.questionId === activeQuestionId ? selectedHotspotState.index : null;
  const forestHotspotPositions = [
    // Canopy, field survey team, pest-damaged branch.
    [{ x: 50, y: 27 }, { x: 25, y: 61 }, { x: 71, y: 42 }],
    // Affected parcel, marked trees, planning vehicle.
    [{ x: 20, y: 43 }, { x: 56, y: 29 }, { x: 83, y: 41 }],
    // Seedling beds, stream crossing, regeneration clearing.
    [{ x: 29, y: 58 }, { x: 79, y: 61 }, { x: 56, y: 28 }],
    // Forest boundary, mill floor, log yard.
    [{ x: 21, y: 40 }, { x: 54, y: 45 }, { x: 82, y: 61 }],
    // Sawmill, village businesses, transport road.
    [{ x: 78, y: 34 }, { x: 18, y: 62 }, { x: 53, y: 51 }],
  ];

  const payloadFor = useCallback((items: Answer[]) => ({
    gameId,
    contentVersion: "v2",
    selectedQuestionIds: questionIds,
    ...(moduleId === 2 ? { poolId: contract.poolId } : {}),
    answers: items,
    seedKey,
  }), [contract.poolId, gameId, moduleId, questionIds, seedKey]);

  useEffect(() => {
    if (!activeQuestionId) return;
    sceneStartedAt.current = performance.now();
    sceneMetricQuestion.current = null;
  }, [activeQuestionId, forest]);

  useEffect(() => {
    if (!forest || !activeQuestionStage || activeQuestionStage >= 5) return;
    const nextScene = new window.Image();
    nextScene.src = `/week9/forest-impact/stage-${activeQuestionStage + 1}.webp`;
  }, [activeQuestionStage, forest]);

  useLayoutEffect(() => {
    if (selectedHotspot === null || hotspotMetricStart.current === null) return;
    const startedAt = hotspotMetricStart.current;
    const frame = window.requestAnimationFrame(() => {
      recordWeek9Performance("week9:forest_hotspot_to_description", startedAt, {
        stage: activeQuestion?.stage ?? 0,
        hotspot: selectedHotspot + 1,
      });
      hotspotMetricStart.current = null;
    });
    return () => window.cancelAnimationFrame(frame);
  }, [activeQuestion?.stage, selectedHotspot]);

  const finalize = useCallback(async (items: Answer[]) => {
    if (finishOnce.current || existingSubmission) return;
    finishOnce.current = true;
    setBusy(true);
    try {
      const submitted = await onSubmit({ payload: payloadFor(items), score: 0, stage: items.length });
      if (submitted === false) throw new Error("Week 9 submission was not accepted");
      setError("");
      setRetryItems(null);
      setRetryMode(null);
    } catch {
      finishOnce.current = false;
      setRetryItems(items);
      setRetryMode("finish");
      setError(t.saveError);
    } finally {
      setBusy(false);
    }
  }, [existingSubmission, onSubmit, payloadFor, t.saveError]);

  useEffect(() => {
    if (forceSubmit || answerSaved || transitioning || answers.length !== questionIds.length || existingSubmission) return;
    const timer = window.setTimeout(() => void finalize(answers), 0);
    return () => window.clearTimeout(timer);
  }, [answerSaved, answers, existingSubmission, finalize, forceSubmit, questionIds.length, transitioning]);

  useEffect(() => {
    if (!answerSaved || forceSubmit || existingSubmission) {
      feedbackDeadline.current = null;
      if (feedbackTimer.current !== null) window.clearTimeout(feedbackTimer.current);
      feedbackTimer.current = null;
      return;
    }
    feedbackDeadline.current = Date.now() + 2500;
    const advance = () => {
      if (document.hidden || feedbackDeadline.current === null) return;
      const remaining = Math.max(0, feedbackDeadline.current - Date.now());
      feedbackTimer.current = window.setTimeout(() => {
        feedbackTimer.current = null;
        feedbackDeadline.current = null;
        if (forest) {
          setAnswerSaved(false);
          if (answers.length >= questionIds.length) void finalize(answers);
        } else {
          setTransitioning(true);
        }
      }, remaining);
    };
    const onVisibilityChange = () => {
      if (feedbackTimer.current !== null) window.clearTimeout(feedbackTimer.current);
      feedbackTimer.current = null;
      if (!document.hidden) advance();
    };
    advance();
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      if (feedbackTimer.current !== null) window.clearTimeout(feedbackTimer.current);
      feedbackTimer.current = null;
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [answerSaved, answers, existingSubmission, finalize, forest, forceSubmit, questionIds.length]);

  useEffect(() => {
    if (!transitioning || forceSubmit || existingSubmission) {
      transitionDeadline.current = null;
      if (transitionTimer.current !== null) window.clearTimeout(transitionTimer.current);
      transitionTimer.current = null;
      return;
    }
    transitionDeadline.current = Date.now() + 220;
    const finishTransition = () => {
      transitionTimer.current = null;
      transitionDeadline.current = null;
      setTransitioning(false);
      setAnswerSaved(false);
      if (answers.length >= questionIds.length) void finalize(answers);
    };
    const scheduleTransition = () => {
      if (document.hidden || transitionDeadline.current === null) return;
      transitionTimer.current = window.setTimeout(finishTransition, Math.max(0, transitionDeadline.current - Date.now()));
    };
    const onVisibilityChange = () => {
      if (transitionTimer.current !== null) window.clearTimeout(transitionTimer.current);
      transitionTimer.current = null;
      if (!document.hidden) scheduleTransition();
    };
    scheduleTransition();
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      if (transitionTimer.current !== null) window.clearTimeout(transitionTimer.current);
      transitionTimer.current = null;
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [answers, existingSubmission, finalize, forceSubmit, questionIds.length, transitioning]);

  useLayoutEffect(() => {
    if (!answerSaved || feedbackMetricStart.current === null) return;
    const startedAt = feedbackMetricStart.current;
    const frame = window.requestAnimationFrame(() => {
      recordWeek9Performance("week9:answer_to_feedback_display", startedAt, {
        moduleId,
        answeredCount: answers.length,
      });
      feedbackMetricStart.current = null;
    });
    return () => window.cancelAnimationFrame(frame);
  }, [answerSaved, answers.length, moduleId]);

  useLayoutEffect(() => {
    const pending = nextCardMetric.current;
    if (!pending || answerSaved || transitioning || !activeQuestion || activeQuestion.id !== pending.nextQuestionId) return;
    const frame = window.requestAnimationFrame(() => {
      if (nextCardMetric.current !== pending) return;
      recordWeek9Performance("week9:answer_to_next_card_display", pending.startedAt, {
        moduleId,
        answeredCount: answers.length,
      });
      nextCardMetric.current = null;
    });
    return () => window.cancelAnimationFrame(frame);
  }, [activeQuestion, answerSaved, answers.length, moduleId, transitioning]);

  useEffect(() => () => {
    locked.current = false;
    if (feedbackTimer.current !== null) window.clearTimeout(feedbackTimer.current);
    if (transitionTimer.current !== null) window.clearTimeout(transitionTimer.current);
  }, []);

  const answer = useCallback(async (choice: string) => {
    if (!activeQuestion || busy || retryMode || forceSubmit || answerSaved || transitioning || locked.current || answers.length >= questionIds.length) return;
    locked.current = true;
    const next = [...answers, { questionId: activeQuestion.id, choice }];
    const startedAt = failedAnswerStartedAt.current ?? performance.now();
    setBusy(true);
    setError("");
    try {
      if (!onDraft) throw new Error("Week 9 draft saving is unavailable");
      await onDraft({ payload: payloadFor(next), score: 0, stage: next.length });
      feedbackMetricStart.current = startedAt;
      failedAnswerStartedAt.current = null;
      nextCardMetric.current = next.length < questionIds.length && questions[next.length]
        ? { startedAt: feedbackMetricStart.current, previousQuestionId: activeQuestion.id, nextQuestionId: questions[next.length].id }
        : null;
      setAnswers(next);
      setAnswerSaved(true);
      setRetryItems(null);
      setRetryMode(null);
    } catch {
      failedAnswerStartedAt.current ??= startedAt;
      setError(t.saveError);
      setRetryItems(next);
      setRetryMode("answer");
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }, [activeQuestion, answerSaved, answers, busy, forceSubmit, onDraft, payloadFor, questionIds.length, questions, retryMode, t.saveError, transitioning]);

  useEffect(() => {
    if (existingSubmission || forceSubmit || !activeQuestion || answerSaved || transitioning || busy || retryMode || forest) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") { event.preventDefault(); void answer("accept"); }
      if (event.key === "ArrowLeft") { event.preventDefault(); void answer("reject"); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeQuestion, answer, answerSaved, busy, existingSubmission, forceSubmit, forest, retryMode, transitioning]);

  const retry = async () => {
    const items = retryItems;
    if (!items || busy || !retryMode) return;
    if (retryMode === "finish") {
      await finalize(items);
      return;
    }
    locked.current = true;
    setBusy(true);
    setError("");
    try {
      if (!onDraft) throw new Error("Week 9 draft saving is unavailable");
      const startedAt = failedAnswerStartedAt.current ?? performance.now();
      await onDraft({ payload: payloadFor(items), score: 0, stage: items.length });
      feedbackMetricStart.current = startedAt;
      failedAnswerStartedAt.current = null;
      const last = items[items.length - 1];
      nextCardMetric.current = items.length < questionIds.length && questions[items.length]
        ? { startedAt, previousQuestionId: last.questionId, nextQuestionId: questions[items.length].id }
        : null;
      setAnswers(items);
      setAnswerSaved(true);
      setRetryItems(null);
      setRetryMode(null);
    } catch {
      setError(t.saveError);
    } finally {
      locked.current = false;
      setBusy(false);
    }
  };

  const selectForestHotspot = (index: number, startedAt: number) => {
    hotspotMetricStart.current = startedAt;
    if (activeQuestionId) setSelectedHotspotState({ questionId: activeQuestionId, index });
  };

  const confirmForestHotspot = () => {
    if (selectedHotspot === null || busy || retryMode || answerSaved || transitioning || forceSubmit) return;
    const choice = activeQuestion?.options?.[selectedHotspot];
    if (!choice) return;
    setSelectedHotspotState(null);
    void answer(choice.id);
  };

  const criteriaDropChoiceAt = (x: number, y: number): "accept" | "reject" | null => {
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-criteria-drop]"));
    const target = targets.find((item) => {
      const bounds = item.getBoundingClientRect();
      return x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom;
    });
    const choice = target?.dataset.criteriaDrop;
    return choice === "accept" || choice === "reject" ? choice : null;
  };

  const handleCriteriaCasePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!criteriaCaseOpen || busy || retryMode || answerSaved || transitioning || forceSubmit || answersComplete || event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    criteriaDrag.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, dragging: false };
  };

  const handleCriteriaCasePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const pointer = criteriaDrag.current;
    if (!pointer || pointer.pointerId !== event.pointerId) return;
    pointer.lastX = event.clientX;
    pointer.lastY = event.clientY;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (!pointer.dragging && Math.hypot(dx, dy) < 8) return;
    pointer.dragging = true;
    setCriteriaDragState({ questionId: activeQuestionId || "", x: dx, y: dy });
    setCriteriaDropState({ questionId: activeQuestionId || "", choice: criteriaDropChoiceAt(event.clientX, event.clientY) });
  };

  const handleCriteriaCasePointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const pointer = criteriaDrag.current;
    if (!pointer || pointer.pointerId !== event.pointerId) return;
    criteriaDrag.current = null;
    if (!pointer.dragging) return;
    const choice = criteriaDropChoiceAt(event.clientX, event.clientY);
    setCriteriaDragState(null);
    setCriteriaDropState(null);
    suppressCaseClick.current = true;
    window.setTimeout(() => { suppressCaseClick.current = false; }, 0);
    if (choice) void answer(choice);
  };

  const handleCriteriaCasePointerCancel = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (criteriaDrag.current?.pointerId !== event.pointerId) return;
    criteriaDrag.current = null;
    setCriteriaDragState(null);
    setCriteriaDropState(null);
  };

  const handleCriteriaCaseLostPointerCapture = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (criteriaDrag.current?.pointerId !== event.pointerId) return;
    criteriaDrag.current = null;
    setCriteriaDragState(null);
    setCriteriaDropState(null);
  };

  const handleCriteriaCaseClick = () => {
    if (suppressCaseClick.current) {
      suppressCaseClick.current = false;
      return;
    }
    if (!criteriaCaseOpen && activeQuestionId) setOpenCriteriaCaseQuestionId(activeQuestionId);
  };

  const forestQuestion = forest ? activeQuestion as V2Question | undefined : undefined;
  const criterionQuestion = !forest ? activeQuestion as V2Question | undefined : undefined;
  const currentIndex = Math.min(answers.length + (answerSaved || transitioning ? 0 : 1), questionIds.length);
  const answersComplete = answers.length >= questionIds.length;
  const feedbackClass = answerSaved ? "feedback-saved" : "";
  const criteriaPlacements = answers.map((item) => ({
    answer: item,
    questionIndex: questionIds.indexOf(item.questionId),
    question: questions.find((question) => question.id === item.questionId),
  })).filter((item) => item.questionIndex >= 0 && item.question);
  const acceptedPlacements = criteriaPlacements.filter((item) => item.answer.choice === "accept");
  const rejectedPlacements = criteriaPlacements.filter((item) => item.answer.choice === "reject");

  if (existingSubmission) return <section className={`w9-shell w9-v2-shell ${forest ? "w9-v2-forest" : "w9-v2-criteria"}`} aria-live="polite">
    <div className="w9-done"><Check size={30} /><h1>{t.waiting}</h1><p>{t.waitText}</p></div>
    {!forest && criteriaPlacements.length > 0 && <section className="w9-criteria-summary" aria-label={t.criteriaSummary}>
      <h2>{t.criteriaSummary}</h2>
      <p>{t.criteriaSummaryPrivacy}</p>
      <div className="w9-criteria-summary-columns">
        {[{ choice: "accept" as const, title: t.criteriaAccept, items: acceptedPlacements }, { choice: "reject" as const, title: t.criteriaReject, items: rejectedPlacements }].map((column) => <section key={column.choice} className={`w9-criteria-summary-column ${column.choice}`}>
          <h3>{column.title}</h3>
          {column.items.map((item) => <p key={item.answer.questionId}><b>{item.questionIndex + 1}.</b> {item.question?.criterion}</p>)}
          {column.items.length === 0 && <small>—</small>}
        </section>)}
      </div>
    </section>}
  </section>;
  if (forceSubmit) return <section className="w9-shell w9-v2-shell" aria-live="polite"><div className="w9-done"><LoaderCircle size={30} /><h1>{lang === "tr" ? "Tur kapatıldı" : "Round ended"}</h1><p>{lang === "tr" ? "Kaydedilmiş yanıtlar puanlanıyor. Sonuçlar birazdan açılacak." : "Saved responses are being scored. Results will appear shortly."}</p></div></section>;

  return <main className={`w9-shell w9-v2-shell ${forest ? "w9-v2-forest" : "w9-v2-criteria"} ${feedbackClass}`}>
    <header className="w9-header"><span className="w9-mark"><Leaf size={21} /></span><div><span className="w9-kicker">{t.module} {moduleId}</span><h1>{forest ? t.titleForest : t.titleCriteria}</h1></div><span className="w9-progress">{currentIndex} / {questionIds.length}</span></header>
    {forest && forestQuestion ? <>
      <section className="w9-v2-event"><span>{t.event} · {forestQuestion.stage}. {forestQuestion.title}</span><p>{forestQuestion.event}</p></section>
      <div className="w9-forest-scene-wrap">
        <div className="w9-forest-scene" key={forestQuestion.stage}>
          <Image
            src={`/week9/forest-impact/stage-${forestQuestion.stage}.webp`}
            alt={t.sceneAlts[forestQuestion.stage - 1] || t.titleForest}
            width={1280}
            height={720}
            unoptimized
            loading="eager"
            draggable={false}
            onLoad={() => {
              if (sceneMetricQuestion.current === forestQuestion.id) return;
              sceneMetricQuestion.current = forestQuestion.id;
              recordWeek9Performance("week9:forest_scene_first_visible", sceneStartedAt.current ?? window.performance.now(), {
                stage: forestQuestion.stage,
                questionId: forestQuestion.id,
              });
            }}
          />
          {(forestQuestion.options || []).map((option, index) => {
            const position = forestHotspotPositions[forestQuestion.stage - 1]?.[index];
            if (!position) return null;
            const label = t.hotspotLabels[forestQuestion.stage - 1]?.[index] || `${t.hotspot} ${index + 1}`;
            return <button
              key={option.id}
              type="button"
              className={`w9-forest-hotspot ${selectedHotspot === index ? "is-selected" : ""}`}
              style={{ left: `${position.x}%`, top: `${position.y}%` }}
              aria-label={`${t.hotspot} ${index + 1}: ${label}`}
              aria-pressed={selectedHotspot === index}
              disabled={busy || Boolean(retryMode) || answerSaved || transitioning || forceSubmit || answersComplete}
              onPointerDown={() => { hotspotPointerStart.current = window.performance.now(); }}
              onClick={() => {
                const startedAt = hotspotPointerStart.current ?? window.performance.now();
                hotspotPointerStart.current = null;
                selectForestHotspot(index, startedAt);
              }}
            ><span>{index + 1}</span><small>{label}</small></button>;
          })}
          {selectedHotspot !== null && forestQuestion.options?.[selectedHotspot] && <aside className="w9-forest-choice-panel" aria-label={t.hotspotLabels[forestQuestion.stage - 1]?.[selectedHotspot]}>
            <button type="button" className="w9-forest-panel-close" aria-label={t.closePanel} onClick={() => setSelectedHotspotState(null)}>×</button>
            <span>{t.hotspotLabels[forestQuestion.stage - 1]?.[selectedHotspot] || `${t.hotspot} ${selectedHotspot + 1}`}</span>
            <p>{forestQuestion.options[selectedHotspot].text}</p>
            <button type="button" className="w9-forest-confirm" disabled={busy || Boolean(retryMode)} onClick={confirmForestHotspot}>{t.selectThis}</button>
          </aside>}
        </div>
      </div>
      <p className="w9-v2-instruction">{t.drag}</p>
      {answerSaved && <aside className={`w9-v2-reason ${feedbackClass}`} role="status" aria-live="polite"><b>{t.saved}</b></aside>}
    </> : criterionQuestion ? <>
      <section className="w9-v2-goal"><span>{t.objective} · {contract.poolId} · {contract.poolId ? (lang === "en" ? content.criteria.pools[contract.poolId as keyof typeof content.criteria.pools]?.nameEn : content.criteria.pools[contract.poolId as keyof typeof content.criteria.pools]?.name) : ""}</span><p>{criterionQuestion.goal}</p></section>
      <section className="w9-criteria-board" aria-label={t.criteriaBoard}>
        {[{ choice: "accept" as const, title: t.criteriaAccept, items: acceptedPlacements, dropLabel: t.criteriaDropAccept }, { choice: "reject" as const, title: t.criteriaReject, items: rejectedPlacements, dropLabel: t.criteriaDropReject }].map((column) => {
          const slotCount = Math.max(5, column.items.length);
          return <div key={column.choice} className={`w9-criteria-bin ${column.choice} ${criteriaDropZone === column.choice ? "is-targeted" : ""}`} data-criteria-drop={column.choice} aria-label={column.dropLabel}>
            <header><span>{column.choice === "accept" ? "🔵" : "🔴"} {column.title}</span><b>{column.items.length}</b></header>
            <div className="w9-criteria-slots">{Array.from({ length: slotCount }, (_, index) => {
              const placement = column.items[index];
              return <span key={placement?.answer.questionId || `empty-${column.choice}-${index}`} className={`w9-criteria-slot ${placement ? "placed" : ""}`} aria-label={placement ? `${t.caseNumber} ${placement.questionIndex + 1}` : t.criteriaSlot}>
                {placement ? placement.questionIndex + 1 : <span aria-hidden="true">·</span>}
              </span>;
            })}</div>
          </div>;
        })}
      </section>
      <p className="w9-criteria-instruction">{criteriaCaseOpen ? t.drag : t.caseOpen}</p>
      <button
        type="button"
        className={`w9-criteria-case ${criteriaCaseOpen ? "is-open" : ""} ${criteriaDragOffset ? "is-dragging" : ""} ${feedbackClass}`}
        style={criteriaDragOffset ? { transform: `translate(${criteriaDragOffset.x}px,${criteriaDragOffset.y}px) rotate(${Math.max(-8, Math.min(8, criteriaDragOffset.x / 24))}deg)` } : undefined}
        aria-label={`${t.caseNumber} ${currentIndex}: ${criterionQuestion.criterion}. ${criteriaCaseOpen ? t.caseDrag : t.caseOpen}`}
        aria-expanded={criteriaCaseOpen}
        disabled={busy || Boolean(retryMode) || answerSaved || transitioning || forceSubmit || answersComplete}
        onPointerDown={handleCriteriaCasePointerDown}
        onPointerMove={handleCriteriaCasePointerMove}
        onPointerUp={handleCriteriaCasePointerUp}
        onPointerCancel={handleCriteriaCasePointerCancel}
        onLostPointerCapture={handleCriteriaCaseLostPointerCapture}
        onClick={handleCriteriaCaseClick}
      >
        <span className="w9-criteria-case-handle" aria-hidden="true" />
        <span className="w9-criteria-case-inner" aria-hidden={!criteriaCaseOpen}><b>{criterionQuestion.tag}</b><span>{criterionQuestion.criterion}</span></span>
        <span className="w9-criteria-case-lid" aria-hidden="true" />
        <span className="w9-criteria-case-body"><b>{currentIndex}</b><small>{t.caseNumber}</small></span>
        <span className="w9-criteria-case-hinges" aria-hidden="true"><i /><i /><i /></span>
      </button>
      {criteriaCaseOpen && <div className="w9-criteria-decisions" aria-label={t.answer}>
        <button type="button" className="accept" onClick={() => void answer("accept")} disabled={busy || Boolean(retryMode) || answerSaved || transitioning || forceSubmit || answersComplete}><ChevronRight aria-hidden="true" />{t.choiceAccept}</button>
        <button type="button" className="reject" onClick={() => void answer("reject")} disabled={busy || Boolean(retryMode) || answerSaved || transitioning || forceSubmit || answersComplete}><ChevronLeft aria-hidden="true" />{t.choiceReject}</button>
      </div>}
      {answerSaved && <aside className={`w9-v2-reason ${feedbackClass}`} role="status" aria-live="polite"><b>{t.saved}</b></aside>}
    </> : <div className="w9-v2-loading"><LoaderCircle aria-hidden="true" />{t.response}</div>}
    <div className="w9-v2-progress" aria-label={`${answers.length} / ${questionIds.length}`}><span style={{ width: `${Math.round((answers.length / questionIds.length) * 100)}%` }} /></div>
    <footer className="w9-footer"><span>{answers.length} / {questionIds.length} {forest ? t.progressForest : t.progressCriteria} · {moduleId === 1 ? "20" : "10"} {t.points}</span><span>{t.noTime}</span></footer>
    {busy && <div className="w9-saving" role="status"><LoaderCircle size={18} />{t.response}</div>}
    {error && <div className="w9-save-error" role="alert">{error} {retryItems && retryMode && <button type="button" onClick={() => void retry()} disabled={busy}>{t.retry}</button>}</div>}
  </main>;
}
