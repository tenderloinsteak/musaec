"use client";

import { Check, EyeOff, HelpCircle, Minus, Undo2, X } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { answerLabels } from "@/data/policies";
import type { CardCopy, PolicyCard, SwipeAnswer } from "@/types/musaec";
import { SpeakButton } from "./AccessibilityContext";

export function VoteButtons({ onAnswer, selected }: { onAnswer: (answer: SwipeAnswer) => void; selected?: SwipeAnswer }) {
  return <div className="vote-buttons" role="group" aria-label="정책 선택">
    {(["DISAGREE", "SKIP", "AGREE"] as const).map(answer => {
      const Icon = { DISAGREE: X, SKIP: Minus, AGREE: Check }[answer];
      return <button key={answer} className={`vote ${answer.toLowerCase()}`} type="button" onClick={() => onAnswer(answer)}
        aria-pressed={selected === undefined ? undefined : selected === answer}><Icon size={23} />{answerLabels[answer]}</button>;
    })}
  </div>;
}

export function SwipeCard({ card, id, onAnswer, count }: { card: CardCopy; id: string; onAnswer: (answer: SwipeAnswer) => void; count?: number }) {
  const [term, setTerm] = useState("");
  const drag = useRef<{ id: number; x: number; y: number; active: boolean } | null>(null);
  const [offset, setOffset] = useState(0);
  function down(event: PointerEvent<HTMLElement>) {
    if (event.button !== 0 || (event.target as Element).closest("button,a,summary")) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, active: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent<HTMLElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!start.active && Math.abs(dy) > 15 && Math.abs(dy) > Math.abs(dx)) {
      drag.current = null;
      event.currentTarget.releasePointerCapture(event.pointerId);
      return;
    }
    if (Math.abs(dx) > 8) start.active = true;
    if (start.active) setOffset(Math.max(-190, Math.min(190, dx)));
  }
  function end(event: PointerEvent<HTMLElement>, apply: boolean) {
    const start = drag.current;
    drag.current = null;
    setOffset(0);
    if (!apply || !start?.active) return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) > 75 && Math.abs(dx) > Math.abs(event.clientY - start.y)) onAnswer(dx > 0 ? "AGREE" : "DISAGREE");
  }
  return <div className="card-stack">
    <article className={`policy-card ${offset ? "dragging" : ""}`} onPointerDown={down} onPointerMove={move}
      onPointerUp={event => end(event, true)} onPointerCancel={event => end(event, false)}
      style={offset ? { transform: `translateX(${offset}px) rotate(${offset / 18}deg)` } : undefined}>
      {Math.abs(offset) > 33 && <span className={`stamp ${offset > 0 ? "for" : "against"}`} aria-hidden="true">{offset > 0 ? "찬성" : "반대"}</span>}
      <div className="card-meta"><span className="category">{card.category}</span>{count !== undefined && <span className="tabular card-count">{String(count).padStart(2, "0")}</span>}</div>
      <h2 id={`question-${id}`}>{card.question}</h2><p className="policy-description">{card.description}</p>
      <div className="arguments">
        <div><h3><Check size={17} /> 찬성 시 기대</h3><p>{card.pro}</p></div>
        <div><h3><Minus size={17} /> 반대 측 우려</h3><p>{card.con}</p></div>
      </div>
      <div className="card-tools">
        {Object.keys(card.jargonTerms).map(key => <button type="button" key={key} className="button quiet small"
          aria-expanded={term === key} aria-controls={`term-${id}`} onClick={() => setTerm(term === key ? "" : key)}><HelpCircle size={17} /> {key} 뜻</button>)}
        <SpeakButton id={id} label="카드 읽기" text={`${card.question} ${card.description} 찬성 시 기대. ${card.pro} 반대 측 우려. ${card.con}`} />
      </div>
      <div id={`term-${id}`} hidden={!term} className="definition">{term && card.jargonTerms[term]}</div>
    </article>
  </div>;
}

export function BlindSwipeStage({ card, index, total, onAnswer, undo, canUndo }: {
  card: PolicyCard; index: number; total: number; onAnswer: (answer: SwipeAnswer) => void; undo: () => void; canUndo: boolean;
}) {
  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey ||
        (event.target instanceof Element && event.target.closest("input,textarea,select,dialog,[contenteditable]")) ||
        document.querySelector("dialog[open]")) return;
      const choices: Record<string, SwipeAnswer> = { ArrowLeft: "DISAGREE", ArrowDown: "SKIP", ArrowRight: "AGREE" };
      if (choices[event.key] || (event.key.toLowerCase() === "z" && canUndo)) {
        event.preventDefault();
        if (choices[event.key]) onAnswer(choices[event.key]);
        else undo();
      }
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [canUndo, onAnswer, undo]);

  return <section className="swipe" aria-labelledby="main-title">
    <div className="swipe-heading">
      <div><div className="section-label"><EyeOff size={16} /> 정당·인물 블라인드</div>
        <h1 id="main-title" tabIndex={-1}>{total === 10 ? "블라인드 선택" : "심화 정책 선택"}</h1></div>
      <button type="button" className="button small" disabled={!canUndo} onClick={undo}><Undo2 size={17} /> 되돌리기</button>
    </div>
    <div className="deck-progress">
      <progress max={total} value={index} aria-label="정책 카드 진행" />
      <strong className="tabular" aria-live="polite">{index} / {total}</strong>
    </div>
    <p className="sr-only" aria-live="polite">{index}번 카드. {card.question}</p>
    <SwipeCard key={card.id} id={`card-${card.id}`} card={card} count={index} onAnswer={onAnswer} />
    <VoteButtons onAnswer={onAnswer} />
    <div className="shortcuts"><span><kbd>←</kbd> 반대</span><span><kbd>↓</kbd> 잘 모름</span><span><kbd>→</kbd> 찬성</span><span><kbd>Z</kbd> 되돌리기</span></div>
  </section>;
}
