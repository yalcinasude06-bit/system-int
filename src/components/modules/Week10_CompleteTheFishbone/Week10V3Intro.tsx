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
      {mode === "hunt" ? <><div className="w10-demo-compare"><span>{locale === "tr" ? "NORMAL" : "NORMAL"}<b>⚙︎</b><i>▰ ▰ ▰</i></span><span>{locale === "tr" ? "SORUNLU" : "FAULTY"}<b>⚙︎</b><i>▰ ▱ ▰</i></span></div><div className="w10-demo-objects">{[0,1,2,3,4,5].map(i=><i className={left<7&&i<3?"chosen":""} key={i}>{left<7&&i<3?i+1:"•"}</i>)}</div></> : <><div className="w10-demo-dominoes">{(left<8?[50,30,20]:[20,50,30]).map((n,i)=><b className={left<3&&i<2?"chosen":""} key={`${n}-${i}`}><i>•</i>{n}</b>)}</div><span className={`w10-demo-run ${left===0?"active":""}`}>{locale === "tr" ? "Zinciri çalıştır" : "Run chain"}</span></>}
      <svg className="w10-v3-finger" viewBox="0 0 48 64"><path d="M18 31V10a5 5 0 0 1 10 0v18-7a5 5 0 0 1 10 0v7-4a5 5 0 0 1 9 2v15c0 13-8 21-21 21h-3C11 62 4 51 4 43V33a5 5 0 0 1 10 0v8" fill="#f6c4a3" stroke="#153d55" strokeWidth="3" strokeLinejoin="round"/></svg><i /></div>
    <ol>{lines.map((line, index) => <li key={line} className={left <= 7 - index * 3 ? "active" : ""}>{line}</li>)}</ol>
    <div className="w10-v3-intro-actions"><span>{left}s</span><button type="button" onClick={onDone}>{locale === "tr" ? "Atla" : "Skip"}</button></div>
  </section>;
}
