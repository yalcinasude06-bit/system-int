"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Check, Leaf, LoaderCircle, X } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nContext";
import type { LearningModuleProps } from "@/types";
import { chooseWeek9Questions, criterionCategoryOrder, criterionQuestions, forestCategoryOrder, forestNodes, forestQuestions, scoreWeek9Answers } from "./week9Content";

type Props = LearningModuleProps & { moduleId: 1 | 2; seedKey: string };
type Answer = { questionId: string; choice: string };

function Week9Game({ moduleId, seedKey, onSubmit, onDraft, existingDraft, existingSubmission, forceSubmit }: Props) {
  const { locale } = useI18n();
  const isForest = moduleId === 1;
  const categories = isForest ? forestCategoryOrder : criterionCategoryOrder;
  const pool = isForest ? forestQuestions : criterionQuestions;
  const questions = useMemo(() => chooseWeek9Questions(pool, categories, seedKey), [categories, pool, seedKey]);
  const restored = existingDraft?.payload?.gameId === (isForest ? "week-9-forest-impact-v1" : "week-9-criterion-filter-v1")
    ? existingDraft.payload.answers as Answer[] : [];
  const [answers, setAnswers] = useState<Answer[]>(Array.isArray(restored) ? restored : []);
  const [feedback, setFeedback] = useState<{ choice: string; correct: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [saveIssue, setSaveIssue] = useState("");
  const [retryMode, setRetryMode] = useState<"draft" | "submit" | null>(null);
  const finishOnce = useRef(false);
  const advanceTimer = useRef<number | null>(null);
  const question = questions[Math.min(answers.length, 4)];
  const lang = locale === "en" ? "en" : "tr";
  const gameId = isForest ? "week-9-forest-impact-v1" : "week-9-criterion-filter-v1";
  const payload = useCallback((items: Answer[]) => ({ gameId, selectedQuestionIds: questions.map((item) => item.id), answers: items, seedKey }), [gameId, questions, seedKey]);

  const finalize = useCallback(async (items: Answer[]) => {
    if (finishOnce.current || existingSubmission) return;
    finishOnce.current = true;
    setBusy(true);
    const score = scoreWeek9Answers(questions, items);
    try {
      const saved = await onSubmit({ payload: payload(items), score, stage: items.length });
      if (saved === false) {
        finishOnce.current = false;
        setRetryMode("submit");
        setSaveIssue(lang === "tr" ? "Sonuç kaydedilemedi. Güvenli biçimde yeniden dene." : "The result could not be saved. Retry safely.");
      } else {
        setRetryMode(null);
        setSaveIssue("");
      }
    } catch {
      finishOnce.current = false;
      setRetryMode("submit");
      setSaveIssue(lang === "tr" ? "Sonuç kaydedilemedi. Güvenli biçimde yeniden dene." : "The result could not be saved. Retry safely.");
    } finally {
      setBusy(false);
    }
  }, [existingSubmission, lang, onSubmit, payload, questions]);

  useEffect(() => {
    if (!forceSubmit || existingSubmission || finishOnce.current) return;
    if (advanceTimer.current !== null) window.clearTimeout(advanceTimer.current);
    void finalize(answers);
  }, [answers, existingSubmission, finalize, forceSubmit]);

  useEffect(() => {
    if (answers.length !== 5 || feedback || forceSubmit || existingSubmission) return;
    const timer = window.setTimeout(() => void finalize(answers), 0);
    return () => window.clearTimeout(timer);
  }, [answers, existingSubmission, feedback, finalize, forceSubmit]);

  useEffect(() => () => { if (advanceTimer.current !== null) window.clearTimeout(advanceTimer.current); }, []);

  const answer = async (choice: string) => {
    if (!question || feedback || busy || forceSubmit) return;
    const nextAnswers = [...answers, { questionId: question.id, choice }];
    const isCorrect = choice === question.answer;
    setAnswers(nextAnswers);
    setFeedback({ choice, correct: isCorrect });
    setSaveIssue("");
    try {
      await onDraft?.({ payload: payload(nextAnswers), score: scoreWeek9Answers(questions, nextAnswers), stage: nextAnswers.length });
      setRetryMode(null);
    } catch {
      setRetryMode("draft");
      setSaveIssue(lang === "tr" ? "Kaydetme başarısız. Bağlantıyı kontrol edip yeniden dene." : "Save failed. Check your connection and retry.");
      return;
    }
    advanceTimer.current = window.setTimeout(() => {
      setFeedback(null);
      if (nextAnswers.length >= 5) void finalize(nextAnswers);
    }, 1250);
  };

  const retry = async () => {
    if (retryMode === "submit") { setSaveIssue(""); await finalize(answers); return; }
    if (retryMode !== "draft") return;
    setSaveIssue("");
    try {
      await onDraft?.({ payload: payload(answers), score: scoreWeek9Answers(questions, answers), stage: answers.length });
      setRetryMode(null);
      advanceTimer.current = window.setTimeout(() => {
        setFeedback(null);
        if (answers.length >= 5) void finalize(answers);
      }, 1250);
    } catch {
      setSaveIssue(lang === "tr" ? "Kaydetme başarısız. Bağlantıyı kontrol edip yeniden dene." : "Save failed. Check your connection and retry.");
    }
  };

  const help = isForest
    ? (lang === "tr" ? "Başlangıç sisteminden ilk doğrudan etkilenen sistemi seç. Bağlantılar açık öğretim senaryosu varsayımlarıdır." : "Choose the first subsystem directly affected. Links use explicit teaching-scenario assumptions.")
    : (lang === "tr" ? "Amacı ve görevi oku; kartı yalnızca tüm koşulları karşılıyorsa kabul et." : "Read the objective and task; accept only if the candidate meets every stated condition.");

  if (existingSubmission) return <section className="w9-shell" aria-live="polite"><div className="w9-done"><Check size={30} /><h1>{lang === "tr" ? "Yanıtın kaydedildi" : "Your response is saved"}</h1><p>{lang === "tr" ? "Öğretmen turu bitirene kadar sonuçlar gizli kalır." : "Results stay hidden until the teacher ends the round."}</p></div></section>;

  return <main className={`w9-shell ${isForest ? "w9-forest" : "w9-criteria"}`}>
    <header className="w9-header"><span className="w9-mark"><Leaf size={21} /></span><div><span className="w9-kicker">{lang === "tr" ? `HAFTA 9 · MODÜL ${moduleId}` : `WEEK 9 · MODULE ${moduleId}`}</span><h1>{isForest ? (lang === "tr" ? "Orman Etkisi" : "Forest Impact") : (lang === "tr" ? "Kriter Eleği" : "Criterion Filter")}</h1></div><span className="w9-progress">{Math.min(answers.length + (feedback ? 0 : 1), 5)} / 5</span></header>
    <p className="w9-help">{help}</p>
    {isForest && question ? <>
      <div className="forest-scenario"><span>{lang === "tr" ? "ETKİ SENARYOSU" : "IMPACT SCENARIO"}</span><p>{question.prompt[lang]}</p><small>{question.assumption?.[lang]}</small></div>
      <section className="forest-scene" aria-label={lang === "tr" ? "Orman alt sistemleri etki haritası" : "Forest subsystem impact map"}>
        <div className="forest-backdrop" aria-hidden="true">🌲　🌳　🌲　🌿　🌲</div>
        <svg className="forest-links" viewBox="0 0 700 330" role="img" aria-label={lang === "tr" ? "Öğretim senaryosu bağlantıları" : "Teaching scenario links"}>
          <defs><marker id="w9-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="currentColor" /></marker></defs>
          {answers.map((answer, index) => {
            if (feedback && index === answers.length - 1) return null;
            const previous = questions[index];
            return previous ? <path key={answer.questionId} className="forest-path right forest-history-path" d={linkPath(previous.start!, previous.target!)} markerEnd="url(#w9-arrow)" /> : null;
          })}
          {feedback && !feedback.correct && <path className="forest-path wrong" d={linkPath(question.start!, feedback.choice)} markerEnd="url(#w9-arrow)" />}
          {feedback && <path className="forest-path right" d={linkPath(question.start!, question.target!)} markerEnd="url(#w9-arrow)" />}
        </svg>
        {forestNodes.map((node, index) => {
          const positions = [[8,35],[38,12],[37,65],[58,20],[70,49],[84,18],[82,64]][index];
          const isStart = node.id === question.start;
          const isTarget = feedback && node.id === question.target;
          return <button key={node.id} type="button" className={`forest-node ${isStart ? "origin" : ""} ${isTarget ? "target" : ""}`} style={{ left: `${positions[0]}%`, top: `${positions[1]}%` }} onClick={() => void answer(node.id)} disabled={Boolean(feedback) || busy || isStart || forceSubmit} aria-label={`${node.label[lang]}${isStart ? (lang === "tr" ? ", başlangıç sistemi" : ", starting subsystem") : ""}`} aria-pressed={Boolean(isTarget)}>
            <span className="forest-node-icon" aria-hidden="true">{node.emoji}</span><span>{node.label[lang]}</span>{isStart && <small>{lang === "tr" ? "BAŞLANGIÇ" : "START"}</small>}
          </button>;
        })}
      </section>
    </> : question ? <>
      <section className="criterion-purpose">
        <span>{lang === "tr" ? "KARAR AMACI" : "DECISION OBJECTIVE"}</span><p>{question.purpose?.[lang]}</p><small><b>{lang === "tr" ? "Görev" : "Task"}:</b> {question.context?.[lang]}</small>
      </section>
      {question.existing && <section className="criterion-existing"><b>{lang === "tr" ? "Mevcut ölçüt" : "Existing criterion"}</b><p>{question.existing[lang]}</p></section>}
      <section className="criterion-card" aria-live="polite"><span>{lang === "tr" ? "ADAY ÖLÇÜT" : "CANDIDATE CRITERION"}</span><p>{question.candidate?.[lang]}</p></section>
      <div className="criterion-actions"><button type="button" className="criterion-choice accept" onClick={() => void answer("accept")} disabled={Boolean(feedback) || busy || forceSubmit}><Check aria-hidden="true" />{lang === "tr" ? "KABUL ET" : "ACCEPT"}</button><button type="button" className="criterion-choice reject" onClick={() => void answer("reject")} disabled={Boolean(feedback) || busy || forceSubmit}><X aria-hidden="true" />{lang === "tr" ? "ELE" : "REJECT"}</button></div>
    </> : null}
    {feedback && question && <aside className={`w9-feedback ${feedback.correct ? "correct" : "incorrect"}`} role="status"><b>{feedback.correct ? (lang === "tr" ? "Doğru" : "Correct") : (lang === "tr" ? `Doğru yanıt: ${isForest ? forestNodes.find((node) => node.id === question.answer)?.label[lang] : question.answer === "accept" ? "Kabul et" : "Ele"}` : `Correct answer: ${isForest ? forestNodes.find((node) => node.id === question.answer)?.label[lang] : question.answer === "accept" ? "Accept" : "Reject"}`)}</b><p>{question.explanation[lang]}</p>{!isForest && <ArrowRight size={18} aria-hidden="true" />}</aside>}
    {saveIssue && <div className="w9-save-error" role="alert">{saveIssue} {retryMode && <button type="button" onClick={() => void retry()} disabled={busy}>{lang === "tr" ? "Yeniden Dene" : "Retry"}</button>}</div>}
    {busy && <div className="w9-saving" role="status"><LoaderCircle size={18} />{lang === "tr" ? "Güvenli kayıt gönderiliyor…" : "Saving securely…"}</div>}
    <footer className="w9-footer"><span>{lang === "tr" ? `${answers.length} / 5 yanıtlandı · Her doğru yanıt 20 temel puan` : `${answers.length} / 5 answered · Each correct answer earns 20 base points`}</span><span>{lang === "tr" ? "Süre sınırı yok" : "No time limit"}</span></footer>
  </main>;
}

function linkPath(from: string, to: string) {
  const positions: Record<string, [number, number]> = { insects:[90,115],health:[270,55],nursery:[270,245],harvest:[410,82],industry:[505,163],economy:[610,65],community:[610,255] };
  const a = positions[from] || [90,160]; const b = positions[to] || [610,160];
  return `M ${a[0]} ${a[1]} Q ${(a[0]+b[0])/2} ${Math.min(a[1],b[1])-22} ${b[0]} ${b[1]}`;
}

export function Week9ForestImpact(props: Omit<Props, "moduleId">) { return <Week9Game {...props} moduleId={1} />; }
export function Week9CriterionFilter(props: Omit<Props, "moduleId">) { return <Week9Game {...props} moduleId={2} />; }
