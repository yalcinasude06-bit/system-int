"use client";
import { useEffect, useState } from "react";

export function Week10V3Intro({ locale, title, lines, mode, onDone }: { locale: "tr" | "en"; title: string; lines: [string, string, string]; mode: "hunt" | "domino"; onDone: () => void }) {
  const [left, setLeft] = useState(10);
  useEffect(() => {
    const started = Date.now();
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, 10 - Math.floor((Date.now() - started) / 1000));
      setLeft(remaining);
      if (!remaining) { window.clearInterval(timer); onDone(); }
    }, 100);
    return () => window.clearInterval(timer);
  }, [onDone]);
  return <section className="w10-v3-intro" role="dialog" aria-label={title}>
    <h2>{title}</h2><div className={`w10-v3-demo ${mode}`} aria-hidden="true">
      {mode === "hunt" ? <>
        <div className="w10-demo-compare">
          <span>{locale === "tr" ? "NORMAL SİSTEM" : "NORMAL SYSTEM"}<i className="w10-demo-mini-scene">{[0,1,2,3,4,5].map(i=><i key={i}>{i+1}</i>)}</i></span>
          <span>{locale === "tr" ? "SORUNLU SİSTEM" : "FAULTY SYSTEM"}<i className="w10-demo-mini-scene faulty">{[0,1,2,3,4,5].map(i=><i key={i}>{i+1}</i>)}</i><b className={`w10-demo-tap-point ${left < 7 ? "active" : ""}`}>2</b></span>
        </div>
        <svg className="w10-v3-finger" viewBox="0 0 48 64"><path d="M18 31V10a5 5 0 0 1 10 0v18-7a5 5 0 0 1 10 0v7-4a5 5 0 0 1 9 2v15c0 13-8 21-21 21h-3C11 62 4 51 4 43V33a5 5 0 0 1 10 0v8" fill="#f6c4a3" stroke="#153d55" strokeWidth="3" strokeLinejoin="round"/></svg><i />
      </> : <>
        <div className="w10-demo-dominoes">{(left<8?[48,35,22,14,9]:[22,48,9,35,14]).map((n,i)=><span className={`w10-demo-domino-tile ${left<3&&i<3?"chosen":""}`} key={`${n}-${i}`}><em>{"●".repeat(Math.max(1,Math.ceil(n/9)))}</em><i/><b>{n}</b></span>)}</div>
        <span className={`w10-demo-run ${left===0?"active":""}`}>{locale === "tr" ? "Etki zinciri" : "Impact chain"}</span>
        <svg className="w10-v3-finger" viewBox="0 0 48 64"><path d="M18 31V10a5 5 0 0 1 10 0v18-7a5 5 0 0 1 10 0v7-4a5 5 0 0 1 9 2v15c0 13-8 21-21 21h-3C11 62 4 51 4 43V33a5 5 0 0 1 10 0v8" fill="#f6c4a3" stroke="#153d55" strokeWidth="3" strokeLinejoin="round"/></svg><i />
      </>}</div>
    <ol>{lines.map((line, index) => <li key={line} className={left <= 7 - index * 3 ? "active" : ""}>{line}</li>)}</ol>
    <div className="w10-v3-intro-actions"><span>{left}s</span><button type="button" onClick={onDone}>{locale === "tr" ? "Atla" : "Skip"}</button></div>
  </section>;
}
