"use client";
import { useEffect, useState } from "react";
import { huntScenarios } from "./week10HuntDominoContent";
import { renderHuntSceneSvg } from "./week10HuntScenes";

export function Week10V3Intro({ locale, title, lines, mode, onDone }: { locale: "tr" | "en"; title: string; lines: [string,string,string]; mode: "hunt" | "domino" | "loss-chase"; onDone: () => void }) {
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
  const dominoOrder = [48, 35, 22, 14, 9];
  const trayOrder = [22, 48, 9, 35, 14];
  const placedCount = Math.max(0, Math.min(5, Math.floor((10 - left) / 2)));
  const exampleHunt = huntScenarios[0];
  return <section className="w10-v3-intro" role="dialog" aria-label={title}>
    <h2>{title}</h2><div className={`w10-v3-demo ${mode}`} aria-hidden="true">
      {mode === "hunt" ? <>
        <div className="w10-demo-hunt-scenes">
          <div className="w10-demo-scene-panel"><span>{locale === "tr" ? "Normal" : "Normal"}</span><div dangerouslySetInnerHTML={{ __html: renderHuntSceneSvg(exampleHunt, false, locale) }} /></div>
          <div className="w10-demo-scene-panel faulty"><span>{locale === "tr" ? "Sorunlu" : "Faulty"}</span><div dangerouslySetInnerHTML={{ __html: renderHuntSceneSvg(exampleHunt, true, locale) }} /><i className={`w10-demo-tap-point ${left < 7 ? "active" : ""}`}>2</i></div>
        </div>
        <svg className="w10-v3-finger" viewBox="0 0 48 64"><path d="M18 31V10a5 5 0 0 1 10 0v18-7a5 5 0 0 1 10 0v7-4a5 5 0 0 1 9 2v15c0 13-8 21-21 21h-3C11 62 4 51 4 43V33a5 5 0 0 1 10 0v8" fill="#f6c4a3" stroke="#153d55" strokeWidth="3" strokeLinejoin="round"/></svg><i />
      </> : mode === "domino" ? <>
        <div className="w10-demo-domino-board" data-placed-count={placedCount}>
          <div className="w10-demo-domino-chain">{dominoOrder.map((n,i)=><span className="w10-demo-domino-slot" key={`target-${n}`}>{i<placedCount&&<span className={`w10-demo-domino-tile placed ${left<2&&i<placedCount?"fall":""}`}><span className="w10-demo-domino-half"><em>{"●".repeat(Math.max(1,Math.ceil(n/9)))}</em></span><i/><span className="w10-demo-domino-half"><em>{"●".repeat(Math.max(1,Math.ceil(n/9)))}</em></span><b>{n}</b></span>}</span>)}</div>
          <div className="w10-demo-domino-tray">{trayOrder.map((n)=><span className={`w10-demo-domino-tile ${dominoOrder.slice(0,placedCount).includes(n)?"used":""}`} key={`tray-${n}`}><span className="w10-demo-domino-half"><em>{"●".repeat(Math.max(1,Math.ceil(n/9)))}</em></span><i/><span className="w10-demo-domino-half"><em>{"●".repeat(Math.max(1,Math.ceil(n/9)))}</em></span><b>{n}</b></span>)}</div>
        </div>
        <span className={`w10-demo-run ${left===0?"active":""}`}>{locale === "tr" ? "Etki zinciri" : "Impact chain"}</span>
        <svg className="w10-v3-finger" viewBox="0 0 48 64"><path d="M18 31V10a5 5 0 0 1 10 0v18-7a5 5 0 0 1 10 0v7-4a5 5 0 0 1 9 2v15c0 13-8 21-21 21h-3C11 62 4 51 4 43V33a5 5 0 0 1 10 0v8" fill="#f6c4a3" stroke="#153d55" strokeWidth="3" strokeLinejoin="round"/></svg><i />
      </> : <>
        <div className="w10-loss-demo-board">
          <div className="w10-loss-demo-folders">{["A","B","C","D"].map((folder,i)=><div key={folder} className={`w10-loss-demo-folder ${i < Math.min(3,placedCount) ? "opened" : ""}`}><span className="w10-loss-demo-tab"/><b>{locale === "tr" ? ["Üretim","Kalite","Depo","Sevkiyat"][i] : ["Ops","Quality","Store","Shipping"][i]}</b><i>{i < Math.min(3,placedCount) ? "✓" : ""}</i></div>)}</div>
          <div className={`w10-loss-demo-document ${left < 7 ? "visible" : ""}`}><b>{locale === "tr" ? "İncelenen kayıt" : "Opened record"}</b><span>• • • • •</span><span>• • • • •</span><span>• • • • •</span></div>
          <div className="w10-loss-demo-decisions"><span className={left < 4 ? "picked" : ""}>{locale === "tr" ? "Öncelik 1" : "Priority 1"}</span><span className={left < 3 ? "picked" : ""}>{locale === "tr" ? "Öncelik 2" : "Priority 2"}</span><b className={left < 2 ? "active" : ""}>{locale === "tr" ? "Kararı onayla" : "Confirm choices"}</b></div>
          <svg className="w10-v3-finger" viewBox="0 0 48 64"><path d="M18 31V10a5 5 0 0 1 10 0v18-7a5 5 0 0 1 10 0v7-4a5 5 0 0 1 9 2v15c0 13-8 21-21 21h-3C11 62 4 51 4 43V33a5 5 0 0 1 10 0v8" fill="#f6c4a3" stroke="#153d55" strokeWidth="3" strokeLinejoin="round"/></svg><i />
        </div>
      </>}</div>
    <ol>{lines.map((line, index) => <li key={line} className={left <= 7 - index * 3 ? "active" : ""}>{line}</li>)}</ol>
    <div className="w10-v3-intro-actions"><span>{left}s</span><button type="button" onClick={onDone}>{locale === "tr" ? "Atla" : "Skip"}</button></div>
  </section>;
}
